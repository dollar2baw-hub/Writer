import React from 'react';
import {
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  BookOpen,
  Download,
} from 'lucide-react';
import { Chapter, EditorFont, AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';

interface ReadingViewProps {
  chapter: Chapter;
  onSwitchToWriteMode: () => void;
  onPreviousChapter?: () => void;
  onNextChapter?: () => void;
  hasPreviousChapter?: boolean;
  hasNextChapter?: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenDownloadModal?: () => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const ReadingView: React.FC<ReadingViewProps> = ({
  chapter,
  onSwitchToWriteMode,
  onPreviousChapter,
  onNextChapter,
  hasPreviousChapter,
  hasNextChapter,
  isFullscreen,
  onToggleFullscreen,
  onOpenDownloadModal,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  // Read typography preferences from localStorage
  const [font, setFont] = React.useState<EditorFont>(() => {
    try {
      const saved = localStorage.getItem('inkbound_editor_font');
      if (saved === 'serif' || saved === 'sans' || saved === 'mono') return saved;
    } catch (e) {}
    return 'serif';
  });

  const [fontSize, setFontSize] = React.useState<number>(() => {
    try {
      const saved = localStorage.getItem('inkbound_editor_fontsize');
      if (saved) {
        const num = Number(saved);
        if (num >= 14 && num <= 32) return num;
      }
    } catch (e) {}
    return 18;
  });

  const wordCount = React.useMemo(() => {
    if (!chapter.content) return 0;
    return chapter.content.trim().split(/\s+/).filter(Boolean).length;
  }, [chapter.content]);

  const charCount = chapter.content ? chapter.content.length : 0;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));

  const getFontFamilyClass = () => {
    switch (font) {
      case 'serif':
        return 'font-serif';
      case 'sans':
        return 'font-sans';
      case 'mono':
        return 'font-mono';
      default:
        return 'font-serif';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden select-text">
      {/* Top Reading Sub-bar */}
      {!isFullscreen && (
        <div
          className={`tt-rb border-b select-none transition-colors z-20 shrink-0 px-2.5 @min-[640px]:px-4 py-2 flex items-center justify-between gap-2 ${
            isLight
              ? 'bg-neutral-50/95 border-neutral-200 text-neutral-800'
              : 'bg-neutral-900/95 border-neutral-800 text-neutral-200'
          }`}
        >
          {/* Stats info */}
          <div className="flex-1 min-w-0 truncate space-x-1.5 text-xs font-mono text-neutral-500">
            <span className="font-bold text-amber-600 dark:text-amber-400">
              {wordCount.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'}
            </span>
            <span>•</span>
            <span>{charCount.toLocaleString()} {lang === 'vi' ? 'kí tự' : 'chars'}</span>
            <span className="hidden @min-[440px]:inline">•</span>
            <span className="hidden @min-[440px]:inline">~{readTimeMinutes} {lang === 'vi' ? 'phút đọc' : 'min'}</span>
          </div>

          <div className="flex items-center gap-1.5 @min-[640px]:gap-2 shrink-0 whitespace-nowrap">
            {/* Download button */}
            {onOpenDownloadModal && (
              <button
                type="button"
                onClick={onOpenDownloadModal}
                className={`tt-rb-key flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs transition-colors cursor-pointer min-h-[36px] ${
                  isLight
                    ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-800'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
                }`}
                title={lang === 'vi' ? 'Tải truyện về máy (TXT / DOCX)' : 'Download Manuscript (TXT / DOCX)'}
              >
                <Download className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden @min-[440px]:inline">{lang === 'vi' ? 'Tải xuống' : 'Download'}</span>
              </button>
            )}

            {/* Switch to write mode */}
            <button
              type="button"
              onClick={onSwitchToWriteMode}
              className="tt-rb-key is-on flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors cursor-pointer min-h-[36px]"
              title={lang === 'vi' ? 'Chuyển sang chế độ viết' : 'Switch to Write Mode'}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Chỉnh sửa' : 'Edit'}</span>
            </button>

            {/* Fullscreen button */}
            <button
              type="button"
              onClick={onToggleFullscreen}
              className={`tt-rb-key p-2 rounded-xl border transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isLight
                  ? 'bg-white hover:bg-neutral-100 border-neutral-300 text-neutral-700'
                  : 'bg-neutral-950 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
              }`}
              title={lang === 'vi' ? 'Toàn màn hình' : 'Fullscreen'}
            >
              <Maximize2 className="w-3.5 h-3.5 text-amber-500" />
            </button>
          </div>
        </div>
      )}

      {/* Floating minimize button in fullscreen */}
      {isFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          className={`fixed float-safe-tr z-50 p-2.5 rounded-full border shadow-2xl backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
            isLight
              ? 'bg-white/90 border-neutral-300 text-neutral-800 hover:bg-white'
              : 'bg-neutral-900/90 border-neutral-700 text-neutral-100 hover:bg-neutral-800'
          }`}
          title={lang === 'vi' ? 'Thoát toàn màn hình' : 'Exit fullscreen'}
        >
          <Minimize2 className="w-4 h-4 text-amber-500" />
          <span className="hidden @min-[640px]:inline">{lang === 'vi' ? 'Thoát toàn màn hình' : 'Exit'}</span>
        </button>
      )}

      {/* Reading Canvas */}
      <div className="flex-1 overflow-y-auto px-4 @min-[640px]:px-8 py-6 flex justify-center custom-scrollbar">
        <div className="w-full max-w-2xl flex flex-col h-full">
          {/* Chapter Title */}
          <h1 className="text-2xl @min-[640px]:text-3xl font-serif font-bold mb-4 pb-3 border-b border-neutral-200 dark:border-neutral-800/80">
            {chapter.title}
          </h1>

          {/* Chapter Content (Read-only, clean paragraph layout) */}
          {chapter.content && chapter.content.trim() ? (
            <div
              className={`leading-relaxed space-y-4 ${getFontFamilyClass()}`}
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: 1.9,
              }}
            >
              {chapter.content.split('\n\n').map((para, i) => {
                const trimmed = para.trim();
                if (!trimmed) return null;
                if (trimmed === '* * *' || trimmed === '***') {
                  return (
                    <div key={i} className="text-center my-6 text-neutral-400 font-serif tracking-widest">
                      * * *
                    </div>
                  );
                }
                return (
                  <p key={i} className="text-justify break-words">
                    {trimmed}
                  </p>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-neutral-400 italic">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
              <p>{lang === 'vi' ? 'Chương này chưa có nội dung. Chuyển sang Chế độ viết để bắt đầu.' : 'This chapter is empty. Switch to Write Mode to begin.'}</p>
            </div>
          )}

          {/* Chapter Navigation Footer */}
          <div className="mt-12 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3 pb-8">
            {hasPreviousChapter && onPreviousChapter ? (
              <button
                type="button"
                onClick={onPreviousChapter}
                className={`tt-rb-nav flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer min-h-[44px] ${
                  isLight
                    ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-800'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{lang === 'vi' ? 'Chương trước' : 'Previous Chapter'}</span>
              </button>
            ) : (
              <div />
            )}

            {hasNextChapter && onNextChapter && (
              <button
                type="button"
                onClick={onNextChapter}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-sm transition-all cursor-pointer min-h-[44px]"
              >
                <span>{lang === 'vi' ? 'Chương tiếp theo' : 'Next Chapter'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
