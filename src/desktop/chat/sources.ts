import type { BookProject } from '../../types/story';
import { buildRelationshipsContext } from '../../utils/relationships';
import { apiFetch } from '../../utils/apiKey';
import type { ChatImage } from '../../ai/chat';
import { desktopBridge, type FolderFile } from '../env';
import { updateInstructions } from './storyUpdate';

/**
 * Reference material for the chat box: files the author attached and folders on the computer.
 * Everything is turned into plain text (Word and PDF through the same reader the story-file
 * import uses) plus a few pictures, then handed to the model with every message.
 */

export interface SourceDoc {
  name: string;
  text: string;
}

export interface ChatSource {
  id: string;
  kind: 'file' | 'folder';
  name: string;
  /** Folder path on the computer (folders only): lets the folder be read again. */
  path?: string;
  docs: SourceDoc[];
  images: ChatImage[];
  /** Files in a folder that were left out (too big, too many, unsupported type). */
  skipped?: number;
  status: 'loading' | 'ready' | 'error';
  error?: string;
}

/** Per file and overall limits, so one huge file cannot crowd out the rest. */
const MAX_DOC_CHARS = 120_000;
const MAX_TOTAL_CHARS = 700_000;
const MAX_IMAGES = 12;
const MAX_IMAGE_BYTES = 4.5 * 1024 * 1024;

const TEXT_EXT = /\.(txt|md|markdown|json|csv|tsv|html?|xml|ya?ml|rtf|log|ini)$/i;
const DOC_EXT = /\.(docx|pdf)$/i;
const IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;

export const ACCEPT_FILES = '.txt,.md,.markdown,.json,.csv,.tsv,.html,.htm,.xml,.yaml,.yml,.rtf,.docx,.pdf,.png,.jpg,.jpeg,.webp,.gif';

export const canPickFolder = (): boolean => typeof desktopBridge?.chatPickFolder === 'function';

export const newId = () => Math.random().toString(36).slice(2, 10);

function imageMime(name: string): string {
  const ext = name.toLowerCase().split('.').pop();
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'gif') return 'image/gif';
  return 'image/jpeg';
}

function docMime(name: string): string {
  return /\.pdf$/i.test(name)
    ? 'application/pdf'
    : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
}

async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** Word / PDF → text, with the reader the story-file import already uses. */
async function readDoc(name: string, base64: string): Promise<string> {
  const res = await apiFetch('/api/parse-story-file', {
    method: 'POST',
    body: JSON.stringify({ fileBase64: base64, mimeType: docMime(name), fileName: name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'READ_FAILED');
  return String(data.rawText || '');
}

/** Reads files picked with the file dialog or dropped on the chat box. */
export async function readFiles(files: File[]): Promise<Pick<ChatSource, 'docs' | 'images' | 'skipped'>> {
  const docs: SourceDoc[] = [];
  const images: ChatImage[] = [];
  let skipped = 0;
  for (const file of files) {
    try {
      if (IMAGE_EXT.test(file.name)) {
        if (file.size > MAX_IMAGE_BYTES) {
          skipped++;
          continue;
        }
        images.push({ name: file.name, mimeType: imageMime(file.name), data: await fileToBase64(file) });
      } else if (DOC_EXT.test(file.name)) {
        docs.push({ name: file.name, text: await readDoc(file.name, await fileToBase64(file)) });
      } else if (TEXT_EXT.test(file.name) || file.type.startsWith('text/')) {
        docs.push({ name: file.name, text: await file.text() });
      } else {
        skipped++;
      }
    } catch {
      skipped++;
    }
  }
  return { docs, images, skipped };
}

/** Opens the folder picker (desktop app only). */
export async function pickFolder(): Promise<string | null> {
  return desktopBridge?.chatPickFolder ? desktopBridge.chatPickFolder() : null;
}

/** Reads (or re-reads) a folder the author picked. */
export async function readFolder(folder: string): Promise<Pick<ChatSource, 'docs' | 'images' | 'skipped' | 'name'>> {
  if (!desktopBridge?.chatReadFolder) throw new Error('NO_FOLDER_ACCESS');
  const result = await desktopBridge.chatReadFolder(folder);
  const docs: SourceDoc[] = [];
  const images: ChatImage[] = [];
  let skipped = result.skipped.tooBig + result.skipped.tooMany + result.skipped.unsupported;
  const take = async (f: FolderFile) => {
    if (f.kind === 'text') docs.push({ name: f.path, text: f.text || '' });
    else if (f.kind === 'doc') docs.push({ name: f.path, text: await readDoc(f.path, f.base64 || '') });
    else if (images.length < MAX_IMAGES && f.size <= MAX_IMAGE_BYTES) {
      images.push({ name: f.path, mimeType: imageMime(f.path), data: f.base64 || '' });
    } else skipped++;
  };
  for (const f of result.files) {
    try {
      await take(f);
    } catch {
      skipped++;
    }
  }
  return { name: result.name, docs, images, skipped };
}

export const sourceChars = (s: ChatSource) => s.docs.reduce((n, d) => n + d.text.length, 0);

/** Story setup as text: what the chat model should know about the book. */
function storyBlock(book: BookProject, withChapters: boolean): string {
  const out: string[] = [`# Truyện: ${book.title}`];
  if (book.genre) out.push(`Thể loại: ${book.genre} · Độ tuổi: ${book.maturityRating} · Ngôi kể: ${book.pov || ''}`);
  if (book.synopsis) out.push(`## Tóm tắt\n${book.synopsis}`);
  if (book.notes) out.push(`## Ghi chú\n${book.notes}`);
  if (book.customNotes?.length) out.push(`## Thông tin khác\n${book.customNotes.map((n) => `- ${n}`).join('\n')}`);
  if (book.characters?.length) {
    out.push(
      '## Nhân vật\n' +
        book.characters
          .map((c) =>
            [
              `- ${c.name} (${c.role}${c.gender ? `, ${c.gender}` : ''}${c.age ? `, ${c.age}` : ''})`,
              c.appearance || c.physicalDescription ? `  Ngoại hình: ${c.appearance || c.physicalDescription}` : '',
              c.traits ? `  Tính cách: ${c.traits}` : '',
              c.motivation ? `  Động cơ: ${c.motivation}` : '',
              c.flawOrSecret ? `  Bí mật/khuyết điểm: ${c.flawOrSecret}` : '',
              c.notes ? `  Ghi chú: ${c.notes}` : '',
            ]
              .filter(Boolean)
              .join('\n')
          )
          .join('\n')
    );
  }
  const rel = buildRelationshipsContext(book.relationshipMap, book.characters || []);
  if (rel.trim()) out.push(rel.trim());
  if (book.lorebook?.length) {
    out.push(
      '## Thế giới / lore\n' +
        book.lorebook
          .map((l) => {
            const head = `- [${l.category}] ${l.title}: ${l.summary || ''}`;
            return l.description && l.description !== l.summary ? `${head}\n  ${l.description}` : head;
          })
          .join('\n')
    );
  }
  if (book.chapters?.length) {
    out.push(
      '## Các chương\n' +
        book.chapters
          .map((ch, i) => {
            const head = `### Chương ${i + 1}: ${ch.title}${ch.summary ? `\nTóm tắt: ${ch.summary}` : ''}`;
            if (withChapters && ch.content?.trim()) return `${head}\n${ch.content.trim()}`;
            const digest = ch.memory?.digest?.trim();
            return digest ? `${head}\nDiễn biến: ${digest}` : head;
          })
          .join('\n\n')
    );
  }
  return out.join('\n\n');
}

export interface BuiltContext {
  system: string;
  images: ChatImage[];
  /** True when some material had to be cut to fit. */
  trimmed: boolean;
}

/** System prompt: the chat's job, the story, then every attached document. */
export function buildContext(
  book: BookProject | undefined,
  sources: ChatSource[],
  options: { withChapters: boolean; lang: 'vi' | 'en' }
): BuiltContext {
  const parts: string[] = [
    options.lang === 'vi'
      ? `Bạn là trợ lý biên tập và nghiên cứu tư liệu cho một tác giả đang viết truyện trong app Writree.
Nhiệm vụ: trò chuyện, trả lời câu hỏi, và tổng hợp thông tin từ tư liệu tác giả đưa vào (file, thư mục) thành ghi chú dùng được cho truyện: nhân vật, bối cảnh, hệ thống tu luyện/phép thuật, địa danh, mốc thời gian, mâu thuẫn, ý tưởng.
- Trả lời bằng tiếng Việt, trừ khi tác giả viết bằng ngôn ngữ khác.
- Bám sát tư liệu và thiết lập truyện; khi dùng thông tin từ một file, ghi tên file trong ngoặc vuông, ví dụ [ten-file.docx].
- Nếu tư liệu mâu thuẫn với thiết lập truyện, chỉ ra chỗ mâu thuẫn thay vì tự chọn.
- Không bịa chi tiết rồi nói là có trong tư liệu. Thông tin bạn tự đề xuất thì nói rõ là đề xuất.
- Khi tổng hợp, trình bày gọn bằng tiêu đề và gạch đầu dòng để tác giả chép vào ghi chú truyện.`
      : `You are an editorial and research assistant for an author writing a story in the Writree app.
Chat, answer questions, and synthesise the reference material the author attached (files, folders) into notes usable for the story: characters, setting, magic/cultivation systems, places, timelines, conflicts, ideas.
- Stay faithful to the material and the story setup; cite the file name in square brackets when you use it.
- Point out contradictions between the material and the story instead of silently picking one.
- Never invent details and attribute them to the material; label your own suggestions as suggestions.
- When synthesising, use short headings and bullet points the author can paste into story notes.`,
  ];

  let budget = MAX_TOTAL_CHARS;
  let trimmed = false;
  const clip = (text: string, max: number) => {
    const limit = Math.max(0, Math.min(max, budget));
    if (text.length > limit) trimmed = true;
    const t = text.slice(0, limit);
    budget -= t.length;
    return t + (text.length > limit ? '\n[…đã cắt bớt…]' : '');
  };

  if (book) parts.push(updateInstructions(options.lang === 'vi'));
  if (book) parts.push(`<truyen>\n${clip(storyBlock(book, options.withChapters), 400_000)}\n</truyen>`);

  const docs = sources.filter((s) => s.status === 'ready').flatMap((s) =>
    s.docs.map((d) => ({ name: s.kind === 'folder' ? `${s.name}/${d.name}` : d.name, text: d.text }))
  );
  if (docs.length) {
    const body = docs
      .filter((d) => d.text.trim())
      .map((d) => `<tu_lieu ten="${d.name.replace(/"/g, "'")}">\n${clip(d.text.trim(), MAX_DOC_CHARS)}\n</tu_lieu>`)
      .join('\n\n');
    parts.push(`Tư liệu tác giả đính kèm:\n${body}`);
  }

  const images = sources
    .filter((s) => s.status === 'ready')
    .flatMap((s) => s.images)
    .slice(0, MAX_IMAGES);

  return { system: parts.join('\n\n'), images, trimmed };
}
