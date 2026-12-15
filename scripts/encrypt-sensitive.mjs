#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pbkdf2Sync, randomBytes, createCipheriv } from 'node:crypto';

const ITERATIONS = 100_000;

function encryptPayload(data, passcode) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(Buffer.from(passcode, 'utf8'), salt, ITERATIONS, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(data), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    version: 1,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: ITERATIONS,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ciphertext: combined.toString('base64'),
  };
}

const [, , tripId, passcodeArg] = process.argv;
const passcode = passcodeArg || process.env.TRIP_PASSCODE;

if (!tripId || !passcode) {
  console.error('Usage: node scripts/encrypt-sensitive.mjs <trip-id> <passcode>');
  console.error('Reads src/data/trips/<trip-id>/sensitive.plain.json and writes sensitive.enc.json');
  process.exit(1);
}

const plainPath = resolve('src/data/trips', tripId, 'sensitive.plain.json');
const outPath = resolve('src/data/trips', tripId, 'sensitive.enc.json');

const raw = readFileSync(plainPath, 'utf8');
const parsed = JSON.parse(raw);
const payload = encryptPayload(parsed, passcode);

writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`Encrypted sensitive data for "${tripId}" -> ${outPath}`);
