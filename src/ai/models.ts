/**
 * Models the app can write with. One list, shared by the UI pickers and the
 * on-device API layer, so adding a model is a single entry here.
 *
 * Gemini models power every AI feature. Claude models are offered in Scene Gen
 * (drafting a scene and step 2, the review / upgrade pass) and use the author's
 * own Claude API key.
 */
export type AiProvider = 'gemini' | 'claude';

export interface AiModelInfo {
  id: string;
  provider: AiProvider;
  /** Full name shown on the picker card. */
  name: string;
  /** Short name for tight spots (headers, buttons). */
  short: string;
  note: { vi: string; en: string };
}

export const AI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    provider: 'gemini',
    name: 'Gemini 3.8 Flash',
    short: '3.8 Flash',
    note: { vi: 'Mặc định • Mượt & Sâu sắc', en: 'Default • Deep & Rich' },
  },
  {
    id: 'gemini-3.1-flash-lite',
    provider: 'gemini',
    name: 'Gemini 3.1 Flash Lite',
    short: '3.1 Flash Lite',
    note: { vi: 'Siêu nhẹ • Tránh quá tải', en: 'Ultra-light • Fast quota' },
  },
] as const satisfies readonly AiModelInfo[];

export const CLAUDE_MODELS = [
  {
    id: 'claude-sonnet-5-5',
    provider: 'claude',
    name: 'Claude Sonnet 5.5',
    short: 'Sonnet 5.5',
    note: { vi: 'Văn phong tinh tế • Cần khóa Claude', en: 'Refined prose • Needs Claude key' },
  },
  {
    id: 'claude-haiku-5-5',
    provider: 'claude',
    name: 'Claude Haiku 5.5',
    short: 'Haiku 5.5',
    note: { vi: 'Nhanh & rẻ • Cần khóa Claude', en: 'Fast & cheap • Needs Claude key' },
  },
] as const satisfies readonly AiModelInfo[];

/** Scene Gen (drafting and step 2) can use either provider. */
export const STEP2_MODELS = [...AI_MODELS, ...CLAUDE_MODELS] as const;

export type AiModelId = (typeof AI_MODELS)[number]['id'];
export type ClaudeModelId = (typeof CLAUDE_MODELS)[number]['id'];
export type Step2ModelId = AiModelId | ClaudeModelId;

export const DEFAULT_MODEL: AiModelId = 'gemini-3.8-flash';

/** Returns a Gemini model id the app supports, falling back to the default for anything else. */
export function resolveModel(id: unknown): AiModelId {
  const match = AI_MODELS.find((m) => m.id === id);
  return match ? match.id : DEFAULT_MODEL;
}

/** Same as `resolveModel`, but Claude models are also accepted. */
export function resolveStep2Model(id: unknown): Step2ModelId {
  const match = STEP2_MODELS.find((m) => m.id === id);
  return match ? match.id : DEFAULT_MODEL;
}

export function isClaudeModel(id: unknown): id is ClaudeModelId {
  return CLAUDE_MODELS.some((m) => m.id === id);
}

export function getModelInfo(id: unknown): AiModelInfo {
  const resolved = resolveStep2Model(id);
  return STEP2_MODELS.find((m) => m.id === resolved)!;
}
