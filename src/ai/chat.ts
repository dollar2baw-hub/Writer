import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI, type Content, type Part } from '@google/genai';
import { getClaudeApiKey, getCustomApiKey } from '../utils/apiKey';
import { isClaudeModel, resolveStep2Model, type Step2ModelId } from './models';

/**
 * Multi-turn chat with the models the app already has (Gemini with the author's Gemini key,
 * Claude with their Claude key). Used by the desktop chat box. Calls go straight from the app to
 * the provider, like every other AI call in Writree; the reply streams in through `onText`.
 */

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatImage {
  name: string;
  mimeType: string;
  /** Base64 without the data: prefix. */
  data: string;
}

export interface ChatRequest {
  model: Step2ModelId;
  /** Instructions plus the reference material (story, files, folders). */
  system: string;
  /** Whole conversation, oldest first; the last turn is the user's new message. */
  turns: ChatTurn[];
  /** Pictures from the reference material, shown to the model before the conversation. */
  images?: ChatImage[];
  signal?: AbortSignal;
  onText: (snapshot: string) => void;
}

/** Error whose message is a code the chat box turns into a sentence. */
export class ChatError extends Error {
  constructor(code: string) {
    super(code);
    this.name = 'ChatError';
  }
}

export async function streamChat(req: ChatRequest): Promise<string> {
  const model = resolveStep2Model(req.model);
  return isClaudeModel(model) ? streamClaude(req, model) : streamGemini(req, model);
}

async function streamGemini(req: ChatRequest, model: string): Promise<string> {
  const key = getCustomApiKey();
  if (!key) throw new ChatError('MISSING_GEMINI_KEY');
  const ai = new GoogleGenAI({ apiKey: key });

  const contents: Content[] = req.turns.map((t) => ({
    role: t.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: t.text }],
  }));
  if (req.images?.length && contents[0]) {
    const imageParts: Part[] = req.images.flatMap((img) => [
      { text: `[Ảnh tư liệu: ${img.name}]` },
      { inlineData: { mimeType: img.mimeType, data: img.data } },
    ]);
    contents[0] = { ...contents[0], parts: [...imageParts, ...(contents[0].parts || [])] };
  }

  let text = '';
  const stream = await ai.models.generateContentStream({
    model,
    contents,
    config: { systemInstruction: req.system, abortSignal: req.signal },
  });
  for await (const chunk of stream) {
    if (req.signal?.aborted) break;
    const piece = chunk.text || '';
    if (piece) {
      text += piece;
      req.onText(text);
    }
  }
  return text.trim();
}

async function streamClaude(req: ChatRequest, model: string): Promise<string> {
  const key = getClaudeApiKey();
  if (!key) throw new ChatError('MISSING_CLAUDE_KEY');
  const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });

  const messages: Anthropic.Beta.BetaMessageParam[] = req.turns.map((t) => ({ role: t.role, content: t.text }));
  if (req.images?.length && messages[0]) {
    const blocks: Anthropic.Beta.BetaContentBlockParam[] = req.images.flatMap((img) => [
      { type: 'text' as const, text: `[Ảnh tư liệu: ${img.name}]` },
      {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: img.mimeType as 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif',
          data: img.data,
        },
      },
    ]);
    messages[0] = { role: 'user', content: [...blocks, { type: 'text', text: req.turns[0].text }] };
  }

  try {
    const stream = client.beta.messages.stream(
      {
        model,
        max_tokens: 32000,
        // The reference material is the same on every turn: cache it.
        system: [{ type: 'text', text: req.system, cache_control: { type: 'ephemeral' } }],
        messages,
        // If Sonnet's safety classifier declines, the API retries on its fallback model in the same call.
        ...(model === 'claude-sonnet-5-5'
          ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
          : {}),
      },
      { signal: req.signal }
    );
    stream.on('text', (_delta, snapshot) => req.onText(snapshot));
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') throw new ChatError('CLAUDE_REFUSED');
    return message.content
      .map((block) => (block.type === 'text' ? block.text : ''))
      .join('')
      .trim();
  } catch (error) {
    if (error instanceof ChatError) throw error;
    if (error instanceof Anthropic.APIUserAbortError) return '';
    if (error instanceof Anthropic.AuthenticationError) throw new ChatError('CLAUDE_INVALID_KEY');
    if (error instanceof Anthropic.PermissionDeniedError) throw new ChatError('CLAUDE_NO_ACCESS');
    if (error instanceof Anthropic.RateLimitError) throw new ChatError('RATE_LIMIT');
    if (error instanceof Anthropic.APIConnectionError) throw new ChatError('CONNECTION');
    throw error;
  }
}
