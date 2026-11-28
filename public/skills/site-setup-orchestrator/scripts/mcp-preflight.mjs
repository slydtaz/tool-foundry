#!/usr/bin/env node
// Runs: opencode mcp list. Raw CLI output is untrusted and is never echoed:
// only a server name and one of four status classes reach stdout.
// Exit 0 = diagnosis ran; exit 2 = blocked (CLI absent or spawn failed).
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { delimiter, join } from 'node:path';

function findCli() {
  const names = process.platform === 'win32'
    ? ['opencode.cmd', 'opencode.exe', 'opencode']
    : ['opencode'];
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    if (!dir) continue;
    for (const name of names) {
      const candidate = join(dir, name);
      if (process.platform === 'win32' && /["&|<>^%]/.test(candidate)) continue;
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

const STATUS_SOURCE = 'needs\\s+authentication|needs\\s+auth|not\\s+(?:connected|ready|active|online|healthy|configured|found)|no\\s+connection|connected|failed|error|disconnected|unavailable|missing|ready|active|online|healthy|ok';
const STATUS_LINE = new RegExp(`^([A-Za-z0-9][A-Za-z0-9._-]{0,63})\\s+(${STATUS_SOURCE})\\b`, 'i');

function safeName(value) {
  const name = String(value ?? '').trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name)) return null;
  if (/^(?:ghp_|github_pat_|sk-|sk_|pk_|xox|AIza|AKIA|ASIA|ya29\.)/i.test(name)) return null;
  if (/^[A-Za-z0-9+/=_-]{16,}$/.test(name)) return null;
  return name;
}

function genericName(servers) {
  let index = servers.length + 1;
  let name = `server-${index}`;
  while (servers.some((server) => server.name === name)) name = `server-${++index}`;
  return name;
}

function classify(status) {
  const text = String(status ?? '').toLowerCase().trim();
  // Negations and exact status tokens are checked before any positive branch:
  // "not connected" is never promoted to "connected" by a loose substring.
  if (/needs? auth|authentication|unauthori[sz]ed|not logged|login required|expired/.test(text)) {
    return 'needs authentication';
  }
  if (/\bnot\s+(?:configured|found|present|available)\b|\bno\s+(?:connection|server)\b/.test(text)) {
    return 'missing';
  }
  if (/\bnot\s+(?:connected|ready|active|online|healthy|ok|working)\b|\b(?:failed|error|disconnected|unavailable|crashed)\b/.test(text)) {
    return 'failed';
  }
  const exact = new Set(['connected', 'ready', 'active', 'online', 'healthy', 'ok']);
  if (exact.has(text)) return 'connected';
  if (/connected|ready|active|online|healthy|\bok\b/.test(text)) return 'connected';
  return 'missing';
}

function addServer(servers, rawName, status) {
  const observed = String(status ?? '').replace(/\s+/g, ' ').trim();
  const name = safeName(rawName) ?? genericName(servers);
  const statusClass = classify(observed);
  const existing = servers.find((server) => server.name === name);
  if (!existing) {
    servers.push({ name, status: statusClass });
    return;
  }
  const rank = ['missing', 'failed', 'needs authentication', 'connected'];
  if (rank.indexOf(statusClass) < rank.indexOf(existing.status)) {
    existing.status = statusClass;
  }
}

function readRecord(item, servers) {
  if (!item || typeof item !== 'object') return false;
  if (!('name' in item) && !('id' in item) && !('server' in item) &&
      !('status' in item) && !('state' in item) && !('error' in item)) {
    return false;
  }
  addServer(servers, item.name ?? item.id ?? item.server, item.status ?? item.state ?? item.error);
  return true;
}

function readJson(value, servers) {
  if (Array.isArray(value)) {
    for (const item of value) readRecord(item, servers);
    return true;
  }
  if (!value || typeof value !== 'object') return false;
  const list = value.servers ?? value.mcp ?? value.mcps ?? value;
  if (Array.isArray(list)) return readJson(list, servers);
  let found = false;
  for (const item of Object.values(list)) {
    if (readRecord(item, servers)) found = true;
  }
  return found;
}

function readText(text, servers) {
  const clean = text.replace(/\u001b\[[0-9;]*m/g, '');
  for (const line of clean.split(/\r?\n/)) {
    const match = line.trim().replace(/^[-*•|✓✗✔✖×]+\s*/, '').match(STATUS_LINE);
    // Only an anchored name + known status suffix is a server record; all
    // other untrusted lines are ignored, so arbitrary tokens cannot leak.
    if (match) addServer(servers, match[1], match[2]);
  }
}

function print(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

const cli = findCli();
if (!cli) {
  print({ host: 'unknown', state: 'blocked', reason: 'opencode CLI not found in PATH', servers: [] });
  process.exit(2);
}

// cmd.exe is spawned directly (no shell option) so Node neither warns nor
// concatenates unescaped arguments; the path is already restricted above.
const useCmd = process.platform === 'win32' && /\.cmd$/i.test(cli);
const command = useCmd ? (process.env.ComSpec || 'cmd.exe') : cli;
const args = useCmd ? ['/d', '/s', '/c', `"${cli}" mcp list`] : ['mcp', 'list'];
const result = spawnSync(command, args, {
  encoding: 'utf8',
  timeout: 15000,
  windowsHide: true,
  windowsVerbatimArguments: useCmd,
});

if (result.error) {
  print({ host: 'opencode', state: 'blocked', reason: 'failed to spawn opencode mcp list', servers: [] });
  process.exit(2);
}

const output = result.stdout ?? '';
const servers = [];
try {
  if (!readJson(JSON.parse(output), servers)) readText(output, servers);
} catch {
  readText(output, servers);
}

print({ host: 'opencode', state: 'done', servers });
