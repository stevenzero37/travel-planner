import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { EncryptedPayload, TripSensitiveData } from '../types/trip';
import { decryptJson } from '../lib/crypto';

interface TripSecurityContextValue {
  sensitiveData: TripSensitiveData | null;
  isUnlocked: boolean;
  hasEncryptedData: boolean;
  isModalOpen: boolean;
  openUnlockModal: () => void;
  closeUnlockModal: () => void;
  unlock: (passcode: string, remember: boolean) => Promise<boolean>;
  lock: () => void;
}

const TripSecurityContext = createContext<TripSecurityContextValue | null>(null);

interface ProviderProps {
  tripId: string;
  encrypted?: EncryptedPayload;
  children: React.ReactNode;
}

export function TripSecurityProvider({ tripId, encrypted, children }: ProviderProps) {
  const [sensitiveData, setSensitiveData] = useState<TripSensitiveData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const storageKey = `wandernote:pass:${tripId}`;

  useEffect(() => {
    setSensitiveData(null);
    if (!encrypted) return;

    const saved = sessionStorage.getItem(storageKey) || localStorage.getItem(storageKey);
    if (saved) {
      decryptJson<TripSensitiveData>(encrypted, saved)
        .then((data) => setSensitiveData(data))
        .catch(() => {
          sessionStorage.removeItem(storageKey);
          localStorage.removeItem(storageKey);
        });
    }
  }, [tripId, encrypted, storageKey]);

  const unlock = useCallback(
    async (passcode: string, remember: boolean): Promise<boolean> => {
      if (!encrypted) return false;
      try {
        const trimmed = passcode.trim();
        const data = await decryptJson<TripSensitiveData>(encrypted, trimmed);
        setSensitiveData(data);
        if (remember) {
          localStorage.setItem(storageKey, trimmed);
        } else {
          sessionStorage.setItem(storageKey, trimmed);
        }
        setIsModalOpen(false);
        return true;
      } catch {
        return false;
      }
    },
    [encrypted, storageKey],
  );

  const lock = useCallback(() => {
    setSensitiveData(null);
    sessionStorage.removeItem(storageKey);
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  return (
    <TripSecurityContext.Provider
      value={{
        sensitiveData,
        isUnlocked: sensitiveData !== null,
        hasEncryptedData: Boolean(encrypted),
        isModalOpen,
        openUnlockModal: () => setIsModalOpen(true),
        closeUnlockModal: () => setIsModalOpen(false),
        unlock,
        lock,
      }}
    >
      {children}
    </TripSecurityContext.Provider>
  );
}

export function useTripSecurity() {
  const ctx = useContext(TripSecurityContext);
  if (!ctx) {
    throw new Error('useTripSecurity must be used inside TripSecurityProvider');
  }
  return ctx;
}
