import Anthropic from '@anthropic-ai/sdk';
import type { ClaudeModelId } from '../ai/models';

/**
 * Claude side of the on-device API layer (step 2 of Scene Gen).
 *
 * Like the Gemini calls, requests go straight from the app to the provider with
 * the key the author saved in Settings — there is no server in between, which is
 * why the SDK's browser guard is switched off here.
 */

/** Error whose message is a code the router turns into a localized sentence. */
export class ClaudeError extends Error {
  constructor(code: string) {
    super(code);
    this.name = 'ClaudeError';
  }
}

function createClient(apiKey: string): Anthropic {
  const key = apiKey.trim();
  if (!key) throw new ClaudeError('MISSING_CLAUDE_API_KEY');
  return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
}

function toClaudeError(error: unknown): Error {
  if (error instanceof ClaudeError) return error;
  if (error instanceof Anthropic.AuthenticationError) return new ClaudeError('CLAUDE_INVALID_KEY');
  if (error instanceof Anthropic.PermissionDeniedError) return new ClaudeError('CLAUDE_NO_ACCESS');
  if (error instanceof Anthropic.RateLimitError) return new ClaudeError('CLAUDE_RATE_LIMIT');
  if (error instanceof Anthropic.APIConnectionError) return new ClaudeError('CLAUDE_CONNECTION');
  if (error instanceof Anthropic.APIError) {
    const body = error.error as { error?: { message?: string } } | undefined;
    return new Error(body?.error?.message || error.message);
  }
  return error instanceof Error ? error : new Error(String(error));
}

/** Checks the key without spending tokens. */
export async function verifyClaudeKey(apiKey: string): Promise<void> {
  try {
    await createClient(apiKey).models.retrieve('claude-haiku-5-5');
  } catch (error) {
    throw toClaudeError(error);
  }
}

export async function generateWithClaude(options: {
  apiKey: string;
  model: ClaudeModelId;
  system: string;
  prompt: string;
}): Promise<string> {
  const { apiKey, model, system, prompt } = options;
  try {
    const client = createClient(apiKey);
    // Streamed so a long scene cannot run into the HTTP timeout; thinking is left on its default (adaptive).
    const stream = client.beta.messages.stream({
      model,
      max_tokens: 64000,
      system,
      messages: [{ role: 'user', content: prompt }],
      // If Sonnet's safety classifier declines, let the API retry on its fallback model in the same call.
      // Haiku has no server-side fallback.
      ...(model === 'claude-sonnet-5-5'
        ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
        : {}),
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === 'refusal') throw new ClaudeError('CLAUDE_REFUSED');

    return message.content
      .map((block) => (block.type === 'text' ? block.text : ''))
      .join('')
      .trim();
  } catch (error) {
    throw toClaudeError(error);
  }
}
