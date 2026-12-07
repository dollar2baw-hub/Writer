import React from 'react';
import { AlertCircle, Check, ChevronDown, Plus, ScanSearch, SlidersHorizontal, Sparkles, Trash2, Users, X } from 'lucide-react';
import { AppLanguage, AppThemeMode, BookProject, Chapter, Character } from '../types/story';
import { apiFetch } from '../utils/apiKey';
import { charactersForChapter, readingModelFor } from '../utils/storyMemory';
import { useBackHandler } from '../native/backButton';

interface ChapterSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: BookProject;
  chapter: Chapter;
  /** Opened through "AI adds information": start scanning the chapter right away. */
  autoScan?: boolean;
  /** Every change is saved straight to the chapter. */
  onUpdate: (chapterId: string, patch: { summary?: string; notes?: string; newCharacters?: Character[] }) => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

/** A character the AI found in the chapter, waiting for the author to accept or ignore it. */
interface Candidate {
  name: string;
  role: string;
  gender: string;
  age: string;
  appearance: string;
  traits: string;
  storyRole: string;
  notes: string[];
}

const ROLES: { id: Character['role']; vi: string; en: string }[] = [
  { id: 'Protagonist', vi: 'Nhân vật chính', en: 'Protagonist' },
  { id: 'Deuteragonist', vi: 'Chính thứ hai', en: 'Deuteragonist' },
  { id: 'Love Interest', vi: 'Người yêu', en: 'Love interest' },
  { id: 'Antagonist', vi: 'Phản diện', en: 'Antagonist' },
  { id: 'Rival', vi: 'Đối thủ', en: 'Rival' },
  { id: 'Supporting', vi: 'Nhân vật phụ', en: 'Supporting' },
];

const toRole = (value: string): Character['role'] =>
  ROLES.find((r) => r.id.toLowerCase() === value.trim().toLowerCase())?.id || 'Supporting';

export const ChapterSetupModal: React.FC<ChapterSetupModalProps> = ({
  isOpen,
  onClose,
  book,
  chapter,
  autoScan,
  onUpdate,
  lang,
  themeMode,
}) => {
  const vi = lang === 'vi';
  const tr = (viText: string, enText: string) => (vi ? viText : enText);
  const isLight = themeMode === 'light';
  const roleLabel = (role: string) => {
    const found = ROLES.find((r) => r.id === toRole(role));
    return found ? (vi ? found.vi : found.en) : role;
  };

  const characters = chapter.chapterAdjust?.newCharacters || [];
  const hasText = !!chapter.content?.trim();

  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [scanState, setScanState] = React.useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [scanError, setScanError] = React.useState<string | null>(null);
  const [candidates, setCandidates] = React.useState<Candidate[]>([]);
  const [picked, setPicked] = React.useState<Set<number>>(new Set());

  useBackHandler(isOpen, onClose);

  const runScan = async () => {
    if (!hasText || scanState === 'loading') return;
    setScanState('loading');
    setScanError(null);
    setCandidates([]);
    try {
      const known = charactersForChapter(book, chapter.id).map((c) => c.name);
      const res = await apiFetch('/api/extract-characters', {
        method: 'POST',
        body: JSON.stringify({
          model: readingModelFor(),
          storyTitle: book.title,
          chapterTitle: chapter.title,
          chapterText: chapter.content.slice(0, 150_000),
          knownCharacters: known,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || tr('Quét chương thất bại', 'Scan failed'));

      const knownLower = new Set(known.map((n) => n.trim().toLowerCase()));
      const found: Candidate[] = (data.characters || []).filter(
        (c: Candidate) => !knownLower.has(c.name.trim().toLowerCase())
      );
      setCandidates(found);
      setPicked(new Set(found.map((_, index) => index)));
      setScanState('done');
    } catch (err: any) {
      setScanError(err?.message || String(err));
      setScanState('error');
    }
  };

  // Reset per chapter / per opening, and scan at once when the author asked for it.
  React.useEffect(() => {
    if (!isOpen) return;
    setExpandedId(null);
    setScanState('idle');
    setScanError(null);
    setCandidates([]);
    setPicked(new Set());
    if (autoScan && hasText) runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, chapter.id]);

  if (!isOpen) return null;

  const saveCharacters = (next: Character[]) => onUpdate(chapter.id, { newCharacters: next });
  const updateCharacter = (id: string, patch: Partial<Character>) =>
    saveCharacters(characters.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const addPicked = () => {
    const stamp = Date.now();
    const added: Character[] = candidates
      .filter((_, index) => picked.has(index))
      .map((c, index) => ({
        id: `char-${stamp}-${index}`,
        name: c.name,
        role: toRole(c.role),
        gender: c.gender || undefined,
        age: c.age || undefined,
        appearance: c.appearance || undefined,
        traits: c.traits || '',
        motivation: '',
        flawOrSecret: '',
        voiceTone: '',
        customNotes: [c.storyRole, ...c.notes].filter(Boolean),
      }));
    if (added.length === 0) return;
    saveCharacters([...characters, ...added]);
    setCandidates((prev) => prev.filter((_, index) => !picked.has(index)));
    setPicked(new Set());
    setExpandedId(added[0].id);
  };

  const addBlank = () => {
    const blank: Character = {
      id: `char-${Date.now()}`,
      name: tr('Nhân vật mới', 'New character'),
      role: 'Supporting',
      traits: '',
      motivation: '',
      flawOrSecret: '',
      voiceTone: '',
    };
    saveCharacters([...characters, blank]);
    setExpandedId(blank.id);
  };

  const cardClass = `p-3.5 rounded-2xl border space-y-3 ${
    isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
  }`;
  const inputClass = `w-full py-2 px-2.5 rounded-lg border text-xs outline-none transition-colors ${
    isLight
      ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
      : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
  }`;
  const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400';
  const fieldLabel = 'block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-end @min-[640px]:items-center justify-center overlay-safe bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div
        className={`relative w-full @min-[640px]:max-w-2xl rounded-t-3xl @min-[640px]:rounded-2xl shadow-2xl border overflow-hidden flex flex-col sheet-safe ${
          isLight ? 'bg-white text-neutral-900 border-neutral-300' : 'bg-neutral-900 text-neutral-100 border-neutral-800'
        }`}
      >
        <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold">{tr('Thiết lập chương', 'Chapter setup')}</h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">{chapter.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 @min-[640px]:p-5 space-y-4 text-xs">
          {/* 1. AI thêm thông tin */}
          <div className={cardClass}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ScanSearch className="w-4 h-4 text-amber-500 shrink-0" />
                <span className={labelClass}>{tr('AI thêm thông tin', 'AI adds information')}</span>
              </div>
              <button
                type="button"
                onClick={runScan}
                disabled={!hasText || scanState === 'loading'}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer min-h-[38px] disabled:opacity-50 shrink-0"
              >
                <Sparkles className={`w-3.5 h-3.5 ${scanState === 'loading' ? 'animate-spin' : ''}`} />
                <span>
                  {scanState === 'loading'
                    ? tr('Đang quét chương…', 'Scanning…')
                    : scanState === 'idle'
                    ? tr('Quét chương', 'Scan chapter')
                    : tr('Quét lại', 'Scan again')}
                </span>
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
              {hasText
                ? tr(
                    'AI đọc chương này và chọn ra các nhân vật mới được xây dựng trong chương nhưng chưa có trong thiết lập, kèm đặc điểm và vai trò. Bạn quyết định thêm ai.',
                    'The AI reads this chapter and picks out new characters it builds that are not in the setup yet, with their traits and role. You decide who gets added.'
                  )
                : tr('Chương này chưa có nội dung để quét.', 'This chapter has no text to scan yet.')}
            </p>

            {scanState === 'error' && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed">{scanError}</span>
              </div>
            )}

            {scanState === 'done' && candidates.length === 0 && (
              <p className="text-[11px] font-semibold text-emerald-500">
                {tr('Không còn nhân vật mới nào chưa được thiết lập.', 'No new characters left to set up.')}
              </p>
            )}

            {candidates.length > 0 && (
              <div className="space-y-2">
                {candidates.map((c, index) => {
                  const selected = picked.has(index);
                  const meta = [c.gender, c.age].filter(Boolean).join(' · ');
                  return (
                    <button
                      key={`${c.name}-${index}`}
                      type="button"
                      onClick={() =>
                        setPicked((prev) => {
                          const next = new Set(prev);
                          if (next.has(index)) next.delete(index);
                          else next.add(index);
                          return next;
                        })
                      }
                      className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                        selected
                          ? 'border-amber-500 bg-amber-500/10'
                          : isLight
                          ? 'bg-white border-neutral-200 hover:bg-neutral-100'
                          : 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                          selected ? 'bg-amber-500 border-amber-500 text-neutral-950' : 'border-neutral-400'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold">{c.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-amber-500/50 text-amber-500">
                            {roleLabel(c.role)}
                          </span>
                          {meta && <span className="text-[10px] text-neutral-500">{meta}</span>}
                        </span>
                        {c.storyRole && <span className="block text-[11px] leading-normal">{c.storyRole}</span>}
                        {c.traits && (
                          <span className="block text-[11px] leading-normal text-neutral-500 dark:text-neutral-400">
                            <b>{tr('Tính cách: ', 'Traits: ')}</b>
                            {c.traits}
                          </span>
                        )}
                        {c.appearance && (
                          <span className="block text-[11px] leading-normal text-neutral-500 dark:text-neutral-400">
                            <b>{tr('Ngoại hình: ', 'Appearance: ')}</b>
                            {c.appearance}
                          </span>
                        )}
                        {c.notes.map((note, i) => (
                          <span key={i} className="block text-[11px] leading-normal text-neutral-500 dark:text-neutral-400">
                            • {note}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={addPicked}
                  disabled={picked.size === 0}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer min-h-[42px] disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  {tr(`Thêm ${picked.size} nhân vật đã chọn vào chương`, `Add ${picked.size} selected to the chapter`)}
                </button>
              </div>
            )}
          </div>

          {/* 2. Characters that belong to this chapter */}
          <div className={cardClass}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-500" />
                <span className={labelClass}>
                  {tr('Nhân vật của chương', 'Chapter characters')} ({characters.length})
                </span>
              </div>
              <button
                type="button"
                onClick={addBlank}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer min-h-[32px] px-2 py-1 rounded-lg hover:bg-amber-500/10"
              >
                <Plus className="w-3.5 h-3.5" />
                {tr('Thêm nhân vật', 'Add character')}
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
              {tr(
                'Nhân vật ở đây được AI biết tới từ chương này trở đi và chọn được trong Tạo cảnh. Mọi chỉnh sửa được lưu ngay.',
                'Characters here are known to the AI from this chapter onward and can be picked in Scene Gen. Edits are saved as you type.'
              )}
            </p>

            {characters.map((c) => {
              const open = expandedId === c.id;
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border ${isLight ? 'bg-white border-neutral-200' : 'bg-neutral-900 border-neutral-800'}`}
                >
                  <div className="flex items-center gap-2 p-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedId(open ? null : c.id)}
                      className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer min-h-[36px]"
                    >
                      <ChevronDown className={`w-3.5 h-3.5 shrink-0 text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                      <span className="text-xs font-bold truncate">{c.name}</span>
                      <span className="text-[10px] text-neutral-500 shrink-0">{roleLabel(c.role)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => saveCharacters(characters.filter((x) => x.id !== c.id))}
                      className="p-2 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title={tr('Xóa khỏi chương', 'Remove from chapter')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {open && (
                    <div className="px-3 pb-3 space-y-2.5 border-t border-neutral-200 dark:border-neutral-800 pt-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <label>
                          <span className={fieldLabel}>{tr('Tên', 'Name')}</span>
                          <input className={inputClass} value={c.name} onChange={(e) => updateCharacter(c.id, { name: e.target.value })} />
                        </label>
                        <label>
                          <span className={fieldLabel}>{tr('Vai trò', 'Role')}</span>
                          <select
                            className={inputClass}
                            value={toRole(c.role)}
                            onChange={(e) => updateCharacter(c.id, { role: e.target.value as Character['role'] })}
                          >
                            {ROLES.map((r) => (
                              <option key={r.id} value={r.id}>
                                {vi ? r.vi : r.en}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span className={fieldLabel}>{tr('Giới tính', 'Gender')}</span>
                          <input className={inputClass} value={c.gender || ''} onChange={(e) => updateCharacter(c.id, { gender: e.target.value })} />
                        </label>
                        <label>
                          <span className={fieldLabel}>{tr('Tuổi', 'Age')}</span>
                          <input className={inputClass} value={c.age || ''} onChange={(e) => updateCharacter(c.id, { age: e.target.value })} />
                        </label>
                      </div>
                      <label className="block">
                        <span className={fieldLabel}>{tr('Ngoại hình', 'Appearance')}</span>
                        <textarea
                          className={`${inputClass} resize-y`}
                          rows={2}
                          value={c.appearance || ''}
                          onChange={(e) => updateCharacter(c.id, { appearance: e.target.value })}
                        />
                      </label>
                      <label className="block">
                        <span className={fieldLabel}>{tr('Tính cách', 'Traits')}</span>
                        <textarea
                          className={`${inputClass} resize-y`}
                          rows={2}
                          value={c.traits || ''}
                          onChange={(e) => updateCharacter(c.id, { traits: e.target.value })}
                        />
                      </label>
                      <label className="block">
                        <span className={fieldLabel}>{tr('Vai trò trong truyện & thông tin khác (mỗi dòng một ý)', 'Story role & other facts (one per line)')}</span>
                        <textarea
                          className={`${inputClass} resize-y`}
                          rows={3}
                          value={(c.customNotes || []).join('\n')}
                          onChange={(e) => updateCharacter(c.id, { customNotes: e.target.value.split('\n') })}
                        />
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 3. Summary and notes the AI reads for this chapter */}
          <div className={cardClass}>
            <span className={labelClass}>{tr('Tóm tắt & ghi chú chương', 'Chapter summary & notes')}</span>
            <label className="block">
              <span className={fieldLabel}>{tr('Tóm tắt chương (AI dùng để nhớ diễn biến)', 'Summary (helps the AI remember what happens)')}</span>
              <textarea
                className={`${inputClass} resize-y`}
                rows={3}
                value={chapter.summary || ''}
                onChange={(e) => onUpdate(chapter.id, { summary: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={fieldLabel}>{tr('Ghi chú cho chương', 'Notes for this chapter')}</span>
              <textarea
                className={`${inputClass} resize-y`}
                rows={3}
                value={chapter.notes || ''}
                onChange={(e) => onUpdate(chapter.id, { notes: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div
          className={`p-4 border-t flex items-center justify-end shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer min-h-[40px]"
          >
            {tr('Xong', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
};
