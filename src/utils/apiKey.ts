export const GEMINI_API_KEY_STORAGE = 'inkbound_gemini_api_key_v1';

/**
 * Retrieve user's custom Google Gemini API Key from localStorage
 */
export function getCustomApiKey(): string {
  try {
    const key = localStorage.getItem(GEMINI_API_KEY_STORAGE);
    return key ? key.trim() : '';
  } catch (err) {
    console.warn('Unable to read API key from localStorage', err);
    return '';
  }
}

/**
 * Save user's custom Google Gemini API Key to localStorage
 */
export function setCustomApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_API_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    }
  } catch (err) {
    console.error('Unable to save API key to localStorage', err);
  }
}

/**
 * Remove custom Google Gemini API Key from localStorage
 */
export function clearCustomApiKey(): void {
  try {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
  } catch (err) {
    console.warn('Unable to clear API key from localStorage', err);
  }
}

/**
 * Helper to construct headers with the user's custom API key (if set)
 */
export function getApiHeaders(additionalHeaders?: HeadersInit): HeadersInit {
  const customKey = getCustomApiKey();
  const headers = new Headers(additionalHeaders || {});
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (customKey && !headers.has('x-gemini-api-key')) {
    headers.set('x-gemini-api-key', customKey);
  }
  return headers;
}

/**
 * Safe fetch wrapper for all `/api/*` requests that automatically includes
 * the user's custom Google Gemini API key if configured.
 * Does not mutate window.fetch to avoid read-only getter errors.
 */
export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const customKey = getCustomApiKey();
  const initObj = init ? { ...init } : {};
  const headers = new Headers(initObj.headers || {});

  if (!headers.has('Content-Type') && (!initObj.body || typeof initObj.body === 'string')) {
    headers.set('Content-Type', 'application/json');
  }

  if (customKey && !headers.has('x-gemini-api-key')) {
    headers.set('x-gemini-api-key', customKey);
  }

  initObj.headers = headers;
  return fetch(input, initObj);
}
