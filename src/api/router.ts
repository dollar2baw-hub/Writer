/**
 * Minimal in-app replacement for the Express router the web version used.
 * Handlers keep their `(req, res)` shape; `dispatchApiRequest` runs them
 * locally and hands back a standard `Response`, so callers can keep using
 * the same code they used with `fetch('/api/...')`.
 */

export interface ApiRequest {
  headers: Record<string, string | undefined>;
  body: any;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(payload: unknown): ApiResponse;
}

type Handler = (req: ApiRequest, res: ApiResponse) => unknown | Promise<unknown>;

const routes = new Map<string, Handler>();

export const app = {
  post(path: string, handler: Handler) {
    routes.set(path, handler);
  },
};

const LANG_STORAGE_KEY = 'inkbound_studio_lang_v2';

function missingKeyMessage(): string {
  let lang = 'vi';
  try {
    lang = localStorage.getItem(LANG_STORAGE_KEY) || 'vi';
  } catch {
    /* ignore */
  }
  return lang === 'en'
    ? 'No Gemini API key yet. Open Settings → Personal API Key, paste your key and save it.'
    : 'Chưa có khóa API Gemini. Mở Cài đặt → API cá nhân, dán khóa của bạn rồi bấm Lưu.';
}

function networkMessage(): string {
  let lang = 'vi';
  try {
    lang = localStorage.getItem(LANG_STORAGE_KEY) || 'vi';
  } catch {
    /* ignore */
  }
  return lang === 'en'
    ? 'No internet connection. AI features need a network connection.'
    : 'Không có kết nối mạng. Các tính năng AI cần Internet để hoạt động.';
}

function toResponse(status: number, payload: any): Response {
  if (payload && typeof payload === 'object' && typeof payload.error === 'string') {
    if (payload.error === 'MISSING_API_KEY') {
      status = 401;
      payload = { ...payload, error: missingKeyMessage() };
    } else if (payload.error.startsWith('{')) {
      // Gemini reports failures as a JSON blob; show only its human-readable message.
      try {
        const message = JSON.parse(payload.error)?.error?.message;
        if (typeof message === 'string' && message) payload = { ...payload, error: message };
      } catch {
        /* keep the original text */
      }
    }
  }
  return new Response(JSON.stringify(payload ?? null), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function dispatchApiRequest(
  path: string,
  headers: Record<string, string | undefined>,
  body: any,
): Promise<Response> {
  // Handlers are loaded on first use so the prompt code stays out of the startup bundle.
  await import('./handlers');

  const handler = routes.get(path);
  if (!handler) {
    return toResponse(404, { error: `Unknown API route: ${path}` });
  }

  // Only local file parsing with plain text can work offline; everything else calls Gemini.
  if (typeof navigator !== 'undefined' && navigator.onLine === false && !body?.textContent) {
    return toResponse(503, { error: networkMessage() });
  }

  let status = 200;
  let payload: unknown;
  let sent = false;
  const res: ApiResponse = {
    status(code) {
      status = code;
      return res;
    },
    json(data) {
      payload = data;
      sent = true;
      return res;
    },
  };

  try {
    await handler({ headers, body }, res);
  } catch (err: any) {
    return toResponse(500, { error: err?.message || 'Unexpected error' });
  }

  return sent ? toResponse(status, payload) : toResponse(500, { error: 'No response from handler' });
}
