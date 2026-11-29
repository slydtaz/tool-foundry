// Helper comum do kit executável: sanitização, I/O JSON e status de uma linha.
// Sem dependências, sem segredo em argv e sem saída de dados brutos.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ND = 'n/d';

const SECRET_PREFIXES = [
  'ghp_', 'github_pat_', 'sk-', 'sk_', 'pk_', 'xox',
  'aiza', 'akia', 'asia', 'ya29.', 'bw_session=',
];
const VALUE_FLAGS = new Set([
  'input', 'output', 'preflight-file', 'registry', 'inventory', 'capabilities',
  'expectations', 'rows', 'summary',
]);
const FLAGS = new Set(['public', 'allow-local']);

export function looksSecret(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  const lower = value.trim().toLowerCase();
  if (SECRET_PREFIXES.some((prefix) => lower.startsWith(prefix))) return true;
  // Tokens dentro de uma frase também contam: `limitation: "token AIza..."` não pode passar.
  for (const token of value.split(/[^A-Za-z0-9+/=_-]+/)) {
    if (!token) continue;
    const tokenLower = token.toLowerCase();
    if (SECRET_PREFIXES.some((prefix) => tokenLower.startsWith(prefix))) return true;
    if (/^[A-Za-z0-9+/=_-]{16,}$/.test(token)) return true;
  }
  try {
    const parsed = new URL(value);
    if (parsed.username || parsed.password || parsed.search) return true;
  } catch {
    // Texto comum não é URL; a checagem de token acima já cobre strings opacas.
  }
  return false;
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export function resolveDefault(name) {
  return fileURLToPath(new URL(name, import.meta.url));
}

export function parseArgs(argv, allowed) {
  const result = {};
  const allowedSet = new Set(allowed);
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (typeof token !== 'string' || !token.startsWith('--')) throw new Error('invalid_arguments');
    const name = token.slice(2);
    if (!allowedSet.has(name)) throw new Error('invalid_arguments');
    if (FLAGS.has(name)) {
      result[name] = true;
      continue;
    }
    if (!VALUE_FLAGS.has(name)) throw new Error('invalid_arguments');
    const value = argv[++index];
    if (typeof value !== 'string' || value.length === 0 || value.startsWith('--')) {
      throw new Error('invalid_arguments');
    }
    result[name] = value;
  }
  return result;
}

// A linha canônica exige OUTPUT; reason é opcional e nunca contém dado bruto.
export function statusLine(state, output = '', reason = '') {
  const base = `STATE=${state} OUTPUT=${output}`;
  return reason ? `${base} REASON=${reason}` : base;
}
