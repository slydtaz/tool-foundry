#!/usr/bin/env node
// Verificação de efeito: 2xx não basta. Exige marker literal no corpo e
// content-type textual. Nunca grava corpo, cabeçalho ou URL com dado suspeito.
import {
  ND, looksSecret, readJson, writeJson, parseArgs, statusLine,
} from './site-kit-lib.mjs';

const METHODS = new Set(['mcp', 'browser', 'handoff']);

function isLocalHost(rawHost) {
  const host = String(rawHost).toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  if (host === '::1' || host === '0.0.0.0') return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if (/^f[cd8][0-9a-f]*:|^fe[89ab][0-9a-f]*:/.test(host)) return true;
  return false;
}

function textual(contentType) {
  const type = String(contentType ?? '').toLowerCase().split(';')[0].trim();
  return type.startsWith('text/') || type.endsWith('+json') ||
    ['application/json', 'application/xml', 'application/x-www-form-urlencoded', 'application/javascript'].includes(type);
}

function safeUrl(value, allowLocal) {
  if (typeof value !== 'string' || looksSecret(value)) {
    return { reason: 'secret_like_input', url: ND };
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return { reason: 'invalid_url', url: ND };
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search) {
    return { reason: 'secret_like_input', url: ND };
  }
  if (isLocalHost(parsed.hostname) && !allowLocal) {
    return { reason: 'local_url_not_allowed', url: ND };
  }
  return { reason: '', url: `${parsed.origin}${parsed.pathname}` };
}

async function checkExpectation(item, allowLocal) {
  const base = {
    kind: 'http-marker', url: ND, marker: ND,
    method: 'handoff', date: ND, source: ND, status: 'blocked', reason: 'invalid_expectation',
  };
  if (!item || typeof item !== 'object') return base;
  const marker = typeof item.marker === 'string' ? item.marker.trim() : '';
  const date = typeof item.date === 'string' ? item.date.trim() : ND;
  const source = typeof item.source === 'string' ? item.source.trim() : '';
  base.marker = marker.length > 0 && marker.length <= 200 && !looksSecret(marker) ? marker : ND;
  base.method = METHODS.has(item.method) ? item.method : 'handoff';
  base.date = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ND;
  base.source = source.length > 0 && source.length <= 100 && !looksSecret(source) ? source : ND;
  if (item.kind !== 'http-marker' || base.marker === ND || base.source === ND) return base;

  const target = safeUrl(item.url, allowLocal);
  base.url = target.url;
  if (target.reason) {
    base.reason = target.reason;
    return base;
  }
  let response;
  try {
    response = await fetch(target.url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    base.reason = 'fetch_failed';
    return base;
  }
  if (response.status >= 300 && response.status < 400) {
    base.reason = 'redirect_not_followed';
    return base;
  }
  if (response.status < 200 || response.status >= 300) {
    base.reason = 'http_not_ok';
    return base;
  }
  if (!textual(response.headers.get('content-type'))) {
    base.reason = 'non_text_content';
    return base;
  }
  let body;
  try {
    body = await response.text();
  } catch {
    base.reason = 'unreadable_body';
    return base;
  }
  const found = body.includes(base.marker);
  base.status = found ? 'done' : 'blocked';
  base.reason = found ? 'marker_found' : 'marker_absent';
  return base;
}

try {
  const args = parseArgs(process.argv.slice(2), ['expectations', 'output', 'allow-local']);
  if (!args.expectations || !args.output) throw new Error('invalid_arguments');
  const expectations = readJson(args.expectations);
  if (!Array.isArray(expectations)) throw new Error('invalid_arguments');
  const checks = [];
  for (const item of expectations) {
    checks.push(await checkExpectation(item, Boolean(args['allow-local'])));
  }
  const failed = checks.find((check) => check.status !== 'done');
  const result = { state: checks.length > 0 && !failed ? 'verified' : 'blocked', checks };
  writeJson(args.output, result);
  process.stdout.write(`${statusLine(result.state, args.output, failed?.reason ?? '')}\n`);
} catch (error) {
  const reason = error?.message === 'invalid_arguments' ? 'invalid_arguments' : 'input_unreadable';
  process.stdout.write(`${statusLine('blocked', '', reason)}\n`);
  process.exitCode = 2;
}
