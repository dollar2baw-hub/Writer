import React from 'react';
import {
  Settings,
  PlusCircle,
  BookOpen,
  X,
  ChevronRight,
  Flame,
  ShieldAlert,
  Shield,
  Sparkles,
  Edit3,
  Clapperboard,
  Network,
  SlidersHorizontal,
  ScanSearch,
  FileText,
  Download
} from 'lucide-react';
import { APP_NAME, APP_VERSION } from '../appInfo';
import { BookProject, AppLanguage, AppThemeMode, MaturityRating } from '../types/story';
import { getTranslation } from '../i18n/translations';
import { useBackHandler } from '../native/backButton';

interface SidebarLeftProps {
  isOpen: boolean;
  onClose: () => void;
  books: BookProject[];
  currentBookId: string;
  onSelectBook: (bookId: string) => void;
  onOpenCreateStory: () => void;
  onOpenStorySetup: (book: BookProject) => void;
  onOpenSettings: () => void;
  onOpenSceneGen: () => void;
  onOpenRelationships: () => void;
  onOpenDownload: () => void;
  onOpenChapterSetup: (autoScan: boolean) => void;
  /** Chapter open in the editor, for the "this chapter" stats (same numbers as the desktop right panel). */
  activeChapterId?: string;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  isOpen,
  onClose,
  books,
  currentBookId,
  onSelectBook,
  onOpenCreateStory,
  onOpenStorySetup,
  onOpenSettings,
  onOpenSceneGen,
  onOpenRelationships,
  onOpenDownload,
  onOpenChapterSetup,
  activeChapterId,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';
  const currentBook = books.find((b) => b.id === currentBookId);
  useBackHandler(isOpen, onClose);

  const countWords = (text?: string) => (text ? text.trim().split(/\s+/).filter(Boolean).length : 0);
  const activeChapter =
    currentBook?.chapters?.find((ch) => ch.id === activeChapterId) || currentBook?.chapters?.[0];
  const chapterWords = countWords(activeChapter?.content);
  const chapterChars = activeChapter?.content?.length || 0;
  const bookWords = (currentBook?.chapters || []).reduce((sum, ch) => sum + countWords(ch.content), 0);
  const targetWords = activeChapter?.targetWords || 0;
  const progress = targetWords > 0 ? Math.min(100, Math.round((chapterWords / targetWords) * 100)) : 0;

  const getMaturityBadgeStyle = (rating: MaturityRating) => {
    switch (rating) {
      case '21+':
        return 'text-purple-400 border-purple-500/40 bg-purple-500/10';
      case '18+':
        return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
      case '13+':
        return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
      case 'PG':
      default:
        return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    }
  };

  // Click a story in the list:
  // If not currently open -> open it.
  // If already open -> open the story setup modal for editing.
  const handleStoryItemClick = (book: BookProject) => {
    if (book.id === currentBookId) {
      // Clicked on the already open story -> open initial setup interface
      onOpenStorySetup(book);
      onClose();
    } else {
      // Open that story
      onSelectBook(book.id);
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Main Slide Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-[calc(85vw/var(--ui-zoom))] max-w-xs @min-[640px]:max-w-sm transition-transform duration-300 ease-in-out flex flex-col shadow-2xl border-r pt-safe pb-safe pl-safe ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${
          isLight
            ? 'bg-neutral-50 text-neutral-900 border-neutral-300'
            : 'bg-neutral-950 text-neutral-100 border-neutral-800'
        }`}
      >
        {/* Header with Title & Close button */}
        <div
          className={`h-14 @min-[640px]:h-16 px-4 flex items-center justify-between border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-white' : 'border-neutral-800 bg-neutral-950'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white font-bold font-serif shadow-sm">
              W
            </div>
            <span className="font-serif font-bold text-sm tracking-wider">{APP_NAME}</span>
            <span className="text-[10px] font-semibold text-neutral-400">{APP_VERSION}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. NÚT CÀI ĐẶT NẰM TRÊN CÙNG */}
        <div className="p-3 border-b border-neutral-200 dark:border-neutral-800/80 shrink-0 space-y-2">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
              isLight
                ? 'bg-white hover:bg-neutral-100 border-neutral-300 text-neutral-800 shadow-xs'
                : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{lang === 'vi' ? 'Cài đặt' : 'Settings'}</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {/* 2. TẠO TRUYỆN MỚI - NẰM DƯỚI CÀI ĐẶT */}
          <button
            type="button"
            onClick={() => {
              onOpenCreateStory();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-3 px-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer min-h-[44px] active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Tạo truyện mới' : 'Create New Story'}</span>
          </button>
        </div>

        {/* 2b. CÔNG CỤ CỦA TRUYỆN ĐANG MỞ: mọi tính năng trong tầm một lần chạm */}
        {currentBook && (
          <div className="p-3 border-b border-neutral-200 dark:border-neutral-800/80 shrink-0 space-y-2">
            <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 truncate">
              {lang === 'vi' ? 'Truyện đang mở' : 'Current story'} · {currentBook.title}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Clapperboard, label: lang === 'vi' ? 'Tạo cảnh AI' : 'Scene Gen', action: onOpenSceneGen, badge: 0 },
                {
                  icon: Network,
                  label: lang === 'vi' ? 'Mối quan hệ' : 'Relationships',
                  action: onOpenRelationships,
                  badge: currentBook.relationshipMap?.links?.length || 0,
                },
                { icon: SlidersHorizontal, label: lang === 'vi' ? 'Thiết lập truyện' : 'Story setup', action: () => onOpenStorySetup(currentBook), badge: 0 },
                { icon: ScanSearch, label: lang === 'vi' ? 'AI thêm thông tin' : 'AI adds info', action: () => onOpenChapterSetup(true), badge: 0 },
                { icon: FileText, label: lang === 'vi' ? 'Thiết lập chương' : 'Chapter setup', action: () => onOpenChapterSetup(false), badge: 0 },
                { icon: Download, label: lang === 'vi' ? 'Xuất truyện' : 'Export', action: onOpenDownload, badge: 0 },
              ].map(({ icon: Icon, label, action, badge }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    action();
                    onClose();
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer min-h-[48px] active:scale-98 ${
                    isLight
                      ? 'bg-white hover:bg-neutral-100 border-neutral-300 text-neutral-800 shadow-xs'
                      : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="min-w-0 flex-1 leading-tight">{label}</span>
                  {!!badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500">{badge}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2c. THÔNG TIN: số liệu chương đang mở + tóm tắt, nhân vật của truyện (như cột phải bản máy tính) */}
        {currentBook && (
          <div className="tt-m-info p-3 border-b border-neutral-200 dark:border-neutral-800/80 shrink-0 space-y-2.5">
            {activeChapter && (
              <>
                <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 truncate">
                  {lang === 'vi' ? 'Chương này' : 'This chapter'} · {activeChapter.title}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    [chapterWords.toLocaleString(), lang === 'vi' ? 'từ' : 'words'],
                    [chapterChars.toLocaleString(), lang === 'vi' ? 'kí tự' : 'chars'],
                    [`${Math.max(1, Math.ceil(chapterWords / 220))}′`, lang === 'vi' ? 'phút đọc' : 'min read'],
                  ].map(([value, label]) => (
                    <div key={label} className="tt-m-stat py-1.5">
                      <div className="font-serif font-bold text-base text-amber-500 leading-tight">{value}</div>
                      <div className="text-[10px] text-neutral-500 dark:text-neutral-400">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="px-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  {targetWords > 0 && (
                    <>
                      <div className="tt-m-progress h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden mb-1.5">
                        <div className="h-full bg-amber-500" style={{ width: `${progress}%` }} />
                      </div>
                      {progress}% {lang === 'vi' ? 'mục tiêu' : 'of target'} {targetWords.toLocaleString()} ·{' '}
                    </>
                  )}
                  {lang === 'vi' ? 'Cả truyện' : 'Whole story'} {bookWords.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'}
                </div>
              </>
            )}
            {currentBook.synopsis && (
              <p className="px-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300 line-clamp-4 font-serif">
                {currentBook.synopsis}
              </p>
            )}
            {(currentBook.characters?.length || 0) > 0 && (
              <div className="px-1 flex flex-wrap gap-1.5">
                {currentBook.characters!.map((character) => (
                  <span
                    key={character.id}
                    title={character.traits || undefined}
                    className="tt-m-chip text-[11px] font-semibold px-2 py-0.5 rounded-md border border-amber-500/30 text-amber-500"
                  >
                    {character.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. TRUYỆN ĐÃ TẠO - NẰM DƯỚI NÚT TẠO TRUYỆN MỚI */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <div className="px-1 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {lang === 'vi' ? 'Truyện đã tạo' : 'Created Stories'} ({books.length})
            </span>
          </div>

          {books.length === 0 ? (
            <div className="text-center py-8 px-4 text-neutral-400">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
              <p className="text-xs">{t.noStories}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {books.map((b) => {
                const isOpenStory = b.id === currentBookId;

                return (
                  <div
                    key={b.id}
                    onClick={() => handleStoryItemClick(b)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                      isOpenStory
                        ? isLight
                          ? 'bg-amber-50/80 border-amber-500 shadow-sm ring-1 ring-amber-500/30'
                          : 'bg-neutral-900 border-amber-500/60 shadow-md ring-1 ring-amber-500/30'
                        : isLight
                        ? 'bg-white hover:bg-neutral-100/80 border-neutral-200'
                        : 'bg-neutral-950/70 hover:bg-neutral-900/60 border-neutral-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <BookOpen
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isOpenStory ? 'text-amber-500' : 'text-neutral-400'
                            }`}
                          />
                          <h4
                            className={`font-serif font-bold text-xs truncate ${
                              isOpenStory ? 'text-amber-500 dark:text-amber-300' : ''
                            }`}
                          >
                            {b.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-neutral-500 dark:text-neutral-400">
                          <span>{b.chapters.length} {lang === 'vi' ? 'chương' : 'chapters'}</span>
                          {b.synopsis && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[120px]">{b.synopsis}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Compact Age Rating Tag */}
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getMaturityBadgeStyle(
                            b.maturityRating
                          )}`}
                        >
                          {b.maturityRating}
                        </span>

                        {isOpenStory && (
                          <span
                            className="p-1 rounded-md text-amber-500 hover:bg-amber-500/20"
                            title={lang === 'vi' ? 'Bấm để chỉnh sửa thiết lập truyện' : 'Click to edit story setup'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>

                    {isOpenStory && (
                      <p className="text-[10px] text-amber-600 dark:text-amber-400/80 mt-1.5 flex items-center gap-1 font-medium italic">
                        <span>●</span>
                        <span>{lang === 'vi' ? 'Đang mở (Bấm lần nữa để sửa thiết lập)' : 'Active (Tap again to edit setup)'}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
