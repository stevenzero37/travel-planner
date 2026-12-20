export interface AppVersionInfo {
  version: string;
  commit: string;
  buildTime: string;
  label: string;
}

const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
const commit = typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : 'dev';
const buildTime = typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : '';

export const APP_VERSION_INFO: AppVersionInfo = {
  version,
  commit,
  buildTime,
  label: commit ? `v${version} (${commit})` : `v${version}`,
};
