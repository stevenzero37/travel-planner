import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import bundledReleaseNotes from '../data/releaseNotes.json';
import { APP_VERSION_INFO } from '../lib/version';
import { UpdateNotificationModal } from '../components/UpdateNotificationModal';

export interface ReleaseNote {
  version: string;
  date: string;
  title: string;
  highlights: string[];
}

export type UpdateModalMode = 'update-available' | 'whats-new' | 'changelog' | null;

export const LAST_SEEN_VERSION_KEY = 'wandernote:last-seen-version';

const BUNDLED_NOTES = bundledReleaseNotes as ReleaseNote[];

interface AppUpdateContextValue {
  hasPendingUpdate: boolean;
  isChecking: boolean;
  checkMessage: string | null;
  openChangelog: () => void;
  checkForUpdates: () => Promise<void>;
}

const DEFAULT_CONTEXT: AppUpdateContextValue = {
  hasPendingUpdate: false,
  isChecking: false,
  checkMessage: null,
  openChangelog: () => {},
  checkForUpdates: async () => {},
};

const AppUpdateContext = createContext<AppUpdateContextValue>(DEFAULT_CONTEXT);

function isValidReleaseNotes(data: unknown): data is ReleaseNote[] {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as ReleaseNote).version === 'string' &&
        typeof (item as ReleaseNote).title === 'string' &&
        Array.isArray((item as ReleaseNote).highlights),
    )
  );
}

async function fetchLiveReleaseNotes(): Promise<ReleaseNote[]> {
  try {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}release-notes.json?t=${Date.now()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return BUNDLED_NOTES;
    const parsed: unknown = await res.json();
    return isValidReleaseNotes(parsed) ? parsed : BUNDLED_NOTES;
  } catch {
    return BUNDLED_NOTES;
  }
}

export function AppUpdateProvider({ children }: { children: React.ReactNode }) {
  const [modalMode, setModalMode] = useState<UpdateModalMode>(null);
  const [notes, setNotes] = useState<ReleaseNote[]>(BUNDLED_NOTES);
  const [hasPendingUpdate, setHasPendingUpdate] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState<string | null>(null);

  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined);

  // Detect returning visitor opening a newer app version
  useEffect(() => {
    try {
      const lastSeen = localStorage.getItem(LAST_SEEN_VERSION_KEY);
      if (!lastSeen) {
        localStorage.setItem(LAST_SEEN_VERSION_KEY, APP_VERSION_INFO.version);
      } else if (lastSeen !== APP_VERSION_INFO.version) {
        setModalMode('whats-new');
      }
    } catch {
      // ignore storage errors in private browsing
    }
  }, []);

  // Register PWA Service Worker & listen for updates
  useEffect(() => {
    let intervalId: number | undefined;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        registrationRef.current?.update().catch(() => {});
      }
    };

    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setHasPendingUpdate(true);
        fetchLiveReleaseNotes().then((latestNotes) => {
          setNotes(latestNotes);
          setModalMode('update-available');
        });
      },
      onRegisteredSW(_swUrl, registration) {
        registrationRef.current = registration;
        if (registration) {
          intervalId = window.setInterval(() => {
            registration.update().catch(() => {});
          }, 10 * 60 * 1000);
        }
      },
    });

    updateSWRef.current = updateSW;
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  const openChangelog = useCallback(() => {
    setCheckMessage(null);
    setModalMode(hasPendingUpdate ? 'update-available' : 'changelog');
  }, [hasPendingUpdate]);

  const checkForUpdates = useCallback(async () => {
    setIsChecking(true);
    setCheckMessage(null);
    try {
      await registrationRef.current?.update();
      const latestNotes = await fetchLiveReleaseNotes();
      setNotes(latestNotes);
      const latestVersion = latestNotes[0]?.version;
      if (hasPendingUpdate || (latestVersion && latestVersion !== APP_VERSION_INFO.version)) {
        setHasPendingUpdate(true);
        setModalMode('update-available');
      } else {
        setCheckMessage('目前已是最新版本');
      }
    } catch {
      setCheckMessage('目前無法檢查更新，請確認網路連線');
    } finally {
      setIsChecking(false);
    }
  }, [hasPendingUpdate]);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      const targetVersion = notes[0]?.version;
      if (targetVersion) {
        localStorage.setItem(LAST_SEEN_VERSION_KEY, targetVersion);
      }
    } catch {
      // ignore storage errors
    }

    try {
      if (updateSWRef.current) {
        await updateSWRef.current(true);
      } else {
        window.location.reload();
      }
    } finally {
      setIsUpdating(false);
    }
  }, [notes]);

  const dismissModal = useCallback(() => {
    if (modalMode === 'whats-new') {
      try {
        localStorage.setItem(LAST_SEEN_VERSION_KEY, APP_VERSION_INFO.version);
      } catch {
        // ignore storage errors
      }
    }
    setModalMode(null);
    setCheckMessage(null);
  }, [modalMode]);

  return (
    <AppUpdateContext.Provider
      value={{
        hasPendingUpdate,
        isChecking,
        checkMessage,
        openChangelog,
        checkForUpdates,
      }}
    >
      {children}
      <UpdateNotificationModal
        mode={modalMode}
        notes={notes}
        isUpdating={isUpdating}
        isChecking={isChecking}
        checkMessage={checkMessage}
        onApplyUpdate={applyUpdate}
        onCheckUpdates={checkForUpdates}
        onClose={dismissModal}
      />
    </AppUpdateContext.Provider>
  );
}

export function useAppUpdate() {
  return useContext(AppUpdateContext);
}
