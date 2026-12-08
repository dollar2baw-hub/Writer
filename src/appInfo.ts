/** Name and version shown to the author. (package.json keeps a plain semver for the build tools.) */
export const APP_NAME = 'Writree';
/** CI stamps the build number in (VITE_APP_VERSION), so the APK in hand can be told apart. */
export const APP_VERSION = import.meta.env.VITE_APP_VERSION ? `v${import.meta.env.VITE_APP_VERSION}` : 'v1.0.CG';
