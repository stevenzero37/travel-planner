import { describe, expect, it } from 'vitest';
import { decryptJson, encryptJson } from '../crypto';
import { BALI_2026_PUBLIC } from '../../data/trips/bali-2026/public';
import baliSensitiveEnc from '../../data/trips/bali-2026/sensitive.enc.json';
import { getTripById, TRIPS } from '../../data/trips';
import type { EncryptedPayload, TripSensitiveData } from '../../types/trip';

describe('AES-GCM Trip Crypto & Data Integrity', () => {
  it('encrypts and decrypts JSON round-trip with Web Crypto', async () => {
    const sample = { bookingCode: 'DEMO999', amount: 12345, items: ['a', 'b'] };
    const encrypted = await encryptJson(sample, 'sample-passcode');

    expect(encrypted.ciphertext).not.toContain('DEMO999');
    const decrypted = await decryptJson<typeof sample>(encrypted, 'sample-passcode');
    expect(decrypted).toEqual(sample);

    await expect(decryptJson(encrypted, 'wrong-pass')).rejects.toThrow('PASSCODE_INVALID');
  });

  it('validates Bali 2026 encrypted bundle structure and rejects invalid passcodes', async () => {
    const payload = baliSensitiveEnc as EncryptedPayload;
    expect(payload.version).toBe(1);
    expect(payload.algorithm).toBe('AES-GCM');
    expect(payload.kdf).toBe('PBKDF2-SHA256');
    expect(payload.salt.length).toBeGreaterThan(10);
    expect(payload.iv.length).toBeGreaterThan(10);
    expect(payload.ciphertext.length).toBeGreaterThan(100);

    await expect(decryptJson(payload, 'definitely-wrong-passcode')).rejects.toThrow('PASSCODE_INVALID');

    const localPasscode = (
      globalThis as { process?: { env?: Record<string, string | undefined> } }
    ).process?.env?.TEST_TRIP_PASSCODE;
    if (localPasscode) {
      const decrypted = await decryptJson<TripSensitiveData>(payload, localPasscode);
      expect(Object.keys(decrypted.flights).length).toBe(2);
      expect(Object.keys(decrypted.stays).length).toBeGreaterThanOrEqual(2);
      expect(Object.keys(decrypted.activities).length).toBe(2);
      expect(decrypted.expenses.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('keeps Bali 2026 public data complete', () => {
    expect(BALI_2026_PUBLIC.days).toHaveLength(7);
    expect(BALI_2026_PUBLIC.travelerGroups).toHaveLength(2);
    expect(BALI_2026_PUBLIC.flights).toHaveLength(4);
    expect(BALI_2026_PUBLIC.stays).toHaveLength(2);
    expect(BALI_2026_PUBLIC.entrySteps).toHaveLength(3);
    expect(BALI_2026_PUBLIC.notices.length).toBeGreaterThanOrEqual(25);
    expect(BALI_2026_PUBLIC.packingItems.length).toBeGreaterThanOrEqual(40);
  });

  it('registers Bali as active and future countries as extensible entries', () => {
    expect(TRIPS.length).toBeGreaterThanOrEqual(3);
    const bali = getTripById('bali-2026');
    expect(bali?.publicData).toBeDefined();
    expect(bali?.encryptedSensitive).toBeDefined();
  });
});
