import { saveBlob, SaveResult } from '../native/saveFile';
import { GEMINI_API_KEY_STORAGE, CLAUDE_API_KEY_STORAGE } from './apiKey';

/**
 * Whole-app backup: every story plus the app's preferences, as one JSON file.
 *
 * Everything the app keeps lives in the WebView's localStorage, which Android wipes when the app
 * is uninstalled. A backup file in Documents/Writree survives that, so a user can move to a new
 * install (or a new phone) and restore. API keys are left out on purpose: the file is meant to be
 * copied around, and keys are quick to paste again.
 */
const BACKUP_FORMAT = 'writree-backup';
const BACKUP_VERSION = 1;
const BOOKS_KEY = 'inkbound_studio_books_v4';
const EXCLUDED = new Set([GEMINI_API_KEY_STORAGE, CLAUDE_API_KEY_STORAGE]);

interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: string;
  data: Record<string, string>;
}

function appKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('inkbound_') && !EXCLUDED.has(key)) keys.push(key);
  }
  return keys;
}

export async function exportBackup(): Promise<SaveResult> {
  const data: Record<string, string> = {};
  for (const key of appKeys()) data[key] = localStorage.getItem(key) ?? '';
  const file: BackupFile = { format: BACKUP_FORMAT, version: BACKUP_VERSION, createdAt: new Date().toISOString(), data };
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
  return saveBlob(blob, `Writree-sao-luu-${stamp}.json`);
}

/** Number of stories in a backup file, or an error message when the file is not a Writree backup. */
export function readBackup(text: string): { file: BackupFile; storyCount: number } {
  const parsed = JSON.parse(text) as Partial<BackupFile>;
  if (parsed?.format !== BACKUP_FORMAT || typeof parsed.data !== 'object' || !parsed.data) {
    throw new Error('not-a-backup');
  }
  const books = JSON.parse(parsed.data[BOOKS_KEY] || '[]');
  if (!Array.isArray(books)) throw new Error('not-a-backup');
  return { file: parsed as BackupFile, storyCount: books.length };
}

/** Replace the app's data with the backup's (API keys already on this device are kept). */
export function applyBackup(file: BackupFile): void {
  for (const key of appKeys()) localStorage.removeItem(key);
  for (const [key, value] of Object.entries(file.data)) {
    if (key.startsWith('inkbound_') && !EXCLUDED.has(key) && typeof value === 'string') {
      localStorage.setItem(key, value);
    }
  }
}
