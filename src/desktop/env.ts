/** Bridge exposed by electron/preload.cjs. Present only when running as the desktop app. */
export interface DesktopBridge {
  platform: string;
  setTitleBar(options: { color?: string; symbolColor?: string; height?: number }): void;
  setFullscreen(on: boolean): void;
  /** Opens the system folder picker; resolves to the chosen folder, or null. Older shells lack it. */
  chatPickFolder?(): Promise<string | null>;
  /** Reads the supported files of a folder chosen with `chatPickFolder` (subfolders included). */
  chatReadFolder?(folder: string): Promise<FolderReadResult>;
}

export interface FolderFile {
  /** Path inside the folder, with forward slashes. */
  path: string;
  ext: string;
  kind: 'text' | 'doc' | 'image';
  size: number;
  text?: string;
  base64?: string;
}

export interface FolderReadResult {
  folder: string;
  name: string;
  files: FolderFile[];
  skipped: { tooBig: number; tooMany: number; unsupported: number };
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
