import { isClaudeModel, Step2ModelId } from '../ai/models';
import { BookProject, Chapter, ChapterMemory, Character, getEffectiveChapterAdjustment } from '../types/story';
import { apiFetch, getClaudeApiKey, getCustomApiKey } from './apiKey';

/**
 * Story memory.
 *
 * Before the AI writes, it first reads the chapters that came before and notes down what must
 * carry over (events, where each character ended up, what changed, what is still open). Each
 * chapter's record is cached on the chapter and only redone when that chapter's text changes,
 * so a long story is scanned once, not on every request.
 */

/** Text the current chapter must have before it gets its own record (shorter text is sent verbatim). */
const ACTIVE_CHAPTER_SCAN_FROM = 4000;
const MAX_SCAN_CHARS = 150_000;
const PARALLEL_SCANS = 3;

export function hashText(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return `${text.length}:${hash >>> 0}`;
}

/** Reading tasks use a fast model from the same provider as the model the author picked. */
export function readingModelFor(selected?: Step2ModelId): Step2ModelId {
  if (selected) return isClaudeModel(selected) ? 'claude-haiku-5-5' : 'gemini-3.8-flash';
  // No model picked (e.g. "AI adds information"): use whichever key the author has saved.
  return !getCustomApiKey() && getClaudeApiKey() ? 'claude-haiku-5-5' : 'gemini-3.8-flash';
}

/** Story characters plus the ones introduced in chapters up to (and including) the given one. */
export function charactersForChapter(book: BookProject, chapterId?: string): Character[] {
  const all = [...(book.characters || [])];
  const extra = chapterId ? getEffectiveChapterAdjustment(book.chapters || [], chapterId)?.newCharacters || [] : [];
  extra.forEach((c) => {
    if (!all.some((known) => known.id === c.id || known.name === c.name)) all.push(c);
  });
  return all;
}

export interface StoryMemoryResult {
  /** Prompt block with everything the earlier chapters established ('' when there is nothing yet). */
  context: string;
  /** Records made during this call, keyed by chapter id, for the caller to save on the story. */
  memories: Record<string, ChapterMemory>;
  /** Chapters that could not be scanned (their raw ending was used instead). */
  failed: number;
}

interface CollectOptions {
  model?: Step2ModelId;
  /** Called as chapters finish scanning; `total` is 0 when everything was already remembered. */
  onProgress?: (done: number, total: number) => void;
}

async function scanChapter(book: BookProject, chapter: Chapter, index: number, model: Step2ModelId): Promise<string> {
  const res = await apiFetch('/api/scan-chapter', {
    method: 'POST',
    body: JSON.stringify({
      model,
      storyTitle: book.title,
      chapterTitle: chapter.title,
      chapterNumber: index + 1,
      chapterText: chapter.content.slice(0, MAX_SCAN_CHARS),
      characterNames: charactersForChapter(book, chapter.id).map((c) => c.name),
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.digest) {
    const error = new Error(data.error || 'Scan failed') as Error & { status?: number };
    error.status = res.status;
    throw error;
  }
  return String(data.digest).trim();
}

/** Raw stand-in for a chapter the AI could not scan: its opening and its ending. */
function rawExcerpt(text: string): string {
  const clean = text.trim();
  if (clean.length <= 2000) return clean;
  return `${clean.slice(0, 600)}\n[…]\n${clean.slice(-1400)}`;
}

/**
 * Scans what still needs scanning, then returns the memory block for a scene written in (or right
 * after) `activeChapterId`. Throws only when no API key is available; any other scan failure
 * falls back to a raw excerpt of that chapter so writing can still go ahead.
 */
export async function collectStoryMemory(
  book: BookProject,
  activeChapterId: string | undefined,
  options: CollectOptions = {}
): Promise<StoryMemoryResult> {
  const chapters = book.chapters || [];
  const activeIndex = chapters.findIndex((c) => c.id === activeChapterId);
  const lastIndex = activeIndex === -1 ? chapters.length - 1 : activeIndex;
  const model = readingModelFor(options.model);

  // Earlier chapters always count; the current one only once it is too long to send whole.
  const relevant = chapters
    .map((chapter, index) => ({ chapter, index }))
    .filter(({ chapter, index }) => {
      const length = (chapter.content || '').trim().length;
      if (length === 0 || index > lastIndex) return false;
      return index < lastIndex || index !== activeIndex || length > ACTIVE_CHAPTER_SCAN_FROM;
    });

  const records = new Map<string, string>();
  const memories: Record<string, ChapterMemory> = {};
  const toScan = relevant.filter(({ chapter }) => {
    const hash = hashText(chapter.content);
    if (chapter.memory?.digest && chapter.memory.sourceHash === hash) {
      records.set(chapter.id, chapter.memory.digest);
      return false;
    }
    return true;
  });

  let failed = 0;
  let done = 0;
  options.onProgress?.(0, toScan.length);
  for (let i = 0; i < toScan.length; i += PARALLEL_SCANS) {
    await Promise.all(
      toScan.slice(i, i + PARALLEL_SCANS).map(async ({ chapter, index }) => {
        try {
          const digest = await scanChapter(book, chapter, index, model);
          records.set(chapter.id, digest);
          memories[chapter.id] = {
            digest,
            sourceHash: hashText(chapter.content),
            updatedAt: new Date().toISOString(),
          };
        } catch (error: any) {
          // Without a key nothing else will work either: let the caller show that message.
          if (error?.status === 401) throw error;
          console.warn(`Could not scan chapter "${chapter.title}"`, error);
          failed += 1;
          records.set(chapter.id, `(Chưa quét được chương này — trích nguyên văn)\n${rawExcerpt(chapter.content)}`);
        } finally {
          done += 1;
          options.onProgress?.(done, toScan.length);
        }
      })
    );
  }

  if (relevant.length === 0) return { context: '', memories, failed };

  const sections = relevant.map(({ chapter, index }) => {
    const label = index === activeIndex ? ' (CHƯƠNG ĐANG VIẾT — phần đã có)' : '';
    const setup: string[] = [];
    if (chapter.summary?.trim()) setup.push(`Tóm tắt của tác giả: ${chapter.summary.trim()}`);
    if (chapter.notes?.trim()) setup.push(`Ghi chú của tác giả: ${chapter.notes.trim()}`);
    return `■ Chương ${index + 1}: "${chapter.title}"${label}\n${setup.length ? setup.join('\n') + '\n' : ''}${records.get(chapter.id) || ''}`;
  });

  // The exact words the previous chapter ended on, so a new chapter can pick up mid-moment.
  let endingBlock = '';
  const activeLength = activeIndex === -1 ? 0 : (chapters[activeIndex].content || '').trim().length;
  if (activeLength < 2000) {
    const previous = [...relevant].reverse().find(({ index }) => index !== activeIndex);
    if (previous) {
      endingBlock = `\n\n■ ĐOẠN KẾT CỦA CHƯƠNG ${previous.index + 1} (nguyên văn — cảnh mới nối tiếp từ đây)\n"""\n${previous.chapter.content.trim().slice(-1500)}\n"""`;
    }
  }

  const context = `=== BỘ NHỚ TRUYỆN: NHỮNG GÌ CÁC CHƯƠNG TRƯỚC ĐÃ XÁC LẬP (AI ĐÃ QUÉT — LÀ CANON) ===
[CHỈ THỊ GHI NHỚ: Trước khi viết, đọc lại toàn bộ bộ nhớ này cùng thiết lập truyện và ý tưởng của tác giả. Cảnh mới PHẢI nối tiếp đúng trạng thái cuối cùng của từng nhân vật (đang ở đâu, thể trạng, cảm xúc, điều đã biết, thứ đang mang theo), giữ nguyên mọi thay đổi đã xảy ra ở các chương trước (quan hệ, vết thương, lời hứa, bí mật đã lộ, cách xưng hô), và móc nối với các tình tiết còn bỏ ngỏ khi hợp lý. Không "đặt lại" nhân vật về trạng thái ban đầu, không lặp lại sự kiện đã xảy ra, không mâu thuẫn với bộ nhớ.]

${sections.join('\n\n')}${endingBlock}
=== HẾT BỘ NHỚ TRUYỆN ===`;

  return { context, memories, failed };
}
