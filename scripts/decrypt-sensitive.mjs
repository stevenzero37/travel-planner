#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createDecipheriv, pbkdf2Sync } from 'node:crypto';

function decryptPayload(payload, passcode) {
  const salt = Buffer.from(payload.salt, 'base64');
  const iv = Buffer.from(payload.iv, 'base64');
  const combined = Buffer.from(payload.ciphertext, 'base64');
  const authTag = combined.subarray(combined.length - 16);
  const encrypted = combined.subarray(0, combined.length - 16);

  const key = pbkdf2Sync(Buffer.from(passcode, 'utf8'), salt, payload.iterations, 32, 'sha256');
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

const [, , tripId, passcodeArg] = process.argv;
const passcode = passcodeArg || process.env.TRIP_PASSCODE;

if (!tripId || !passcode) {
  console.error('Usage: node scripts/decrypt-sensitive.mjs <trip-id> <passcode>');
  console.error('Reads src/data/trips/<trip-id>/sensitive.enc.json and writes gitignored sensitive.plain.json');
  process.exit(1);
}

const encPath = resolve('src/data/trips', tripId, 'sensitive.enc.json');
const plainPath = resolve('src/data/trips', tripId, 'sensitive.plain.json');

const payload = JSON.parse(readFileSync(encPath, 'utf8'));
const plain = decryptPayload(payload, passcode);
writeFileSync(plainPath, JSON.stringify(plain, null, 2) + '\n', 'utf8');
console.log(`Decrypted sensitive data for "${tripId}" -> ${plainPath} (remember to delete after re-encrypting!)`);
