#!/usr/bin/env node
// Runs: opencode mcp list. Raw CLI output is untrusted and is never echoed:
// only a server name and one of four status classes reach stdout.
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

function safeName(value) {
  const name = String(value ?? '')
    .trim()
    .replace(/^[-*•|✓✗✔✖×]+\s*/, '')
    .split(/\s+/)[0];
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name) ? name : null;
}

function classify(raw) {
  const text = String(raw ?? '').toLowerCase();
  if (/needs? auth|authentication|unauthori[sz]ed|not logged|login required|expired/.test(text)) {
    return 'needs authentication';
  }
  if (/failed|error|disconnect|unavailable|crashed/.test(text)) return 'failed';
  if (/missing|not found|not configured|absent/.test(text)) return 'missing';
  if (/connected|ready|active|online|healthy|\bok\b/.test(text)) return 'connected';
  return 'missing';
}

function addServer(servers, name, status) {
  const safe = safeName(name);
  if (!safe) return;
  const existing = servers.find((server) => server.name === safe);
  if (!existing) {
    servers.push({ name: safe, status: classify(status) });
    return;
  }
  const rank = ['missing', 'failed', 'needs authentication', 'connected'];
  if (rank.indexOf(classify(status)) < rank.indexOf(existing.status)) {
    existing.status = classify(status);
  }
}

function readJson(value, servers) {
  if (Array.isArray(value)) {
    for (const item of value) {
      if (item && typeof item === 'object') {
        addServer(servers, item.name ?? item.id ?? item.server, item.status ?? item.state ?? item.error);
      }
    }
    return true;
  }
  if (!value || typeof value !== 'object') return false;
  const list = value.servers ?? value.mcp ?? value.mcps ?? value;
  if (Array.isArray(list)) return readJson(list, servers);
  let found = false;
  for (const [key, item] of Object.entries(list)) {
    found = true;
    if (item && typeof item === 'object') {
      addServer(servers, item.name ?? item.id ?? key, item.status ?? item.state ?? item.error);
    } else {
      addServer(servers, key, item);
    }
  }
  return found;
}

function readText(text, servers) {
  const clean = text.replace(/\u001b\[[0-9;]*m/g, '');
  for (const line of clean.split(/\r?\n/)) {
    if (/^\s*$/.test(line) || /no (mcp )?servers configured/i.test(line)) continue;
    const name = safeName(line);
    if (!name) continue;
    addServer(servers, name, line);
  }
}

function print(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

const cli = findCli();
if (!cli) {
  print({ host: 'unknown', servers: [] });
  process.exit(0);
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
  print({ host: 'opencode', servers: [] });
  process.exit(0);
}

const output = result.stdout ?? '';
const servers = [];
try {
  if (!readJson(JSON.parse(output), servers)) readText(output, servers);
} catch {
  readText(output, servers);
}

print({ host: 'opencode', servers });
