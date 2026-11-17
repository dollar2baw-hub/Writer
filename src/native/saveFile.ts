import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface SaveResult {
  /** Human readable location when the file was stored on the device, e.g. "Documents/InkBound/x.docx". */
  location?: string;
}

const EXPORT_FOLDER = 'InkBound';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.readAsDataURL(blob);
  });
}

function browserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function withTimestamp(filename: string): string {
  const dot = filename.lastIndexOf('.');
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  return dot > 0 ? `${filename.slice(0, dot)}-${stamp}${filename.slice(dot)}` : `${filename}-${stamp}`;
}

/**
 * Save an exported manuscript.
 * - Android: writes to Documents/InkBound, then opens the share sheet so it can be sent or opened.
 *   If shared storage is not writable the file goes to the app cache and is still offered for sharing.
 * - Browser (dev): normal download.
 */
export async function saveBlob(blob: Blob, filename: string): Promise<SaveResult> {
  if (!Capacitor.isNativePlatform()) {
    browserDownload(blob, filename);
    return {};
  }

  const data = await blobToBase64(blob);
  let uri: string | undefined;
  let location: string | undefined;

  // A file left behind by a previous install can't be overwritten, so retry under a new name.
  for (const name of [filename, withTimestamp(filename)]) {
    try {
      const written = await Filesystem.writeFile({
        path: `${EXPORT_FOLDER}/${name}`,
        data,
        directory: Directory.Documents,
        recursive: true,
      });
      uri = written.uri;
      location = `Documents/${EXPORT_FOLDER}/${name}`;
      break;
    } catch (err) {
      console.warn('Could not write to Documents', err);
    }
  }

  if (!uri) {
    const written = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache });
    uri = written.uri;
  }

  try {
    await Share.share({ title: filename, files: [uri] });
  } catch {
    /* share sheet dismissed */
  }

  return { location };
}
