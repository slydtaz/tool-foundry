#!/usr/bin/env node
// Inventário SITE: campos observados ou n/d. Nunca inventa valor, nunca imprime
// reason bruta de preflight e nunca grava string com formato de segredo.
import { spawnSync } from 'node:child_process';
import {
  ND, looksSecret, readJson, writeJson, resolveDefault, parseArgs, statusLine,
} from './site-kit-lib.mjs';

const FIELDS = [
  'url', 'repository', 'vercelProject', 'gscProperty', 'ga4PropertyId',
  'adsensePublisherId', 'gtmContainerId', 'supportEmail', 'adsEnabled',
];
const STRING_FIELDS = FIELDS.filter((field) => field !== 'adsEnabled');
const MASKS = {
  url: 'https://example.com',
  repository: 'owner/repo',
  vercelProject: 'vercel-project',
  gscProperty: 'https://example.com/',
  ga4PropertyId: 'GA4_PROPERTY_ID',
  adsensePublisherId: 'pub-XXXX',
  gtmContainerId: 'GTM-XXXX',
  supportEmail: 'Suporte@Exemplo.com',
};
const BLOCKING = new Set(['secret_like_input', 'unknown_input_field', 'invalid_value', 'invalid_url', 'preflight_blocked']);
const STATUSES = new Set(['connected', 'needs authentication', 'failed', 'missing']);

function safeUrl(value) {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      !parsed.username && !parsed.password && !parsed.search;
  } catch {
    return false;
  }
}

// O preflight é entrada não confiável: só nome e classe de status sobrevivem.
function normalizePreflight(value) {
  const raw = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const servers = Array.isArray(raw.servers) ? raw.servers : [];
  return {
    host: typeof raw.host === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(raw.host) ? raw.host : 'unknown',
    state: raw.state === 'done' ? 'done' : 'blocked',
    servers: servers.slice(0, 64).map((server) => {
      const name = server?.name;
      const status = typeof server?.status === 'string' ? server.status.toLowerCase().trim() : 'missing';
      return {
        name: typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name) ? name : 'server',
        status: STATUSES.has(status) ? status : 'missing',
      };
    }),
  };
}

function runDefaultPreflight() {
  const proc = spawnSync(process.execPath, [resolveDefault('mcp-preflight.mjs')], {
    encoding: 'utf8', timeout: 15000, windowsHide: true,
  });
  if (proc.error || proc.status === 2) return { host: 'unknown', state: 'blocked', servers: [] };
  try {
    return normalizePreflight(JSON.parse(proc.stdout ?? ''));
  } catch {
    return { host: 'unknown', state: 'blocked', servers: [] };
  }
}

function buildInventory(args) {
  const input = readJson(args.input);
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('invalid_arguments');
  const reasons = [];
  const SITE = {};
  const sources = {};

  for (const key of Object.keys(input)) {
    if (!FIELDS.includes(key)) reasons.push('unknown_input_field');
  }
  for (const field of STRING_FIELDS) {
    const value = input[field];
    if (value === undefined || value === null) {
      SITE[field] = ND;
      sources[field] = ND;
    } else if (typeof value !== 'string') {
      SITE[field] = ND;
      sources[field] = ND;
      reasons.push('invalid_value');
    } else {
      const text = value.trim();
      if (text.length === 0 || text.length > 200 || looksSecret(text)) {
        SITE[field] = ND;
        sources[field] = ND;
        reasons.push('secret_like_input');
      } else if (field === 'url' && !safeUrl(text)) {
        SITE[field] = ND;
        sources[field] = ND;
        reasons.push('invalid_url');
      } else {
        SITE[field] = args.public ? MASKS[field] : text;
        sources[field] = 'usuário';
      }
    }
  }
  if (input.adsEnabled !== undefined && typeof input.adsEnabled !== 'boolean') reasons.push('invalid_value');
  if (input.adsEnabled === true) reasons.push('ads_requires_evidence');
  SITE.adsEnabled = false;
  sources.adsEnabled = ND;

  let preflight;
  let preflightSource;
  if (args['preflight-file']) {
    preflight = normalizePreflight(readJson(args['preflight-file']));
    preflightSource = 'arquivo local';
  } else {
    preflight = runDefaultPreflight();
    preflightSource = 'mcp-preflight.mjs';
  }
  if (preflight.state === 'blocked') reasons.push('preflight_blocked');

  const uniqueReasons = [...new Set(reasons)];
  const blocking = uniqueReasons.find((reason) => BLOCKING.has(reason)) ?? '';
  return {
    result: {
      state: blocking ? 'blocked' : 'done',
      preflight,
      SITE,
      sources,
      reasons: uniqueReasons,
      masked: Boolean(args.public),
      preflightSource,
    },
    reason: blocking,
  };
}

try {
  const args = parseArgs(process.argv.slice(2), ['input', 'output', 'preflight-file', 'public']);
  if (!args.input || !args.output) throw new Error('invalid_arguments');
  const { result, reason } = buildInventory(args);
  writeJson(args.output, result);
  process.stdout.write(`${statusLine(result.state, args.output, reason)}\n`);
} catch (error) {
  const reason = error?.message === 'invalid_arguments' ? 'invalid_arguments' : 'input_unreadable';
  process.stdout.write(`${statusLine('blocked', '', reason)}\n`);
  process.exitCode = 2;
}
