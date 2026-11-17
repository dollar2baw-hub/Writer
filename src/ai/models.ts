/**
 * Gemini models the app can write with. One list, shared by the UI pickers and the
 * on-device API layer, so adding a model is a single entry here.
 */
export interface AiModelInfo {
  id: string;
  /** Full name shown on the picker card. */
  name: string;
  /** Short name for tight spots (headers, buttons). */
  short: string;
  note: { vi: string; en: string };
}

export const AI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    short: '3.8 Flash',
    note: { vi: 'Mặc định • Mượt & Sâu sắc', en: 'Default • Deep & Rich' },
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    short: '3.5 Flash Lite',
    note: { vi: 'Nhanh • Tiết kiệm hạn mức', en: 'Fast • Easy on quota' },
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro',
    short: '3.1 Pro',
    note: { vi: 'Suy luận kỹ • Chậm hơn (preview)', en: 'Careful reasoning • Slower (preview)' },
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    short: '3.1 Flash Lite',
    note: { vi: 'Siêu nhẹ • Tránh quá tải', en: 'Ultra-light • Fast quota' },
  },
] as const satisfies readonly AiModelInfo[];

export type AiModelId = (typeof AI_MODELS)[number]['id'];

export const DEFAULT_MODEL: AiModelId = 'gemini-3.8-flash';

/** Returns a model id the app supports, falling back to the default for anything else. */
export function resolveModel(id: unknown): AiModelId {
  const match = AI_MODELS.find((m) => m.id === id);
  return match ? match.id : DEFAULT_MODEL;
}

export function getModelInfo(id: unknown): AiModelInfo {
  const resolved = resolveModel(id);
  return AI_MODELS.find((m) => m.id === resolved)!;
}
