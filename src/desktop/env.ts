/** Bridge exposed by electron/preload.cjs. Present only when running as the desktop app. */
export interface DesktopBridge {
  platform: string;
  setTitleBar(options: { color?: string; symbolColor?: string; height?: number }): void;
  setFullscreen(on: boolean): void;
}

declare global {
  interface Window {
    inkboundDesktop?: DesktopBridge;
  }
}

export const desktopBridge: DesktopBridge | undefined =
  typeof window !== 'undefined' ? window.inkboundDesktop : undefined;

/**
 * True inside the desktop app. Adding `?desktop` to the URL turns the desktop interface on in a
 * normal browser too, which is handy while developing with `npm run dev`.
 */
export const isDesktop: boolean =
  !!desktopBridge ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('desktop'));
