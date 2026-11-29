#!/usr/bin/env node
// Ledger fail-closed: nenhuma célula vazia, nenhum segredo, nenhum done sem
// contra-evidência. Só escreve arquivos depois que todas as linhas passam.
import { writeFileSync } from 'node:fs';
import { ND, looksSecret, readJson, parseArgs, statusLine } from './site-kit-lib.mjs';

const KEYS = [
  'service', 'capability', 'risk', 'source', 'url', 'date',
  'method', 'limitation', 'counterEvidence', 'status',
];
const STATUSES = new Set(['done', 'blocked', 'não executado', ND]);
const METHODS = new Set(['mcp', 'browser', 'handoff']);
const SOURCES = new Set(['mcp', 'browser', 'handoff', 'arquivo local', 'usuário', ND]);
const RISKS = new Set(['read', 'reversible-write', 'external-mutation', 'irreversible', ND]);
const BAD = new Set(['', '—', '-', 'n/a', 'provavelmente']);
const PRECEDENCE = ['blocked', 'não executado', ND, 'done'];

function validCell(value) {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  return !BAD.has(text.toLowerCase()) && text.length <= 300 && !looksSecret(text) && !text.includes('|');
}

function validRow(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
  if (KEYS.some((key) => !validCell(row[key]))) return false;
  if (!STATUSES.has(row.status) || !METHODS.has(row.method) || !SOURCES.has(row.source) || !RISKS.has(row.risk)) return false;
  if (row.date !== ND && !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) return false;
  return true;
}

function buildLedger(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || !rows.every(validRow)) throw new Error('invalid_ledger_row');
  const counts = { done: 0, blocked: 0, 'não executado': 0, [ND]: 0 };
  for (const row of rows) counts[row.status] += 1;
  const state = PRECEDENCE.find((candidate) => counts[candidate] > 0) ?? ND;
  const escape = (value) => String(value).replace(/\|/g, '\\|');
  const header = `| # | serviço | capacidade | classe | source | url | date | method | limitation | counterEvidence | status |`;
  const separator = `|---|---|---|---|---|---|---|---|---|---|---|`;
  const lines = rows.map((row, index) => `| ${index + 1} | ${KEYS.map((key) => escape(row[key])).join(' | ')} |`);
  return {
    markdown: `${[header, separator, ...lines].join('\n')}\n`,
    summary: { state, rows: rows.length, counts },
  };
}

try {
  const args = parseArgs(process.argv.slice(2), ['rows', 'output', 'summary']);
  if (!args.rows || !args.output || !args.summary) throw new Error('invalid_arguments');
  const { markdown, summary } = buildLedger(readJson(args.rows));
  writeFileSync(args.output, markdown, 'utf8');
  writeFileSync(args.summary, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  const reason = summary.state === 'blocked' ? 'pending_rows' : '';
  process.stdout.write(`${statusLine(summary.state, args.output, reason)}\n`);
} catch (error) {
  const reason = error?.message === 'invalid_arguments' ? 'invalid_arguments' : 'invalid_ledger_row';
  process.stdout.write(`${statusLine('blocked', '', reason)}\n`);
  process.exitCode = 2;
}
