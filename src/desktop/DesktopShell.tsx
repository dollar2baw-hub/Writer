import React from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Clapperboard,
  Download,
  Eye,
  MessagesSquare,
  Moon,
  Network,
  PanelLeft,
  PanelRight,
  PenLine,
  Pencil,
  Plus,
  ScanSearch,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { AppLanguage, AppThemeMode, BookProject, Chapter, MaturityRating } from '../types/story';
import { desktopBridge } from './env';
import { APP_NAME, APP_VERSION } from '../appInfo';
import { ChatPanel } from './chat/ChatPanel';
import type { StoryUpdate } from './chat/storyUpdate';
import './desktop.css';
import '../theme/tuTien.css';

const PANELS_STORAGE_KEY = 'inkbound_desktop_panels_v1';
const RATINGS: MaturityRating[] = ['PG', '13+', '18+', '21+'];

const countWords = (text?: string) => (text ? text.trim().split(/\s+/).filter(Boolean).length : 0);

interface PanelState {
  left: boolean;
  right: boolean;
  /** AI chat box; takes the right column's place while open. */
  chat?: boolean;
}

function loadPanels(): PanelState {
  try {
    const saved = JSON.parse(localStorage.getItem(PANELS_STORAGE_KEY) || 'null');
    if (saved && typeof saved.left === 'boolean' && typeof saved.right === 'boolean') return saved;
  } catch {
    /* ignore */
  }
  return { left: true, right: true };
}

interface DesktopShellProps {
  lang: AppLanguage;
  themeMode: AppThemeMode;
  books: BookProject[];
  currentBook?: BookProject;
  activeChapter: Chapter;
  activeMode: 'write' | 'read';
  /** Focus mode: only the page is shown. */
  isFullscreen: boolean;
  isGeneratingAi: boolean;
  /** A dialog is open, so global shortcuts must stay out of its way. */
  isModalOpen: boolean;
  onChangeMode: (mode: 'write' | 'read') => void;
  onToggleTheme: () => void;
  onToggleFullscreen: () => void;
  onSelectBook: (bookId: string) => void;
  onCreateStory: () => void;
  onEditStory: (book: BookProject) => void;
  onSelectChapter: (chapterId: string) => void;
  onCreateChapter: () => void;
  onRenameChapter: (chapterId: string, title: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onChangeRating: (rating: MaturityRating) => void;
  onAiContinue: (prompt?: string) => void;
  onOpenSceneGen: () => void;
  onOpenRelationships: () => void;
  /** Chapter setup; `autoScan` starts "AI adds information" right away. */
  onOpenChapterSetup: (autoScan: boolean) => void;
  onOpenDownload: () => void;
  onOpenSettings: () => void;
  /** Chat box "Add to story notes": appends text to the story's Notes. */
  onAddStoryNote: (text: string) => void;
  /** Chat box "Apply": writes a setup change the model proposed into the current story. */
  onApplyStoryUpdate: (update: StoryUpdate) => void;
  /** The page itself (editor or reader). */
  children: React.ReactNode;
}

export const DesktopShell: React.FC<DesktopShellProps> = ({
  lang,
  themeMode,
  books,
  currentBook,
  activeChapter,
  activeMode,
  isFullscreen,
  isGeneratingAi,
  isModalOpen,
  onChangeMode,
  onToggleTheme,
  onToggleFullscreen,
  onSelectBook,
  onCreateStory,
  onEditStory,
  onSelectChapter,
  onCreateChapter,
  onRenameChapter,
  onDeleteChapter,
  onChangeRating,
  onAiContinue,
  onOpenSceneGen,
  onOpenRelationships,
  onOpenChapterSetup,
  onOpenDownload,
  onOpenSettings,
  onAddStoryNote,
  onApplyStoryUpdate,
  children,
}) => {
  const vi = lang === 'vi';
  const tr = (viText: string, enText: string) => (vi ? viText : enText);
  const isLight = themeMode === 'light';

  const [panels, setPanels] = React.useState<PanelState>(loadPanels);
  const togglePanel = (side: keyof PanelState) =>
    setPanels((prev) => {
      const next = { ...prev, [side]: !prev[side] };
      // The chat box and the assistant column share the right side: opening one shows it.
      if (side === 'right' && next.right) next.chat = false;
      try {
        localStorage.setItem(PANELS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });

  const [aiPrompt, setAiPrompt] = React.useState('');
  const [renamingId, setRenamingId] = React.useState<string | null>(null);
  const [renameValue, setRenameValue] = React.useState('');
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const chapters = currentBook?.chapters || [];
  const canUseAi = !!currentBook && activeMode === 'write' && !isGeneratingAi;

  const commitRename = () => {
    if (renamingId) {
      const title = renameValue.trim();
      if (title) onRenameChapter(renamingId, title);
    }
    setRenamingId(null);
  };

  const runAiContinue = () => {
    if (!canUseAi) return;
    onAiContinue(aiPrompt.trim() || undefined);
  };

  // Numbers for the "this chapter" card.
  const chapterWords = React.useMemo(() => countWords(activeChapter.content), [activeChapter.content]);
  const chapterChars = activeChapter.content ? activeChapter.content.length : 0;
  const bookWords = React.useMemo(
    () => chapters.reduce((sum, ch) => sum + countWords(ch.content), 0),
    [chapters]
  );
  const targetWords = activeChapter.targetWords || 0;
  const progress = targetWords > 0 ? Math.min(100, Math.round((chapterWords / targetWords) * 100)) : 0;

  // Keep the native window buttons matched to the toolbar (theme and interface size).
  const toolbarRef = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const bridge = desktopBridge;
    if (!bridge) return;
    const sync = () => {
      const height = toolbarRef.current?.getBoundingClientRect().height;
      bridge.setTitleBar({
        color: isLight ? '#ebe5d7' : '#0f1319',
        symbolColor: isLight ? '#1d232c' : '#e6e1d5',
        height: height && height > 0 ? height : undefined,
      });
    };
    sync();
    window.addEventListener('resize', sync);
    const observer = toolbarRef.current ? new ResizeObserver(sync) : null;
    if (toolbarRef.current) observer?.observe(toolbarRef.current);
    return () => {
      window.removeEventListener('resize', sync);
      observer?.disconnect();
    };
  }, [isLight, isFullscreen]);

  // Focus mode also takes the whole screen.
  React.useEffect(() => {
    desktopBridge?.setFullscreen(isFullscreen);
  }, [isFullscreen]);

  // Global shortcuts. Kept in a ref so the listener always sees the latest props.
  const shortcutRef = React.useRef<(e: KeyboardEvent) => void>(() => {});
  shortcutRef.current = (e: KeyboardEvent) => {
    if (e.key === 'F11') {
      e.preventDefault();
      if (currentBook) onToggleFullscreen();
      return;
    }
    if (e.key === 'Escape' && isFullscreen && !isModalOpen) {
      e.preventDefault();
      onToggleFullscreen();
      return;
    }
    if (isModalOpen || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === 'b' && !e.shiftKey) {
      e.preventDefault();
      togglePanel('left');
    } else if (key === 'j' && !e.shiftKey) {
      e.preventDefault();
      togglePanel('right');
    } else if (key === 'e' && !e.shiftKey) {
      e.preventDefault();
      if (currentBook) onChangeMode(activeMode === 'write' ? 'read' : 'write');
    } else if (key === 'n') {
      e.preventDefault();
      if (e.shiftKey || !currentBook) onCreateStory();
      else onCreateChapter();
    } else if (key === ',') {
      e.preventDefault();
      onOpenSettings();
    } else if (key === 'enter') {
      e.preventDefault();
      runAiContinue();
    } else if (key === 'l' && !e.shiftKey) {
      e.preventDefault();
      togglePanel('chat');
    } else if (key === 'g' && e.shiftKey) {
      e.preventDefault();
      if (currentBook) onOpenSceneGen();
    }
  };
  React.useEffect(() => {
    const listener = (e: KeyboardEvent) => shortcutRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  if (isFullscreen) {
    return (
      <div className="dk-shell">
        <div className="dk-center">{children}</div>
      </div>
    );
  }

  return (
    <div className="dk-shell">
      <header ref={toolbarRef} className="dk-toolbar">
        <button
          type="button"
          className={`dk-icon-btn ${panels.left ? 'is-on' : ''}`}
          onClick={() => togglePanel('left')}
          title={tr('Ẩn/hiện thư viện (Ctrl+B)', 'Toggle library (Ctrl+B)')}
        >
          <PanelLeft />
        </button>
        <div className="dk-brand">
          <span className="dk-brand-mark">W</span>
          <span>{APP_NAME}</span>
          <span className="dk-brand-version">{APP_VERSION}</span>
        </div>

        <div className="dk-crumbs">
          {currentBook && (
            <>
              <span>{currentBook.title}</span>
              <ChevronRight size={13} />
              <span className="dk-crumb-current">{activeChapter.title}</span>
            </>
          )}
        </div>

        {currentBook && (
          <div className="dk-segment" role="tablist">
            <button
              type="button"
              className={activeMode === 'write' ? 'is-on' : ''}
              onClick={() => onChangeMode('write')}
              title={tr('Chế độ viết (Ctrl+E)', 'Write mode (Ctrl+E)')}
            >
              <PenLine />
              {tr('Viết', 'Write')}
            </button>
            <button
              type="button"
              className={activeMode === 'read' ? 'is-on' : ''}
              onClick={() => onChangeMode('read')}
              title={tr('Chế độ đọc (Ctrl+E)', 'Read mode (Ctrl+E)')}
            >
              <Eye />
              {tr('Đọc', 'Read')}
            </button>
          </div>
        )}

        {currentBook && (
          <button
            type="button"
            className="dk-icon-btn"
            onClick={onOpenRelationships}
            title={tr('Mối quan hệ nhân vật', 'Character relationships')}
          >
            <Network />
          </button>
        )}
        {currentBook && (
          <button
            type="button"
            className="dk-icon-btn"
            onClick={onOpenDownload}
            title={tr('Xuất truyện (TXT / DOCX)', 'Export story (TXT / DOCX)')}
          >
            <Download />
          </button>
        )}
        <button
          type="button"
          className="dk-icon-btn"
          onClick={onToggleTheme}
          title={isLight ? tr('Chuyển sang nền tối', 'Switch to dark') : tr('Chuyển sang nền sáng', 'Switch to light')}
        >
          {isLight ? <Moon /> : <Sun />}
        </button>
        <button
          type="button"
          className="dk-icon-btn"
          onClick={onOpenSettings}
          title={tr('Cài đặt (Ctrl+,)', 'Settings (Ctrl+,)')}
        >
          <Settings />
        </button>
        <button
          type="button"
          className={`dk-icon-btn ${panels.chat ? 'is-on' : ''}`}
          onClick={() => togglePanel('chat')}
          title={tr('Đàm đạo với AI (Ctrl+L)', 'AI chat (Ctrl+L)')}
        >
          <MessagesSquare />
        </button>
        <button
          type="button"
          className={`dk-icon-btn ${panels.right && !panels.chat ? 'is-on' : ''}`}
          onClick={() => togglePanel('right')}
          title={tr('Ẩn/hiện trợ lý (Ctrl+J)', 'Toggle assistant (Ctrl+J)')}
        >
          <PanelRight />
        </button>
      </header>

      <div className="dk-body">
        {/* LEFT: library + chapters */}
        {panels.left && (
          <aside className="dk-panel dk-panel-left">
            <div className="dk-library">
              <div className="dk-section-head">
                <span>
                  {tr('Thư viện', 'Library')} · {books.length}
                </span>
                <button
                  type="button"
                  className="dk-icon-btn is-small"
                  onClick={onCreateStory}
                  title={tr('Truyện mới (Ctrl+Shift+N)', 'New story (Ctrl+Shift+N)')}
                >
                  <Plus />
                </button>
              </div>
              {books.length === 0 ? (
                <p className="dk-empty">{tr('Chưa có truyện nào.', 'No stories yet.')}</p>
              ) : (
                <div className="dk-list">
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className={`dk-row is-book ${book.id === currentBook?.id ? 'is-on' : ''}`}
                      onClick={() => onSelectBook(book.id)}
                      onDoubleClick={() => onEditStory(book)}
                      title={tr('Bấm đúp để sửa thiết lập truyện', 'Double-click to edit story setup')}
                    >
                      <div className="dk-row-main">
                        <span className="dk-row-title">{book.title}</span>
                        <span className="dk-row-meta">
                          {book.chapters.length} {tr('chương', 'chapters')} · {book.maturityRating}
                        </span>
                      </div>
                      <div className="dk-row-actions">
                        <button
                          type="button"
                          className="dk-icon-btn is-small"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditStory(book);
                          }}
                          title={tr('Thiết lập truyện', 'Story setup')}
                        >
                          <SlidersHorizontal />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dk-chapters">
              <div className="dk-section-head">
                <span>
                  {tr('Chương', 'Chapters')}
                  {currentBook ? ` · ${chapters.length}` : ''}
                </span>
                {currentBook && (
                  <button
                    type="button"
                    className="dk-icon-btn is-small"
                    onClick={onCreateChapter}
                    title={tr('Chương mới (Ctrl+N)', 'New chapter (Ctrl+N)')}
                  >
                    <Plus />
                  </button>
                )}
              </div>
              {!currentBook ? (
                <p className="dk-empty">
                  {tr('Tạo một truyện để bắt đầu thêm chương.', 'Create a story to start adding chapters.')}
                </p>
              ) : (
                <div className="dk-list">
                  {chapters.map((chapter, index) => {
                    const isRenaming = renamingId === chapter.id;
                    const isConfirming = confirmDeleteId === chapter.id;
                    return (
                      <div
                        key={chapter.id}
                        className={`dk-row ${chapter.id === activeChapter.id ? 'is-on' : ''}`}
                        onClick={() => !isRenaming && onSelectChapter(chapter.id)}
                        onDoubleClick={() => {
                          setRenamingId(chapter.id);
                          setRenameValue(chapter.title);
                        }}
                        onMouseLeave={() => isConfirming && setConfirmDeleteId(null)}
                      >
                        <span className="dk-row-num">{index + 1}</span>
                        <div className="dk-row-main">
                          {isRenaming ? (
                            <input
                              autoFocus
                              className="dk-row-input"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={commitRename}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === 'Enter') commitRename();
                                if (e.key === 'Escape') setRenamingId(null);
                              }}
                            />
                          ) : (
                            <>
                              <span className="dk-row-title">{chapter.title}</span>
                              <span className="dk-row-meta">
                                {countWords(chapter.content).toLocaleString()} {tr('từ', 'words')}
                              </span>
                            </>
                          )}
                        </div>
                        {!isRenaming && (
                          <div className={`dk-row-actions ${isConfirming ? 'is-open' : ''}`}>
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  className="dk-icon-btn is-small is-danger"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDeleteId(null);
                                    onDeleteChapter(chapter.id);
                                  }}
                                  title={tr('Xác nhận xóa chương', 'Confirm delete')}
                                >
                                  <Check />
                                </button>
                                <button
                                  type="button"
                                  className="dk-icon-btn is-small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDeleteId(null);
                                  }}
                                  title={tr('Hủy', 'Cancel')}
                                >
                                  <X />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="dk-icon-btn is-small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenamingId(chapter.id);
                                    setRenameValue(chapter.title);
                                  }}
                                  title={tr('Đổi tên', 'Rename')}
                                >
                                  <Pencil />
                                </button>
                                {chapters.length > 1 && (
                                  <button
                                    type="button"
                                    className="dk-icon-btn is-small is-danger"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmDeleteId(chapter.id);
                                    }}
                                    title={tr('Xóa chương', 'Delete chapter')}
                                  >
                                    <Trash2 />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER: the page */}
        <div className="dk-center">
          {currentBook ? (
            children
          ) : (
            <div className="dk-welcome">
              <BookOpen size={34} color="var(--dk-accent)" strokeWidth={1.5} />
              <h2>{tr('Trang giấy đang chờ bạn', 'The page is waiting')}</h2>
              <p>
                {tr(
                  'Tạo truyện đầu tiên để bắt đầu. Thư viện và danh sách chương nằm bên trái, trợ lý AI nằm bên phải.',
                  'Create your first story to begin. Library and chapters live on the left, the AI assistant on the right.'
                )}
              </p>
              <button type="button" className="dk-btn is-primary" onClick={onCreateStory}>
                <Plus />
                {tr('Tạo truyện mới', 'Create a story')}
              </button>
            </div>
          )}
        </div>

        {/* RIGHT: AI chat box (desktop only), or the assistant column */}
        {panels.chat && (
          <ChatPanel
            lang={lang}
            book={currentBook}
            onClose={() => togglePanel('chat')}
            onAddStoryNote={onAddStoryNote}
            onApplyStoryUpdate={onApplyStoryUpdate}
          />
        )}
        {panels.right && !panels.chat && (
          <aside className="dk-panel dk-panel-right">
            <section className="dk-card">
              <div className="dk-card-title">{tr('Trợ lý AI', 'AI assistant')}</div>
              <textarea
                className="dk-textarea"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={!currentBook}
                placeholder={tr(
                  'Gợi ý hướng đi cho đoạn tiếp theo (không bắt buộc)…',
                  'Direction for the next passage (optional)…'
                )}
              />
              <button type="button" className="dk-btn is-primary" onClick={runAiContinue} disabled={!canUseAi}>
                <Sparkles className={isGeneratingAi ? 'animate-spin' : ''} />
                {isGeneratingAi ? tr('Đang viết…', 'Writing…') : tr('Viết tiếp', 'Continue writing')}
                <kbd>Ctrl ↵</kbd>
              </button>
              <button type="button" className="dk-btn" onClick={onOpenSceneGen} disabled={!currentBook}>
                <Clapperboard />
                {tr('Tạo cảnh…', 'Scene Gen…')}
                <kbd>Ctrl ⇧ G</kbd>
              </button>
              {currentBook && activeMode === 'read' && (
                <p className="dk-note">
                  {tr('Chuyển sang chế độ Viết để dùng "Viết tiếp".', 'Switch to Write mode to use "Continue writing".')}
                </p>
              )}
            </section>

            {currentBook && (
              <>
                <section className="dk-card">
                  <div className="dk-card-title">{tr('Chương này', 'This chapter')}</div>
                  <div className="dk-stats">
                    <div>
                      <span className="dk-stat-value">{chapterWords.toLocaleString()}</span>
                      <span className="dk-stat-label">{tr('từ', 'words')}</span>
                    </div>
                    <div>
                      <span className="dk-stat-value">{chapterChars.toLocaleString()}</span>
                      <span className="dk-stat-label">{tr('kí tự', 'characters')}</span>
                    </div>
                    <div>
                      <span className="dk-stat-value">{Math.max(1, Math.ceil(chapterWords / 220))}′</span>
                      <span className="dk-stat-label">{tr('phút đọc', 'min read')}</span>
                    </div>
                  </div>
                  {targetWords > 0 && (
                    <>
                      <div className="dk-progress">
                        <div style={{ width: `${progress}%` }} />
                      </div>
                      <p className="dk-note">
                        {progress}% {tr('mục tiêu', 'of target')} {targetWords.toLocaleString()} {tr('từ', 'words')} ·{' '}
                        {tr('cả truyện', 'whole story')} {bookWords.toLocaleString()} {tr('từ', 'words')}
                      </p>
                    </>
                  )}
                  <button type="button" className="dk-btn" onClick={() => onOpenChapterSetup(true)}>
                    <ScanSearch />
                    {tr('AI thêm thông tin…', 'AI adds information…')}
                  </button>
                  <button type="button" className="dk-btn" onClick={() => onOpenChapterSetup(false)}>
                    <SlidersHorizontal />
                    {tr('Thiết lập chương…', 'Chapter setup…')}
                    {(activeChapter.chapterAdjust?.newCharacters?.length || 0) > 0 && (
                      <kbd>{activeChapter.chapterAdjust!.newCharacters!.length}</kbd>
                    )}
                  </button>
                </section>

                <section className="dk-card">
                  <div className="dk-card-title">
                    <span>{tr('Truyện', 'Story')}</span>
                    <button
                      type="button"
                      className="dk-icon-btn is-small"
                      onClick={() => onEditStory(currentBook)}
                      title={tr('Thiết lập truyện', 'Story setup')}
                    >
                      <SlidersHorizontal />
                    </button>
                  </div>
                  <div className="dk-segment is-fill" title={tr('Độ tuổi độc giả', 'Age rating')}>
                    {RATINGS.map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        className={currentBook.maturityRating === rating ? 'is-on' : ''}
                        onClick={() => onChangeRating(rating)}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                  {currentBook.synopsis ? (
                    <p className="dk-synopsis">{currentBook.synopsis}</p>
                  ) : (
                    <p className="dk-note">{tr('Chưa có tóm tắt.', 'No synopsis yet.')}</p>
                  )}
                  {currentBook.characters?.length > 0 && (
                    <div className="dk-chips">
                      {currentBook.characters.map((character) => (
                        <span key={character.id} className="dk-chip" title={character.traits || undefined}>
                          {character.name}
                        </span>
                      ))}
                    </div>
                  )}
                  <button type="button" className="dk-btn" onClick={onOpenRelationships}>
                    <Network />
                    {tr('Mối quan hệ…', 'Relationships…')}
                    {(currentBook.relationshipMap?.links?.length || 0) > 0 && (
                      <kbd>{currentBook.relationshipMap!.links.length}</kbd>
                    )}
                  </button>
                  <button type="button" className="dk-btn" onClick={onOpenDownload}>
                    <Download />
                    {tr('Xuất TXT / DOCX…', 'Export TXT / DOCX…')}
                  </button>
                </section>
              </>
            )}

            <section className="dk-card" style={{ borderBottom: 'none' }}>
              <div className="dk-card-title">{tr('Phím tắt', 'Shortcuts')}</div>
              <div className="dk-keys">
                <span>{tr('Chương mới', 'New chapter')}</span>
                <kbd>Ctrl N</kbd>
                <span>{tr('Truyện mới', 'New story')}</span>
                <kbd>Ctrl Shift N</kbd>
                <span>{tr('Viết ↔ Đọc', 'Write ↔ Read')}</span>
                <kbd>Ctrl E</kbd>
                <span>{tr('Lưu', 'Save')}</span>
                <kbd>Ctrl S</kbd>
                <span>{tr('Ẩn/hiện cột trái · phải', 'Toggle left · right panel')}</span>
                <kbd>Ctrl B · J</kbd>
                <span>{tr('Đàm đạo với AI', 'AI chat')}</span>
                <kbd>Ctrl L</kbd>
                <span>{tr('Chế độ tập trung', 'Focus mode')}</span>
                <kbd>F11</kbd>
              </div>
            </section>
          </aside>
        )}
      </div>
    </div>
  );
};
