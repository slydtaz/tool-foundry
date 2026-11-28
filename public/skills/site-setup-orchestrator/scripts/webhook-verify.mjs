#!/usr/bin/env node
// Signs the exact serialized body bytes. A 2xx is transport evidence only:
// it never marks delivery done. Dry-run output contains sent:false and no fetch.
import { createHmac } from 'node:crypto';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const allowSend = args.has('--i-understand-this-sends-data');
const signatureFormat = process.env.SIGNATURE_FORMAT || null;
const knownFormats = new Set(['hex', 'sha256=hex']);
const maskedSignature = '<masked>';

function print(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function refuse(error) {
  print({ sent: false, error, signatureEncoding: signatureFormat ?? 'n/d', state: 'n/d' });
  process.exitCode = 1;
}

// Placeholders from references/webhook-contract.md; no real account data belongs here.
const payload = {
  event: '<nome-do-evento>',
  correlationId: '<id-unico-por-evento>',
  timestamp: '2026-11-27T00:00:00Z',
  source: '<servico-de-origem>',
};

// One serialization only: HMAC and POST use the same bytes, so whitespace and
// key order are never canonicalized or reserialized between signing and sending.
const bodyBytes = Buffer.from(JSON.stringify(payload), 'utf8');

if (signatureFormat && !knownFormats.has(signatureFormat)) {
  refuse('SIGNATURE_FORMAT must be hex or sha256=hex');
  process.exit();
}

const secret = process.env.WEBHOOK_SECRET;
if (!secret) {
  refuse('WEBHOOK_SECRET is required');
  process.exit();
}

if (dryRun) {
  print({
    mode: 'dry-run',
    sent: false,
    signatureEncoding: signatureFormat ?? 'n/d',
    signature: maskedSignature,
    payload,
    bodyBytes: bodyBytes.length,
    state: 'n/d',
  });
  process.exit(0);
}

if (!allowSend) {
  refuse('real send requires --i-understand-this-sends-data');
  process.exit();
}

if (!signatureFormat) {
  refuse('real send requires SIGNATURE_FORMAT (hex or sha256=hex) after receiver confirmation');
  process.exit();
}

let target;
try {
  target = new URL(process.env.WEBHOOK_URL ?? '');
  if (target.protocol !== 'http:' && target.protocol !== 'https:') throw new Error('bad protocol');
} catch {
  refuse('WEBHOOK_URL must be an http(s) URL');
  process.exit();
}

const digest = createHmac('sha256', secret).update(bodyBytes).digest('hex');
const headerValue = signatureFormat === 'sha256=hex' ? `sha256=${digest}` : digest;

const started = Date.now();
try {
  const response = await fetch(target, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-SiteSetup-Signature': headerValue },
    body: bodyBytes,
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  });
  print({
    sent: true,
    httpStatus: response.status,
    elapsedMs: Date.now() - started,
    signatureEncoding: signatureFormat,
    state: 'n/d',
    done: false,
  });
} catch {
  print({
    sent: false,
    error: 'network error',
    elapsedMs: Date.now() - started,
    state: 'n/d',
  });
}
