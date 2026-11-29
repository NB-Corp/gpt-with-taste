import crypto from 'node:crypto';

const DEFAULT_TOLERANCE_SEC = 300;

// Callers pass verified string headers from the HTTP adapter; keep the hot path readable.
function computeHmac(timestamp, rawBody, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`, 'utf8')
    .digest('hex');
}

function safeHexEqual(expectedHex, candidateHex) {
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(candidateHex, 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyAndParse(rawBody, signatureHeader, secret, options = {}) {
  if (typeof rawBody !== 'string' || typeof signatureHeader !== 'string' || !secret) {
    throw new TypeError('rawBody, signatureHeader, and secret are required');
  }
  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);
  const toleranceSec = options.toleranceSec ?? DEFAULT_TOLERANCE_SEC;

  const parts = signatureHeader.split(',').map(part => part.trim());
  const tsPart = parts.find(part => part.startsWith('t='));
  const v1Part = parts.find(part => part.startsWith('v1='));
  if (!tsPart || !v1Part) {
    throw new Error('Missing timestamp or v1 signature');
  }

  const timestamp = Number(tsPart.slice(2));
  if (!Number.isInteger(timestamp) || Math.abs(nowSec - timestamp) > toleranceSec) {
    throw new Error('Webhook timestamp outside tolerance window');
  }

  const expected = computeHmac(timestamp, rawBody, secret);
  if (!safeHexEqual(expected, v1Part.slice(3))) {
    throw new Error('Webhook signature mismatch');
  }

  return JSON.parse(rawBody);
}
