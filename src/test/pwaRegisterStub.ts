export interface RegisterSWOptions {
  immediate?: boolean;
  onNeedRefresh?: () => void;
  onOfflineReady?: () => void;
  onRegisteredSW?: (swUrl: string, registration: ServiceWorkerRegistration | undefined) => void;
  onRegisterError?: (error: unknown) => void;
}

let currentOptions: RegisterSWOptions | null = null;
let mockUpdateSW: (reloadPage?: boolean) => Promise<void> = async () => {};

export function __setMockPwaHooks(hooks: {
  updateSW?: (reloadPage?: boolean) => Promise<void>;
}) {
  mockUpdateSW = hooks.updateSW ?? (async () => {});
  currentOptions = null;
}

export function __triggerMockNeedRefresh() {
  currentOptions?.onNeedRefresh?.();
}

export function registerSW(options: RegisterSWOptions = {}) {
  currentOptions = options;
  return (reloadPage?: boolean) => mockUpdateSW(reloadPage);
}
