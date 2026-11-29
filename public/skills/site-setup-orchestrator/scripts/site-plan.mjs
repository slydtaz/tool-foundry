#!/usr/bin/env node
// Plano somente leitura: escolhe mcp | browser | handoff por capacidade, usando
// a tabela autoritativa como fonte única. Nunca executa mutação nem aprova item.
import { readFileSync } from 'node:fs';
import {
  ND, looksSecret, readJson, writeJson, resolveDefault, parseArgs, statusLine,
} from './site-kit-lib.mjs';

const RISKS = new Set(['read', 'reversible-write', 'external-mutation', 'irreversible']);
const ROLLBACK = {
  read: ND,
  'reversible-write': 'reversão com aprovação e leitura posterior',
  'external-mutation': 'reversão planejada com aprovação por item',
  irreversible: 'sem reversão automática; decisão do usuário',
};

function normalize(text) {
  return String(text ?? '').replace(/`/g, '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function parseRegistry(text) {
  const rows = [];
  for (const line of String(text).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = (trimmed.endsWith('|') ? trimmed.slice(1, -1) : trimmed.slice(1)).split('|');
    if (cells.length !== 6) continue;
    const [service, capability, mcp, fallback, gate] = cells.map((cell) => cell.trim());
    if (normalize(service) === 'serviço' || /^-+$/.test(normalize(mcp))) continue;
    const observed = mcp.match(/`([^`]+)`/);
    const adapter = observed ? normalize(observed[1]) : ND;
    const fallbackText = normalize(fallback);
    const risk = normalize(gate);
    rows.push({
      service: normalize(service),
      capability: normalize(capability),
      adapter: adapter === ND ? ND : adapter,
      fallback: fallbackText.startsWith('agent-browser') ? 'agent-browser' : 'handoff',
      risk: RISKS.has(risk) ? risk : ND,
    });
  }
  return rows;
}

function serverStatus(inventory, adapter) {
  const servers = inventory?.preflight?.servers;
  if (!Array.isArray(servers)) return ND;
  const server = servers.find((item) => normalize(item?.name) === adapter);
  return normalize(server?.status) || ND;
}

function decide(row, status) {
  if (status === 'needs authentication') return { method: 'handoff', reason: 'mcp_needs_authentication' };
  if (row.adapter === ND) return { method: 'handoff', reason: 'no_mcp_for_capability' };
  const browserSafe = row.fallback === 'agent-browser' && ['read', 'reversible-write'].includes(row.risk);
  if (status === 'connected') return { method: 'mcp', reason: 'mcp_connected' };
  if (status === 'failed') {
    return browserSafe
      ? { method: 'browser', reason: 'mcp_failed_browser_fallback' }
      : { method: 'handoff', reason: 'mcp_failed_handoff' };
  }
  return browserSafe
    ? { method: 'browser', reason: 'mcp_missing_browser_fallback' }
    : { method: 'handoff', reason: 'mcp_unavailable_handoff' };
}

function buildPlan(args) {
  const inventory = readJson(args.inventory);
  const capabilities = readJson(args.capabilities);
  if (!Array.isArray(capabilities)) throw new Error('invalid_arguments');
  const registryPath = args.registry ?? resolveDefault('../references/adapter-registry.md');
  const rows = parseRegistry(readFileSync(registryPath, 'utf8'));

  const planned = capabilities.map((item) => {
    if (!item || typeof item !== 'object' || looksSecret(item.service) || looksSecret(item.capability)) {
      return {
        service: ND, capability: ND, method: ND, reason: 'invalid_capability',
        risk: ND, approvalRequired: true, rollback: ND, state: 'blocked',
      };
    }
    const match = rows.find((row) => row.service === normalize(item.service) &&
      row.capability === normalize(item.capability));
    if (!match) {
      return {
        service: String(item.service).trim(), capability: String(item.capability).trim(),
        method: ND, reason: 'capability_not_in_registry', risk: ND,
        approvalRequired: true, rollback: ND, state: 'blocked',
      };
    }
    const decision = decide(match, serverStatus(inventory, match.adapter));
    return {
      service: String(item.service).trim(),
      capability: String(item.capability).trim(),
      method: decision.method,
      reason: decision.reason,
      risk: match.risk,
      approvalRequired: match.risk !== 'read',
      rollback: ROLLBACK[match.risk],
      state: 'não executado',
    };
  });
  const blockedRow = planned.find((item) => item.state === 'blocked' || item.method === ND);
  return {
    result: { state: blockedRow ? 'blocked' : 'done', capabilities: planned },
    reason: blockedRow?.reason ?? '',
  };
}

try {
  const args = parseArgs(process.argv.slice(2), ['inventory', 'capabilities', 'registry', 'output']);
  if (!args.inventory || !args.capabilities || !args.output) throw new Error('invalid_arguments');
  const { result, reason } = buildPlan(args);
  writeJson(args.output, result);
  process.stdout.write(`${statusLine(result.state, args.output, reason)}\n`);
} catch (error) {
  const reason = error?.message === 'invalid_arguments' ? 'invalid_arguments' : 'input_unreadable';
  process.stdout.write(`${statusLine('blocked', '', reason)}\n`);
  process.exitCode = 2;
}
