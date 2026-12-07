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

export const CLAUDE_API_KEY_STORAGE = 'inkbound_claude_api_key_v1';

/** The author's Claude API key (used by step 2 of Scene Gen), or '' when none is saved. */
export function getClaudeApiKey(): string {
  try {
    return (localStorage.getItem(CLAUDE_API_KEY_STORAGE) || '').trim();
  } catch (err) {
    console.warn('Unable to read Claude API key from localStorage', err);
    return '';
  }
}

/** Saves the Claude API key; an empty value removes it. */
export function setClaudeApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(CLAUDE_API_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(CLAUDE_API_KEY_STORAGE);
    }
  } catch (err) {
    console.error('Unable to save Claude API key to localStorage', err);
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
 * Drop-in replacement for `fetch('/api/...')`.
 *
 * The app has no backend: every `/api/*` call is executed on-device by the
 * handlers in `src/api`, which call Gemini directly with the user's own key.
 * The returned object is a real `Response`, so callers use `.ok` / `.json()` as before.
 */
export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url;
  const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];

  const headers: Record<string, string> = {};
  new Headers(init?.headers || {}).forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  if (!headers['x-gemini-api-key']) {
    const customKey = getCustomApiKey();
    if (customKey) headers['x-gemini-api-key'] = customKey;
  }
  if (!headers['x-claude-api-key']) {
    const claudeKey = getClaudeApiKey();
    if (claudeKey) headers['x-claude-api-key'] = claudeKey;
  }

  let body: any = {};
  if (typeof init?.body === 'string' && init.body) {
    try {
      body = JSON.parse(init.body);
    } catch {
      body = {};
    }
  }

  const { dispatchApiRequest } = await import('../api/router');
  return dispatchApiRequest(path, headers, body);
}
