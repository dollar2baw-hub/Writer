import React from 'react';
import {
  Undo2,
  Redo2,
  Save,
  Maximize2,
  Minimize2,
  Check,
  Clapperboard,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Chapter, EditorFont, AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';

interface EditorViewProps {
  chapter: Chapter;
  onUpdateContent: (content: string) => void;
  onUpdateTitle?: (title: string) => void;
  onSave: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSceneGen?: () => void;
  onTriggerAiContinue?: (customPrompt?: string) => void;
  isGeneratingAi?: boolean;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const EditorView: React.FC<EditorViewProps> = ({
  chapter,
  onUpdateContent,
  onUpdateTitle,
  onSave,
  isFullscreen,
  onToggleFullscreen,
  onOpenSceneGen,
  onTriggerAiContinue,
  isGeneratingAi,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Typography & Font Size state (persisted in localStorage for convenience)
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

  // Save feedback state
  const [isSavedRecently, setIsSavedRecently] = React.useState(false);

  // Undo / Redo history stack
  const [history, setHistory] = React.useState<string[]>([chapter.content || '']);
  const [historyIndex, setHistoryIndex] = React.useState<number>(0);
  const isInternalHistoryChange = React.useRef(false);
  const typingTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Sync font preference
  const handleChangeFont = (f: EditorFont) => {
    setFont(f);
    try {
      localStorage.setItem('inkbound_editor_font', f);
    } catch (e) {}
  };

  // Sync font size preference
  const handleChangeFontSize = (delta: number) => {
    const nextSize = Math.min(32, Math.max(14, fontSize + delta));
    setFontSize(nextSize);
    try {
      localStorage.setItem('inkbound_editor_fontsize', String(nextSize));
    } catch (e) {}
  };

  // Keep history updated if chapter.content changes externally
  React.useEffect(() => {
    if (isInternalHistoryChange.current) {
      isInternalHistoryChange.current = false;
      return;
    }
    if (chapter.content !== history[historyIndex]) {
      setHistory((prev) => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(chapter.content || '');
        if (next.length > 60) next.shift();
        return next;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 59));
    }
  }, [chapter.content]);

  const pushToHistory = (newVal: string, immediate = false) => {
    isInternalHistoryChange.current = true;
    onUpdateContent(newVal);

    if (immediate) {
      setHistory((prev) => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(newVal);
        if (next.length > 60) next.shift();
        return next;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 59));
      return;
    }

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setHistory((prev) => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(newVal);
        if (next.length > 60) next.shift();
        return next;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 59));
    }, 500);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIdx = historyIndex - 1;
      const prevContent = history[newIdx];
      isInternalHistoryChange.current = true;
      setHistoryIndex(newIdx);
      onUpdateContent(prevContent);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIdx = historyIndex + 1;
      const nextContent = history[newIdx];
      isInternalHistoryChange.current = true;
      setHistoryIndex(newIdx);
      onUpdateContent(nextContent);
    }
  };

  const handleManualSave = () => {
    onSave();
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2000);
  };

  // Keyboard shortcuts (Ctrl+S, Ctrl+Z, Ctrl+Y)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleManualSave();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (e.shiftKey) {
        e.preventDefault();
        handleRedo();
      } else {
        e.preventDefault();
        handleUndo();
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
    }
  };

  // Words & Characters calculation
  const wordCount = React.useMemo(() => {
    if (!chapter.content) return 0;
    return chapter.content.trim().split(/\s+/).filter(Boolean).length;
  }, [chapter.content]);

  const charCount = chapter.content ? chapter.content.length : 0;

  // Font family class helper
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
      {/* 
        [THANH BIÊN TẬP]
        Khi bấm vào chế độ viết, một thanh ngang sẽ hiện ra ngay bên dưới.
        Từ sát bên phải lần lượt là:
        [full màn hình] / [lưu] / [hoàn tác/làm lại] / [fonts: Serif, Sans, Mono] / [+/ số/ - : kích cỡ hiển thị]
        Bên trái của thanh: hiển thị số chữ, kí tự của chương.
      */}
      {!isFullscreen && (
        <div
          className={`tt-tb border-b select-none transition-colors z-20 shrink-0 px-2 @min-[640px]:px-4 py-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 ${
            isLight
              ? 'bg-neutral-50/95 border-neutral-200 text-neutral-800'
              : 'bg-neutral-900/95 border-neutral-800 text-neutral-200'
          }`}
        >
          {/* Bên trái của thanh: hiển thị số chữ, kí tự của chương */}
          <div className="order-1 flex-1 min-w-0 truncate text-xs font-mono space-x-2">
            <span className="font-bold text-amber-600 dark:text-amber-400">
              {wordCount.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'}
            </span>
            <span className="text-neutral-400">•</span>
            <span className="text-neutral-500">
              {charCount.toLocaleString()} {lang === 'vi' ? 'kí tự' : 'chars'}
            </span>
          </div>

          {/* Sát bên phải lần lượt là các tính năng theo đúng thứ tự yêu cầu */}
          <div className="order-3 @min-[640px]:order-2 w-full @min-[640px]:w-auto flex items-center justify-between @min-[640px]:justify-end gap-1.5 @min-[640px]:gap-2 shrink-0">
            {/* Quick Scene Gen trigger button */}
            {onOpenSceneGen && (
              <button
                type="button"
                onClick={onOpenSceneGen}
                className="tt-tb-slip flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-rose-500/15 hover:from-amber-500/25 hover:to-rose-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer min-h-[36px] whitespace-nowrap shrink-0"
                title={lang === 'vi' ? 'Tạo cảnh với AI' : 'Generate Scene with AI'}
              >
                <Clapperboard className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden @min-[360px]:inline">{lang === 'vi' ? 'Tạo cảnh' : 'Scene Gen'}</span>
              </button>
            )}

            {/* [+/ số/ - : kích cỡ hiển thị của văn bản] */}
            <div
              className={`tt-tb-tray flex items-center rounded-xl p-0.5 border ${
                isLight ? 'bg-white border-neutral-300' : 'bg-neutral-950 border-neutral-800'
              }`}
            >
              <button
                type="button"
                onClick={() => handleChangeFontSize(2)}
                className="tt-tb-key px-2 py-1 text-xs font-bold text-neutral-600 dark:text-neutral-400 hover:text-amber-500 cursor-pointer min-h-[32px] min-w-[28px]"
                title={lang === 'vi' ? 'Tăng cỡ chữ (+)' : 'Increase font size (+)'}
              >
                +
              </button>
              <span className="tt-tb-counter px-1.5 text-xs font-mono font-bold text-amber-500 min-w-[24px] text-center">
                {fontSize}
              </span>
              <button
                type="button"
                onClick={() => handleChangeFontSize(-2)}
                className="tt-tb-key px-2 py-1 text-xs font-bold text-neutral-600 dark:text-neutral-400 hover:text-amber-500 cursor-pointer min-h-[32px] min-w-[28px]"
                title={lang === 'vi' ? 'Giảm cỡ chữ (-)' : 'Decrease font size (-)'}
              >
                -
              </button>
            </div>

            {/* [fonts: hiện trực tiếp 3 font chữ là Serif, Sans và Mono - để đổi font] */}
            <div
              className={`tt-tb-tray flex items-center rounded-xl p-0.5 border ${
                isLight ? 'bg-white border-neutral-300' : 'bg-neutral-950 border-neutral-800'
              }`}
            >
              <button
                type="button"
                onClick={() => handleChangeFont('serif')}
                className={`tt-tb-slip px-2 py-1 text-xs rounded-lg font-serif transition-colors cursor-pointer min-h-[32px] ${
                  font === 'serif'
                    ? 'is-on bg-amber-500 text-neutral-950 font-bold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                Serif
              </button>
              <button
                type="button"
                onClick={() => handleChangeFont('sans')}
                className={`tt-tb-slip px-2 py-1 text-xs rounded-lg font-sans transition-colors cursor-pointer min-h-[32px] ${
                  font === 'sans'
                    ? 'is-on bg-amber-500 text-neutral-950 font-bold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                Sans
              </button>
              <button
                type="button"
                onClick={() => handleChangeFont('mono')}
                className={`tt-tb-slip px-2 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer min-h-[32px] ${
                  font === 'mono'
                    ? 'is-on bg-amber-500 text-neutral-950 font-bold shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                Mono
              </button>
            </div>
          </div>

          <div className="order-2 @min-[640px]:order-3 flex items-center gap-1.5 @min-[640px]:gap-2 shrink-0">
            {/* [hoàn tác/ làm lại] */}
            <div
              className={`tt-tb-tray flex items-center rounded-xl p-0.5 border ${
                isLight ? 'bg-white border-neutral-300' : 'bg-neutral-950 border-neutral-800'
              }`}
            >
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="tt-tb-key p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-amber-500 disabled:opacity-30 disabled:hover:text-neutral-400 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                title={t.undoTooltip}
                aria-label="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className="tt-tb-key p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-amber-500 disabled:opacity-30 disabled:hover:text-neutral-400 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                title={t.redoTooltip}
                aria-label="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* [lưu] */}
            <button
              type="button"
              onClick={handleManualSave}
              className={`tt-tb-save flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[36px] active:scale-95 ${
                isSavedRecently
                  ? 'is-saved bg-emerald-500 text-neutral-950 font-bold shadow-xs'
                  : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-xs'
              }`}
              title={lang === 'vi' ? 'Lưu nội dung (Ctrl+S)' : 'Save chapter (Ctrl+S)'}
            >
              {isSavedRecently ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{lang === 'vi' ? 'Đã lưu' : 'Saved'}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Lưu' : 'Save'}</span>
                </>
              )}
            </button>

            {/* [full màn hình - nút dùng icon, khi bấm thì ui sẽ ẩn, chỉ còn lại nội dung toàn màn hình, để viết và đọc] */}
            <button
              type="button"
              onClick={onToggleFullscreen}
              className={`tt-tb-key tt-tb-key-solo p-2 rounded-xl border transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isLight
                  ? 'bg-white hover:bg-neutral-100 border-neutral-300 text-neutral-700'
                  : 'bg-neutral-950 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
              }`}
              title={lang === 'vi' ? 'Toàn màn hình' : 'Fullscreen'}
              aria-label="Fullscreen"
            >
              <Maximize2 className="w-3.5 h-3.5 text-amber-500" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Minimize Button when in Fullscreen mode */}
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

      {/* Main Writing Canvas (Toàn màn hình của app là giao diện viết) */}
      <div className="flex-1 overflow-y-auto px-4 @min-[640px]:px-8 py-5 flex justify-center custom-scrollbar">
        <div className="w-full max-w-3xl flex flex-col h-full">
          {/* Chapter Title Edit */}
          {onUpdateTitle && (
            <input
              type="text"
              value={chapter.title}
              onChange={(e) => onUpdateTitle(e.target.value)}
              placeholder={lang === 'vi' ? 'Nhập tiêu đề chương...' : 'Enter chapter title...'}
              className={`w-full bg-transparent text-xl @min-[640px]:text-2xl font-serif font-bold outline-none border-b pb-2 mb-4 transition-colors ${
                isLight
                  ? 'border-neutral-200 text-neutral-900 focus:border-amber-500'
                  : 'border-neutral-800 text-neutral-100 focus:border-amber-500'
              }`}
            />
          )}

          {/* Clean distraction-free Textarea */}
          <textarea
            ref={textareaRef}
            value={chapter.content || ''}
            onChange={(e) => pushToHistory(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={lang === 'vi' ? 'Bắt đầu viết nội dung chương...' : 'Start writing chapter content...'}
            className={`w-full flex-1 min-h-[calc(45dvh/var(--ui-zoom))] resize-none bg-transparent outline-none border-none leading-relaxed transition-all tracking-normal ${getFontFamilyClass()}`}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: 1.85,
            }}
          />

          {/* Quick AI Continue Button at bottom of manuscript */}
          {onTriggerAiContinue && (
            <div className="tt-ai-foot py-4 border-t border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between gap-3 mt-4">
              <button
                type="button"
                onClick={() => onTriggerAiContinue()}
                disabled={isGeneratingAi}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 active:scale-95 min-h-[42px]"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingAi ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAi ? (lang === 'vi' ? 'Đang viết tiếp...' : 'Writing...') : (lang === 'vi' ? 'Viết tiếp bằng AI' : 'Continue with AI')}</span>
              </button>

              <div className="text-xs font-mono text-neutral-400">
                {wordCount.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
