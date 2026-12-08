import type { BookProject, Character, LoreCategory, LoreItem } from '../../types/story';

/**
 * Story-setup changes proposed by the chat model. The model writes them as one fenced
 * ```writree-update``` JSON block; the chat box shows them as a card and only writes them into
 * the story when the author presses Apply.
 */

const ROLES: Character['role'][] = ['Protagonist', 'Antagonist', 'Love Interest', 'Rival', 'Deuteragonist', 'Supporting'];
const LORE: LoreCategory[] = [
  'Location', 'Faction', 'Magic / Technology', 'Artifact', 'History / Lore', 'Creature', 'Conflict', 'Terrain', 'World',
];
const CHAR_FIELDS = ['gender', 'age', 'appearance', 'traits', 'motivation', 'flawOrSecret', 'voiceTone', 'relationshipDynamics', 'notes'] as const;
type CharField = (typeof CHAR_FIELDS)[number];

export interface CharacterPatch extends Partial<Record<CharField, string>> {
  name: string;
  role?: Character['role'];
  newName?: string;
}
export interface LorePatch {
  title: string;
  category?: LoreCategory;
  summary?: string;
  description?: string;
  tags?: string[];
}
export interface ChapterPatch {
  chapter: number;
  title?: string;
  summary?: string;
  notes?: string;
}

export interface StoryUpdate {
  title?: string;
  tagline?: string;
  genre?: string;
  pov?: string;
  synopsis?: string;
  notesAppend?: string;
  customNotesAdd?: string[];
  charactersAdd?: CharacterPatch[];
  charactersUpdate?: CharacterPatch[];
  loreAdd?: LorePatch[];
  loreUpdate?: LorePatch[];
  chaptersUpdate?: ChapterPatch[];
}

export const UPDATE_FENCE = 'writree-update';

/** Prompt text telling the model how to propose changes. */
export function updateInstructions(vi: boolean): string {
  const schema = `{
  "title": "…", "tagline": "…", "genre": "…", "pov": "…",
  "synopsis": "tóm tắt mới (thay toàn bộ)",
  "notesAppend": "đoạn thêm vào cuối Ghi chú",
  "customNotesAdd": ["mục 'Khác' mới"],
  "charactersAdd": [{"name": "…", "role": "Protagonist|Antagonist|Love Interest|Rival|Deuteragonist|Supporting", "gender": "…", "age": "…", "appearance": "…", "traits": "…", "motivation": "…", "flawOrSecret": "…", "voiceTone": "…", "relationshipDynamics": "…", "notes": "…"}],
  "charactersUpdate": [{"name": "tên đúng như trong thiết lập", "newName": "…", "role": "…", "traits": "…"}],
  "loreAdd": [{"title": "…", "category": "Location|Faction|Magic / Technology|Artifact|History / Lore|Creature|Conflict|Terrain|World", "summary": "…", "description": "…", "tags": ["…"]}],
  "loreUpdate": [{"title": "tên đúng như trong thiết lập", "summary": "…", "description": "…"}],
  "chaptersUpdate": [{"chapter": 1, "title": "…", "summary": "…", "notes": "…"}]
}`;
  return vi
    ? `## Cập nhật thiết lập truyện
Khi tác giả nhờ thêm, sửa hoặc ghi thông tin vào thiết lập truyện (nhân vật, thế giới/lore, tóm tắt, ghi chú, thể loại, chương), hãy viết vài câu nói ngắn sẽ thay đổi gì, rồi đặt MỘT khối mã \`\`\`${UPDATE_FENCE} chứa JSON hợp lệ ở cuối câu trả lời. App sẽ hiện thẻ xem trước để tác giả bấm Áp dụng; bạn không tự ghi được.
- Chỉ đưa các trường cần đổi; bỏ hẳn trường không đổi. Trường văn bản trong "charactersUpdate"/"loreUpdate"/"chaptersUpdate" sẽ THAY nội dung cũ, nên viết đầy đủ (gộp ý cũ còn giữ với ý mới).
- "name"/"title" trong *Update phải trùng tên đang có trong thiết lập. "chapter" là số thứ tự chương (bắt đầu từ 1).
- Không tạo khối này nếu tác giả không yêu cầu thay đổi thiết lập.
Mẫu (các khoá có thể dùng):
\`\`\`${UPDATE_FENCE}
${schema}
\`\`\``
    : `## Updating the story setup
When the author asks you to add, change or record something in the story setup (characters, world/lore, synopsis, notes, genre, chapters), say in a few words what will change, then put ONE \`\`\`${UPDATE_FENCE} code block with valid JSON at the end of your reply. The app shows a preview card and the author presses Apply; you cannot write it yourself.
- Include only the fields that change. Text fields in "charactersUpdate"/"loreUpdate"/"chaptersUpdate" REPLACE the old text, so write them in full (merge what stays with what is new).
- "name"/"title" in *Update must match an existing entry exactly. "chapter" is the 1-based chapter number.
- Never emit the block unless the author asked for a setup change.
Template (available keys):
\`\`\`${UPDATE_FENCE}
${schema}
\`\`\``;
}

const fenceRe = new RegExp('```\\s*' + UPDATE_FENCE + '\\s*\\n([\\s\\S]*?)(```|$)');

/** Splits a reply into the text to show and the proposed update (if any). While streaming, an unfinished block is hidden. */
export function splitReply(text: string): { body: string; update: StoryUpdate | null; pending: boolean } {
  const m = fenceRe.exec(text);
  if (!m) return { body: text, update: null, pending: false };
  const body = (text.slice(0, m.index) + text.slice(m.index + m[0].length)).trim();
  if (m[2] !== '```') return { body, update: null, pending: true };
  try {
    return { body, update: sanitize(JSON.parse(m[1])), pending: false };
  } catch {
    return { body, update: null, pending: false };
  }
}

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const strList = (v: unknown): string[] | undefined => {
  const list = Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : [];
  return list.length ? list : undefined;
};
const arr = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

function charPatch(o: any): CharacterPatch | null {
  const name = str(o.name);
  if (!name) return null;
  const p: CharacterPatch = { name };
  if (ROLES.includes(o.role)) p.role = o.role;
  const newName = str(o.newName);
  if (newName) p.newName = newName;
  for (const f of CHAR_FIELDS) {
    const v = str(o[f]);
    if (v) p[f] = v;
  }
  return p;
}
function lorePatch(o: any): LorePatch | null {
  const title = str(o.title);
  if (!title) return null;
  const p: LorePatch = { title };
  if (LORE.includes(o.category)) p.category = o.category;
  const summary = str(o.summary);
  const description = str(o.description);
  if (summary) p.summary = summary;
  if (description) p.description = description;
  const tags = strList(o.tags);
  if (tags) p.tags = tags;
  return p;
}

function sanitize(raw: any): StoryUpdate | null {
  if (!raw || typeof raw !== 'object') return null;
  const u: StoryUpdate = {};
  for (const k of ['title', 'tagline', 'genre', 'pov', 'synopsis', 'notesAppend'] as const) {
    const v = str(raw[k]);
    if (v) u[k] = v;
  }
  const custom = strList(raw.customNotesAdd);
  if (custom) u.customNotesAdd = custom;
  const ca = arr(raw.charactersAdd).map(charPatch).filter((x): x is CharacterPatch => !!x);
  const cu = arr(raw.charactersUpdate).map(charPatch).filter((x): x is CharacterPatch => !!x);
  const la = arr(raw.loreAdd).map(lorePatch).filter((x): x is LorePatch => !!x);
  const lu = arr(raw.loreUpdate).map(lorePatch).filter((x): x is LorePatch => !!x);
  const ch = arr(raw.chaptersUpdate)
    .map((o): ChapterPatch | null => {
      const n = Number(o.chapter);
      if (!Number.isInteger(n) || n < 1) return null;
      const p: ChapterPatch = { chapter: n };
      for (const k of ['title', 'summary', 'notes'] as const) {
        const v = str(o[k]);
        if (v) p[k] = v;
      }
      return p.title || p.summary || p.notes ? p : null;
    })
    .filter((x): x is ChapterPatch => !!x);
  if (ca.length) u.charactersAdd = ca;
  if (cu.length) u.charactersUpdate = cu;
  if (la.length) u.loreAdd = la;
  if (lu.length) u.loreUpdate = lu;
  if (ch.length) u.chaptersUpdate = ch;
  return Object.keys(u).length ? u : null;
}

const norm = (s: string) => s.trim().toLowerCase();

const FIELD_VI: Record<string, string> = {
  gender: 'giới tính', age: 'tuổi', appearance: 'ngoại hình', traits: 'tính cách', motivation: 'động cơ',
  flawOrSecret: 'bí mật', voiceTone: 'giọng nói', relationshipDynamics: 'quan hệ', notes: 'ghi chú', role: 'vai trò',
  newName: 'tên', summary: 'tóm tắt', description: 'mô tả', category: 'loại', tags: 'thẻ', title: 'tên',
};

export interface UpdateLine {
  kind: 'add' | 'edit' | 'skip';
  text: string;
}

/** Human-readable preview; entries that match nothing in the story are marked "skip". */
export function describeUpdate(book: BookProject, u: StoryUpdate, vi: boolean): UpdateLine[] {
  const t = (a: string, b: string) => (vi ? a : b);
  const fields = (o: object, skip: string[]) =>
    Object.keys(o)
      .filter((k) => !skip.includes(k))
      .map((k) => (vi ? FIELD_VI[k] || k : k))
      .join(', ');
  const lines: UpdateLine[] = [];
  if (u.title) lines.push({ kind: 'edit', text: `${t('Tên truyện', 'Title')}: ${u.title}` });
  if (u.tagline) lines.push({ kind: 'edit', text: `${t('Khẩu hiệu', 'Tagline')}: ${u.tagline}` });
  if (u.genre) lines.push({ kind: 'edit', text: `${t('Thể loại', 'Genre')}: ${u.genre}` });
  if (u.pov) lines.push({ kind: 'edit', text: `${t('Ngôi kể', 'POV')}: ${u.pov}` });
  if (u.synopsis) lines.push({ kind: 'edit', text: t('Tóm tắt truyện (viết lại)', 'Synopsis (rewritten)') });
  if (u.notesAppend) lines.push({ kind: 'add', text: t('Thêm vào Ghi chú', 'Append to Notes') });
  u.customNotesAdd?.forEach((n) => lines.push({ kind: 'add', text: `${t('Mục khác', 'Other')}: ${n.slice(0, 60)}` }));
  u.charactersAdd?.forEach((c) => {
    const exists = book.characters.some((x) => norm(x.name) === norm(c.name));
    lines.push(
      exists
        ? { kind: 'skip', text: `${t('Nhân vật đã có', 'Character exists')}: ${c.name}` }
        : { kind: 'add', text: `${t('Nhân vật mới', 'New character')}: ${c.name}` }
    );
  });
  u.charactersUpdate?.forEach((c) => {
    const exists = book.characters.some((x) => norm(x.name) === norm(c.name));
    lines.push(
      exists
        ? { kind: 'edit', text: `${c.name}: ${fields(c, ['name'])}` }
        : { kind: 'skip', text: `${t('Không thấy nhân vật', 'No character')}: ${c.name}` }
    );
  });
  u.loreAdd?.forEach((l) => {
    const exists = book.lorebook.some((x) => norm(x.title) === norm(l.title));
    lines.push(
      exists
        ? { kind: 'skip', text: `${t('Mục thế giới đã có', 'Lore exists')}: ${l.title}` }
        : { kind: 'add', text: `${t('Thế giới', 'Lore')}: ${l.title}` }
    );
  });
  u.loreUpdate?.forEach((l) => {
    const exists = book.lorebook.some((x) => norm(x.title) === norm(l.title));
    lines.push(
      exists
        ? { kind: 'edit', text: `${l.title}: ${fields(l, ['title'])}` }
        : { kind: 'skip', text: `${t('Không thấy mục', 'No lore entry')}: ${l.title}` }
    );
  });
  u.chaptersUpdate?.forEach((c) => {
    const ch = book.chapters[c.chapter - 1];
    lines.push(
      ch
        ? { kind: 'edit', text: `${t('Chương', 'Chapter')} ${c.chapter}: ${fields(c, ['chapter'])}` }
        : { kind: 'skip', text: `${t('Không có chương', 'No chapter')} ${c.chapter}` }
    );
  });
  return lines;
}

let seq = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${++seq}`;

/** Returns the story with the update written in. */
export function applyStoryUpdate(book: BookProject, u: StoryUpdate): BookProject {
  const b: BookProject = { ...book };
  if (u.title) b.title = u.title;
  if (u.tagline) b.tagline = u.tagline;
  if (u.genre) b.genre = u.genre;
  if (u.pov) b.pov = u.pov;
  if (u.synopsis) b.synopsis = u.synopsis;
  if (u.notesAppend) b.notes = [b.notes?.trim(), u.notesAppend].filter(Boolean).join('\n\n');
  if (u.customNotesAdd) b.customNotes = [...(b.customNotes || []).filter((n) => n.trim()), ...u.customNotesAdd];

  let characters = [...(b.characters || [])];
  u.charactersUpdate?.forEach((p) => {
    characters = characters.map((c) => {
      if (norm(c.name) !== norm(p.name)) return c;
      const next: Character = { ...c };
      if (p.newName) next.name = p.newName;
      if (p.role) next.role = p.role;
      for (const f of CHAR_FIELDS) if (p[f]) (next as any)[f] = p[f];
      return next;
    });
  });
  u.charactersAdd?.forEach((p) => {
    if (characters.some((c) => norm(c.name) === norm(p.name))) return;
    const role = p.role || 'Supporting';
    characters.push({
      id: uid('char'),
      name: p.name,
      role,
      gender: p.gender,
      age: p.age,
      appearance: p.appearance,
      traits: p.traits || '',
      motivation: p.motivation || '',
      flawOrSecret: p.flawOrSecret || '',
      voiceTone: p.voiceTone || '',
      relationshipDynamics: p.relationshipDynamics,
      notes: p.notes,
      avatarColor: role === 'Love Interest' ? '#ec4899' : '#f59e0b',
    });
  });
  b.characters = characters;

  let lore = [...(b.lorebook || [])];
  u.loreUpdate?.forEach((p) => {
    lore = lore.map((l) => {
      if (norm(l.title) !== norm(p.title)) return l;
      const next: LoreItem = { ...l };
      if (p.category) next.category = p.category;
      if (p.summary) next.summary = p.summary;
      if (p.description) next.description = p.description;
      if (p.tags) next.tags = p.tags;
      return next;
    });
  });
  u.loreAdd?.forEach((p) => {
    if (lore.some((l) => norm(l.title) === norm(p.title))) return;
    lore.push({
      id: uid('lore'),
      title: p.title,
      category: p.category || 'World',
      summary: p.summary,
      description: p.description || p.summary || '',
      tags: p.tags,
    });
  });
  b.lorebook = lore;

  if (u.chaptersUpdate) {
    b.chapters = b.chapters.map((ch, i) => {
      const p = u.chaptersUpdate!.find((x) => x.chapter === i + 1);
      if (!p) return ch;
      return { ...ch, ...(p.title ? { title: p.title } : {}), ...(p.summary ? { summary: p.summary } : {}), ...(p.notes ? { notes: p.notes } : {}) };
    });
  }
  b.updatedAt = new Date().toISOString().split('T')[0];
  return b;
}
