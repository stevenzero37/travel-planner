#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const files = [
  'src/data/trips/bali-2026/places.ts',
  'src/data/trips/bali-2026/public.ts',
];

const urls = new Set();
for (const file of files) {
  const content = readFileSync(resolve(file), 'utf8');
  for (const match of content.matchAll(/mapUrl:\s*['"]([^'"]+)['"]/g)) {
    urls.add(match[1]);
  }
}

let failed = 0;
console.log(`Checking ${urls.size} direct Google Maps URLs...`);

for (const url of urls) {
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const ok = res.status >= 200 && res.status < 400;
    const loc = res.headers.get('location') ?? '';
    console.log(`${ok ? '✓' : '✗'} [${res.status}] ${url}${loc ? ` -> ${loc.slice(0, 80)}` : ''}`);
    if (!ok) failed++;
  } catch (err) {
    console.error(`✗ [ERR] ${url}: ${err.message}`);
    failed++;
  }
}

if (failed > 0) {
  console.error(`\n${failed} Google Maps link(s) failed verification.`);
  process.exit(1);
}
console.log('\nAll direct Google Maps links verified successfully!');
