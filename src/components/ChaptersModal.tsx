import React from 'react';
import {
  X,
  BookOpen,
  Plus,
  FileText,
  Check,
  Trash2,
  Edit2
} from 'lucide-react';
import { Chapter, AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';
import { useBackHandler } from '../native/backButton';

interface ChaptersModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: Chapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onCreateNewChapter: () => void;
  onDeleteChapter?: (chapterId: string) => void;
  onRenameChapter?: (chapterId: string, newTitle: string) => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const ChaptersModal: React.FC<ChaptersModalProps> = ({
  isOpen,
  onClose,
  chapters,
  activeChapterId,
  onSelectChapter,
  onCreateNewChapter,
  onDeleteChapter,
  onRenameChapter,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingTitle, setEditingTitle] = React.useState('');

  useBackHandler(isOpen, onClose);

  if (!isOpen) return null;

  const handleStartRename = (ch: Chapter, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(ch.id);
    setEditingTitle(ch.title);
  };

  const handleSaveRename = (chId: string) => {
    if (editingTitle.trim() && onRenameChapter) {
      onRenameChapter(chId, editingTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end @min-[640px]:items-center justify-center overlay-safe bg-black/75 backdrop-blur-xs animate-in fade-in select-none">
      <div
        className={`relative w-full @min-[640px]:max-w-lg rounded-t-3xl @min-[640px]:rounded-2xl shadow-2xl border overflow-hidden flex flex-col sheet-safe transition-colors ${
          isLight
            ? 'bg-white text-neutral-900 border-neutral-300'
            : 'bg-neutral-900 text-neutral-100 border-neutral-800'
        }`}
      >
        {/* Mobile handle indicator */}
        <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {lang === 'vi' ? 'Toàn bộ số chương' : 'All Chapters'}
              </h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {chapters.length} {lang === 'vi' ? 'chương đã tạo' : 'chapters created'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chapter List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
          {chapters.length === 0 ? (
            <p className="text-center py-6 text-neutral-400 italic">
              {lang === 'vi' ? 'Chưa có chương nào.' : 'No chapters yet.'}
            </p>
          ) : (
            chapters.map((ch, idx) => {
              const isActive = ch.id === activeChapterId;
              const wordCount = ch.content ? ch.content.trim().split(/\s+/).filter(Boolean).length : 0;
              const charCount = ch.content ? ch.content.length : 0;
              const isEditingThis = editingId === ch.id;

              return (
                <div
                  key={ch.id}
                  onClick={() => {
                    if (!isEditingThis) {
                      onSelectChapter(ch.id);
                      onClose();
                    }
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    isActive
                      ? isLight
                        ? 'bg-amber-50 border-amber-500 shadow-xs ring-1 ring-amber-500/30'
                        : 'bg-neutral-900 border-amber-500/60 shadow-md ring-1 ring-amber-500/30'
                      : isLight
                      ? 'bg-neutral-50/80 hover:bg-neutral-100 border-neutral-200 text-neutral-800'
                      : 'bg-neutral-950/60 hover:bg-neutral-900/60 border-neutral-800 text-neutral-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                          isActive
                            ? 'bg-amber-500 text-neutral-950'
                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {idx + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        {isEditingThis ? (
                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(ch.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              autoFocus
                              className={`w-full py-1 px-2 rounded-lg border text-xs outline-none ${
                                isLight ? 'bg-white border-neutral-300' : 'bg-neutral-950 border-neutral-700'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveRename(ch.id)}
                              className="p-1.5 rounded-lg bg-amber-500 text-neutral-950"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </div>
                        ) : (
                          <h4
                            className={`font-semibold text-xs truncate ${
                              isActive ? 'text-amber-500 dark:text-amber-300 font-bold' : ''
                            }`}
                          >
                            {ch.title}
                          </h4>
                        )}

                        {/* Bên dưới mỗi chương là số chữ / kí tự trong các chương */}
                        <div className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono mt-0.5">
                          {wordCount.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'} • {charCount.toLocaleString()} {lang === 'vi' ? 'kí tự' : 'chars'}
                        </div>
                      </div>
                    </div>

                    {/* Actions: Edit name, delete if more than 1 chapter */}
                    {!isEditingThis && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onRenameChapter && (
                          <button
                            type="button"
                            onClick={(e) => handleStartRename(ch, e)}
                            className="p-1.5 text-neutral-400 hover:text-amber-500 rounded-lg transition-colors cursor-pointer"
                            title={t.edit}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDeleteChapter && chapters.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChapter(ch.id);
                            }}
                            className="p-1.5 text-neutral-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                            title={t.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer: Nút tạo chương mới */}
        <div
          className={`p-4 border-t flex items-center justify-between gap-3 shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[44px] ${
              isLight
                ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300'
            }`}
          >
            {t.close}
          </button>

          {/* [TẠO CHƯƠNG MỚI - TÍNH NĂNG GIÚP NGƯỜI DÙNG TẠO CHƯƠNG TIẾP THEO ĐỂ TIẾP TỤC CÂU CHUYỆN] */}
          <button
            type="button"
            onClick={() => {
              onCreateNewChapter();
              onClose();
            }}
            className="flex-1 @min-[640px]:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer min-h-[44px] active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{lang === 'vi' ? 'Tạo chương mới' : 'Create Next Chapter'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
