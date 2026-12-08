import React from 'react';
import {
  BookOpen,
  Plus,
  CheckCircle,
  X,
  Clapperboard,
  Edit3,
  Eye,
  Sliders,
  Sparkles
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookProject,
  Chapter,
  MaturityRating,
  AppLanguage,
  AppThemeMode
} from './types/story';
import { Topbar } from './components/Topbar';
import { SidebarLeft } from './components/SidebarLeft';
import { EditorView } from './components/EditorView';
import { ReadingView } from './components/ReadingView';
import { ChaptersModal } from './components/ChaptersModal';
import { StorySetupModal } from './components/StorySetupModal';
import { SettingsModal } from './components/SettingsModal';
import { SceneGenModal } from './components/SceneGenModal';
import { DownloadModal } from './components/DownloadModal';
import { getTranslation } from './i18n/translations';
import { apiFetch } from './utils/apiKey';
import { initBackButton, useBackHandler } from './native/backButton';
import { syncSystemBars } from './native/systemBars';
import { applyUiScale, loadUiScale, saveUiScale } from './utils/uiScale';
import { isDesktop } from './desktop/env';
import { DesktopShell } from './desktop/DesktopShell';
import { applyStoryUpdate, type StoryUpdate } from './desktop/chat/storyUpdate';
import { RelationshipMapModal } from './components/RelationshipMapModal';
import { buildRelationshipsContext } from './utils/relationships';
import type { ChapterMemory, Character, RelationshipMap } from './types/story';
import { charactersForChapter, collectStoryMemory } from './utils/storyMemory';
import { ChapterSetupModal } from './components/ChapterSetupModal';

const STORAGE_KEY = 'inkbound_studio_books_v4';
const ACTIVE_BOOK_KEY = 'inkbound_studio_active_book_v4';
const LANG_STORAGE_KEY = 'inkbound_studio_lang_v2';
const THEME_MODE_STORAGE_KEY = 'inkbound_studio_theme_mode_v2';

export default function App() {
  // App Language (English 'en' or Vietnamese 'vi')
  const [lang, setLang] = React.useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch (e) {}
    return 'vi'; // Default to Vietnamese for this version
  });

  // App Theme Mode (Dark 'dark' or Light 'light')
  const [themeMode, setThemeMode] = React.useState<AppThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_MODE_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  });

  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  // Synchronize root classes for theme
  React.useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.classList.remove('bg-neutral-100', 'text-neutral-900');
      document.body.classList.add('bg-neutral-950', 'text-neutral-100');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.classList.remove('bg-neutral-950', 'text-neutral-100');
      document.body.classList.add('bg-neutral-100', 'text-neutral-900');
    }
    syncSystemBars(themeMode === 'light' ? 'light' : 'dark');
  }, [themeMode]);

  React.useEffect(() => {
    initBackButton();
  }, []);

  // Interface size: applied to the whole app and re-fitted whenever the window changes
  // (rotation, split-screen, unfolding) so the layout always stays inside the screen.
  const [uiScale, setUiScale] = React.useState<number>(loadUiScale);
  React.useEffect(() => {
    const apply = () => applyUiScale(uiScale);
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, [uiScale]);

  const handleChangeUiScale = (next: number) => {
    setUiScale(next);
    saveUiScale(next);
  };

  const handleChangeLanguage = (newLang: AppLanguage) => {
    setLang(newLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, newLang);
    } catch (e) {}
    showToast(newLang === 'vi' ? 'Đã đổi sang Tiếng Việt' : 'Language switched to English');
  };

  const handleChangeThemeMode = (newMode: AppThemeMode) => {
    setThemeMode(newMode);
    try {
      localStorage.setItem(THEME_MODE_STORAGE_KEY, newMode);
    } catch (e) {}
    showToast(newMode === 'light' ? (lang === 'vi' ? 'Chế độ Sáng' : 'Light Mode') : (lang === 'vi' ? 'Chế độ Tối' : 'Dark Mode'));
  };

  // Toast feedback state
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const toastTimer = React.useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 3000);
  };

  // Books repository in localStorage
  const [books, setBooks] = React.useState<BookProject[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading manuscripts', e);
    }
    return [];
  });

  const [currentBookId, setCurrentBookId] = React.useState<string>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_BOOK_KEY);
      if (saved && books.some((b) => b.id === saved)) return saved;
    } catch (e) {}
    return books[0]?.id || '';
  });

  // Current active book
  const currentBook = React.useMemo(() => {
    return books.find((b) => b.id === currentBookId) || books[0];
  }, [books, currentBookId]);

  // Active Chapter ID
  const [activeChapterId, setActiveChapterId] = React.useState<string>(() => {
    return currentBook?.chapters?.[0]?.id || '';
  });

  // Keep activeChapterId aligned when book changes
  React.useEffect(() => {
    if (currentBook?.chapters && currentBook.chapters.length > 0) {
      if (!currentBook.chapters.some((ch) => ch.id === activeChapterId)) {
        setActiveChapterId(currentBook.chapters[0]?.id || '');
      }
    } else {
      setActiveChapterId('');
    }
  }, [currentBook, activeChapterId]);

  // Persist books
  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (e) {}
  }, [books]);

  // Persist active book ID
  React.useEffect(() => {
    try {
      if (currentBookId) {
        localStorage.setItem(ACTIVE_BOOK_KEY, currentBookId);
      }
    } catch (e) {}
  }, [currentBookId]);

  // Active mode: 'write' | 'read'
  const [activeMode, setActiveMode] = React.useState<'write' | 'read'>('write');

  // Sliders and navigation states
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isTopbarVisible, setIsTopbarVisible] = React.useState(true);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [isChaptersModalOpen, setIsChaptersModalOpen] = React.useState(false);
  const [isStorySetupOpen, setIsStorySetupOpen] = React.useState(false);
  const [isNewStoryMode, setIsNewStoryMode] = React.useState(false);
  const [targetSetupBook, setTargetSetupBook] = React.useState<BookProject | null>(null);
  const [isSceneGenOpen, setIsSceneGenOpen] = React.useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = React.useState(false);
  /** Chapter setup dialog; `autoScan` is set when it was opened through "AI adds information". */
  const [chapterSetup, setChapterSetup] = React.useState<{ autoScan: boolean } | null>(null);
  /** Id of the story whose relationship map is open, or null. */
  const [relationshipsBookId, setRelationshipsBookId] = React.useState<string | null>(null);
  const relationshipsBook = relationshipsBookId ? books.find((b) => b.id === relationshipsBookId) : undefined;

  // "Add to story" in the relationship map
  const handleSaveRelationshipMap = (map: RelationshipMap) => {
    if (!relationshipsBookId) return;
    setBooks((prev) =>
      prev.map((b) =>
        b.id === relationshipsBookId
          ? { ...b, relationshipMap: map, updatedAt: new Date().toISOString().split('T')[0] }
          : b
      )
    );
    showToast(lang === 'vi' ? 'Đã thêm mối quan hệ vào truyện' : 'Relationships added to the story');
  };

  // Chat box "Add to story notes": the text is appended to the story's Notes (Story setup), which
  // every writing call sends to the AI.
  const handleAddStoryNote = (text: string) => {
    if (!currentBook || !text.trim()) return;
    const bookId = currentBook.id;
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? {
              ...b,
              notes: [b.notes?.trim(), text.trim()].filter(Boolean).join('\n\n'),
              updatedAt: new Date().toISOString().split('T')[0],
            }
          : b
      )
    );
    showToast(lang === 'vi' ? 'Đã thêm vào ghi chú truyện' : 'Added to story notes');
  };

  // Chat box "Apply": a setup change the chat model proposed and the author confirmed.
  const handleApplyStoryUpdate = (update: StoryUpdate) => {
    if (!currentBook) return;
    const bookId = currentBook.id;
    setBooks((prev) => prev.map((b) => (b.id === bookId ? applyStoryUpdate(b, update) : b)));
    showToast(lang === 'vi' ? 'Đã cập nhật thiết lập truyện' : 'Story setup updated');
  };

  // Android back leaves fullscreen first (sheets and the drawer register themselves)
  useBackHandler(isFullscreen, () => setIsFullscreen(false));

  // AI loading state
  const [isGeneratingAi, setIsGeneratingAi] = React.useState(false);

  // Active Chapter Object
  const activeChapter: Chapter = React.useMemo(() => {
    if (!currentBook?.chapters || currentBook.chapters.length === 0) {
      return {
        id: 'chap-fallback',
        title: lang === 'vi' ? 'Chương 1: Mở đầu' : 'Chapter 1: Untitled',
        act: 'Act I',
        summary: '',
        content: '',
        status: 'drafting',
        targetWords: 3000,
      };
    }
    return (
      currentBook.chapters.find((ch) => ch.id === activeChapterId) ||
      currentBook.chapters[0]
    );
  }, [currentBook, activeChapterId, lang]);

  // 1. Update Chapter Content
  const handleUpdateChapterContent = (newContent: string) => {
    if (!currentBook) return;
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          updatedAt: new Date().toISOString().split('T')[0],
          chapters: b.chapters.map((ch) => {
            if (ch.id !== activeChapter.id) return ch;
            return { ...ch, content: newContent };
          }),
        };
      })
    );
  };

  // 2. Update Chapter Title
  const handleUpdateChapterTitle = (newTitle: string) => {
    if (!currentBook) return;
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: b.chapters.map((ch) => {
            if (ch.id !== activeChapter.id) return ch;
            return { ...ch, title: newTitle };
          }),
        };
      })
    );
  };

  // 3. Save / Update Story (or Create New)
  const handleSaveStory = (data: Partial<BookProject>) => {
    if (isNewStoryMode || !targetSetupBook) {
      // Create new story
      const newBook: BookProject = {
        id: 'book-' + Date.now(),
        title: data.title || (lang === 'vi' ? 'Truyện mới' : 'Untitled Manuscript'),
        tagline: '',
        synopsis: data.synopsis || '',
        notes: data.notes || '',
        customNotes: data.customNotes || [],
        genre: 'Fiction',
        tags: [],
        maturityRating: data.maturityRating || '18+',
        style: 'Sensual & Steamy Romance',
        pov: 'Third Person Limited',
        targetWordCount: 50000,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        characters: data.characters && data.characters.length > 0 ? data.characters : [
          {
            id: 'char-' + Date.now() + '-1',
            name: lang === 'vi' ? 'Nhân vật chính' : 'Protagonist',
            gender: 'Female',
            role: 'Protagonist',
            traits: 'Defiant, sharp, guarded',
            motivation: '',
            flawOrSecret: '',
            voiceTone: '',
          },
        ],
        lorebook: [],
        outlineBeats: [],
        chapters: [
          {
            id: 'chap-' + Date.now() + '-1',
            title: lang === 'vi' ? 'Chương 1: Mở đầu' : 'Chapter 1: The Beginning',
            act: 'Act I',
            summary: '',
            content: '',
            status: 'drafting',
            targetWords: 3000,
          },
        ],
        themeColor: '#e11d48',
      };

      setBooks((prev) => [newBook, ...prev]);
      setCurrentBookId(newBook.id);
      setActiveChapterId(newBook.chapters[0].id);
      setActiveMode('write');
      showToast(lang === 'vi' ? `Đã tạo tác phẩm "${newBook.title}"` : `Created "${newBook.title}"`);
    } else {
      // Update existing story
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== targetSetupBook.id) return b;
          return {
            ...b,
            ...data,
            updatedAt: new Date().toISOString().split('T')[0],
          };
        })
      );
      showToast(lang === 'vi' ? 'Đã lưu thiết lập truyện' : 'Story setup updated');
    }
  };

  // 4. Delete Story
  const handleDeleteStory = (bookId: string) => {
    setBooks((prev) => {
      const remaining = prev.filter((b) => b.id !== bookId);
      if (currentBookId === bookId) {
        const nextActive = remaining[0]?.id || '';
        setCurrentBookId(nextActive);
        if (remaining[0]?.chapters?.[0]) {
          setActiveChapterId(remaining[0].chapters[0].id);
        }
      }
      return remaining;
    });
    showToast(lang === 'vi' ? 'Đã xóa tác phẩm' : 'Story deleted');
  };

  // 5. Create Next Chapter (Tạo chương mới - giúp tiếp tục câu chuyện)
  const handleCreateNextChapter = () => {
    if (!currentBook) return;
    const nextNum = (currentBook.chapters?.length || 0) + 1;
    const newChapter: Chapter = {
      id: 'chap-' + Date.now(),
      title: lang === 'vi' ? `Chương ${nextNum}` : `Chapter ${nextNum}`,
      act: 'Act I',
      summary: '',
      content: '',
      status: 'drafting',
      targetWords: 3000,
    };

    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: [...b.chapters, newChapter],
        };
      })
    );

    setActiveChapterId(newChapter.id);
    setActiveMode('write');
    showToast(`${lang === 'vi' ? 'Đã tạo' : 'Created'}: ${newChapter.title}`);
  };

  // 6. Delete Chapter
  const handleDeleteChapter = (chapterId: string) => {
    if (!currentBook || currentBook.chapters.length <= 1) return;

    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: b.chapters.filter((ch) => ch.id !== chapterId),
        };
      })
    );

    if (activeChapterId === chapterId) {
      const remaining = currentBook.chapters.filter((ch) => ch.id !== chapterId);
      setActiveChapterId(remaining[0]?.id || '');
    }
    showToast(lang === 'vi' ? 'Đã xóa chương' : 'Chapter deleted');
  };

  // 7. Rename Chapter
  const handleRenameChapter = (chapterId: string, newTitle: string) => {
    if (!currentBook) return;
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: b.chapters.map((ch) => (ch.id === chapterId ? { ...ch, title: newTitle } : ch)),
        };
      })
    );
  };

  // 8. Change Maturity Rating on Topbar
  const handleChangeMaturityRating = (rating: MaturityRating) => {
    if (!currentBook) return;
    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, maturityRating: rating } : b))
    );
    showToast(`${lang === 'vi' ? 'Độ tuổi' : 'Rating'}: ${rating}`);
  };

  // Keep the records the AI made while scanning chapters, so each chapter is only scanned once
  const handleSaveChapterMemories = (bookId: string, memories: Record<string, ChapterMemory>) => {
    if (Object.keys(memories).length === 0) return;
    setBooks((prev) =>
      prev.map((b) =>
        b.id !== bookId
          ? b
          : { ...b, chapters: b.chapters.map((ch) => (memories[ch.id] ? { ...ch, memory: memories[ch.id] } : ch)) }
      )
    );
  };

  // Chapter setup: summary, notes and the characters that belong to this chapter
  const handleUpdateChapterSetup = (
    chapterId: string,
    patch: { summary?: string; notes?: string; newCharacters?: Character[] }
  ) => {
    if (!currentBook) return;
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: b.chapters.map((ch) => {
            if (ch.id !== chapterId) return ch;
            const next = { ...ch };
            if (patch.summary !== undefined) next.summary = patch.summary;
            if (patch.notes !== undefined) next.notes = patch.notes;
            if (patch.newCharacters !== undefined) {
              next.chapterAdjust = { ...ch.chapterAdjust, newCharacters: patch.newCharacters };
            }
            return next;
          }),
        };
      })
    );
  };

  // 9. AI Continue Story
  const handleTriggerAiContinue = async (customPrompt?: string) => {
    if (!activeChapter || !currentBook) return;
    setIsGeneratingAi(true);

    try {
      // Same memory pass as Scene Gen: earlier chapters are scanned (or recalled) before writing.
      const memory = await collectStoryMemory(currentBook, activeChapter.id);
      handleSaveChapterMemories(currentBook.id, memory.memories);

      const res = await apiFetch('/api/generate-prose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt || '',
          context: activeChapter.content ? activeChapter.content.slice(-4000) : '',
          chaptersContinuity: memory.context,
          chapterSummary: activeChapter.summary,
          chapterNotes: activeChapter.notes,
          genre: currentBook.genre || 'Dark Fantasy Romance',
          style: currentBook.style || 'Sensual & Steamy Romance',
          maturityRating: currentBook.maturityRating || '18+',
          action: 'continue',
          activeCharacters: charactersForChapter(currentBook, activeChapter.id),
          pov: activeChapter.povCharacter || currentBook.pov || 'Third Person Limited',
          chapterTitle: activeChapter.title,
          storyTitle: currentBook.title,
          storySynopsis: currentBook.synopsis,
          storyNotes: currentBook.notes,
          storyCustomNotes: currentBook.customNotes,
          relationshipsContext: buildRelationshipsContext(currentBook.relationshipMap, currentBook.characters || []),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate');

      const generated = data.text?.trim() || '';
      const separator = activeChapter.content.endsWith('\n\n')
        ? ''
        : activeChapter.content.endsWith('\n')
        ? '\n'
        : activeChapter.content
        ? '\n\n'
        : '';

      const updated = (activeChapter.content || '') + separator + generated;
      handleUpdateChapterContent(updated);
      showToast(lang === 'vi' ? 'AI đã viết tiếp nội dung!' : 'AI continued prose!');
    } catch (err: any) {
      console.error(err);
      showToast(`Error: ${err.message || 'Generation failed'}`);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // 10. Start New Chapter from Scene Gen
  const handleStartNewChapterWithProse = (title: string, prose: string) => {
    if (!currentBook) return;
    const newNum = (currentBook.chapters?.length || 0) + 1;
    const newChapter: Chapter = {
      id: 'chap-' + Date.now(),
      title: title || (lang === 'vi' ? `Chương ${newNum}` : `Chapter ${newNum}`),
      act: 'Act I',
      summary: '',
      content: prose,
      status: 'drafting',
      targetWords: 3000,
    };

    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: [...b.chapters, newChapter],
        };
      })
    );

    setActiveChapterId(newChapter.id);
    setActiveMode('write');
    showToast(`${lang === 'vi' ? 'Đã tạo chương mới' : 'Created'}: ${newChapter.title}`);
  };

  // Chapter Navigation in Read Mode
  const currentChapterIndex = React.useMemo(() => {
    if (!currentBook?.chapters) return 0;
    return currentBook.chapters.findIndex((c) => c.id === activeChapterId);
  }, [currentBook, activeChapterId]);

  const hasPrevChapter = currentChapterIndex > 0;
  const hasNextChapter = currentBook?.chapters ? currentChapterIndex < currentBook.chapters.length - 1 : false;

  const handleGoToPrevChapter = () => {
    if (hasPrevChapter && currentBook) {
      setActiveChapterId(currentBook.chapters[currentChapterIndex - 1].id);
    }
  };

  const handleGoToNextChapter = () => {
    if (hasNextChapter && currentBook) {
      setActiveChapterId(currentBook.chapters[currentChapterIndex + 1].id);
    }
  };

  const selectBook = (bookId: string) => {
    if (bookId === currentBookId) return;
    setCurrentBookId(bookId);
    const selected = books.find((b) => b.id === bookId);
    if (selected?.chapters?.[0]) {
      setActiveChapterId(selected.chapters[0].id);
    }
  };

  const openCreateStory = () => {
    setIsNewStoryMode(true);
    setTargetSetupBook(null);
    setIsStorySetupOpen(true);
  };

  const openStorySetup = (book: BookProject) => {
    setIsNewStoryMode(false);
    setTargetSetupBook(book);
    setIsStorySetupOpen(true);
  };

  // The page itself, shared by the phone layout and the desktop shell.
  const pageView =
    activeMode === 'write' ? (
      // CHẾ ĐỘ VIẾT (Màn hình làm việc chính của app)
      <EditorView
        chapter={activeChapter}
        onUpdateContent={handleUpdateChapterContent}
        onUpdateTitle={handleUpdateChapterTitle}
        onSave={() => showToast(lang === 'vi' ? 'Đã lưu bản thảo thành công!' : 'Manuscript saved successfully!')}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        onOpenSceneGen={() => setIsSceneGenOpen(true)}
        onTriggerAiContinue={handleTriggerAiContinue}
        isGeneratingAi={isGeneratingAi}
        lang={lang}
        themeMode={themeMode}
      />
    ) : (
      // CHẾ ĐỘ ĐỌC (Chỉ đọc nội dung, không thể chỉnh sửa, tránh vô tình gây lỗi)
      <ReadingView
        chapter={activeChapter}
        onSwitchToWriteMode={() => setActiveMode('write')}
        onPreviousChapter={handleGoToPrevChapter}
        onNextChapter={handleGoToNextChapter}
        hasPreviousChapter={hasPrevChapter}
        hasNextChapter={hasNextChapter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
        lang={lang}
        themeMode={themeMode}
      />
    );

  return (
    <div
      className={`app-shell${isFullscreen ? 'is-fullscreen' : ''} flex flex-col overflow-hidden font-sans transition-colors ${
        isLight ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-950 text-neutral-100'
      }`}
    >
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed toast-safe z-60 bg-neutral-900/95 border border-amber-500/50 text-amber-200 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2.5 backdrop-blur-md"
          >
            <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-1.5 p-0.5 text-neutral-400 hover:text-white rounded cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {isDesktop ? (
        // Desktop app: three columns (library + chapters / page / assistant)
        <DesktopShell
          lang={lang}
          themeMode={themeMode}
          books={books}
          currentBook={currentBook}
          activeChapter={activeChapter}
          activeMode={activeMode}
          isFullscreen={isFullscreen}
          isGeneratingAi={isGeneratingAi}
          isModalOpen={
            isSettingsOpen ||
            isChaptersModalOpen ||
            isStorySetupOpen ||
            isSceneGenOpen ||
            isDownloadModalOpen ||
            !!relationshipsBook ||
            !!chapterSetup
          }
          onOpenChapterSetup={(autoScan) => setChapterSetup({ autoScan })}
          onOpenRelationships={() => currentBook && setRelationshipsBookId(currentBook.id)}
          onChangeMode={setActiveMode}
          onToggleTheme={() => handleChangeThemeMode(isLight ? 'dark' : 'light')}
          onToggleFullscreen={() => setIsFullscreen((on) => !on)}
          onSelectBook={selectBook}
          onCreateStory={openCreateStory}
          onEditStory={openStorySetup}
          onSelectChapter={setActiveChapterId}
          onCreateChapter={handleCreateNextChapter}
          onRenameChapter={handleRenameChapter}
          onDeleteChapter={handleDeleteChapter}
          onChangeRating={handleChangeMaturityRating}
          onAiContinue={handleTriggerAiContinue}
          onOpenSceneGen={() => setIsSceneGenOpen(true)}
          onOpenDownload={() => setIsDownloadModalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onAddStoryNote={handleAddStoryNote}
          onApplyStoryUpdate={handleApplyStoryUpdate}
        >
          {pageView}
        </DesktopShell>
      ) : (
        <>
      {/* TOPBAR (Thanh trên cùng, có thể ẩn hiện dạng trượt) */}
      {!isFullscreen && (
        <Topbar
          currentChapter={activeChapter}
          storyTitle={currentBook?.title}
          activeMode={activeMode}
          onChangeMode={setActiveMode}
          onOpenChaptersModal={() => setIsChaptersModalOpen(true)}
          onOpenSettingsModal={() => setIsSettingsOpen(true)}
          onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          maturityRating={currentBook?.maturityRating || '18+'}
          onChangeMaturityRating={handleChangeMaturityRating}
          isVisible={isTopbarVisible}
          onToggleVisibility={() => setIsTopbarVisible(!isTopbarVisible)}
          lang={lang}
          themeMode={themeMode}
        />
      )}

      {/* SIDEBAR LEFT (Thanh tính năng có thể đóng mở dạng trượt) */}
      <SidebarLeft
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        books={books}
        currentBookId={currentBookId}
        onSelectBook={selectBook}
        onOpenCreateStory={openCreateStory}
        onOpenStorySetup={openStorySetup}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSceneGen={() => setIsSceneGenOpen(true)}
        onOpenRelationships={() => currentBook && setRelationshipsBookId(currentBook.id)}
        onOpenDownload={() => setIsDownloadModalOpen(true)}
        onOpenChapterSetup={(autoScan) => setChapterSetup({ autoScan })}
        activeChapterId={activeChapterId}
        lang={lang}
        themeMode={themeMode}
      />

      {/* WORKSPACE AREA (Màn hình làm việc chính của app) */}
      <main className="flex-1 flex overflow-hidden relative">
        {books.length === 0 ? (
          // Empty State if no stories exist
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none overflow-y-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-xl shadow-amber-500/25 mb-4 animate-in fade-in zoom-in-95">
              <BookOpen className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold mb-2">
              {lang === 'vi' ? 'Chào mừng đến với Writree' : 'Welcome to Writree'}
            </h2>
            <p className="text-xs @min-[640px]:text-sm text-neutral-500 dark:text-neutral-400 max-w-md mb-6 leading-relaxed">
              {lang === 'vi'
                ? 'Ứng dụng tối ưu cho thiết bị di động với Chế độ viết, Chế độ đọc và Tạo cảnh AI.'
                : 'Minimalist mobile-first writing studio with Write Mode, Reading Mode, and Scene Gen.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsNewStoryMode(true);
                setTargetSetupBook(null);
                setIsStorySetupOpen(true);
              }}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-sm shadow-xl shadow-amber-500/30 transition-all cursor-pointer min-h-[48px] active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{lang === 'vi' ? 'Tạo truyện mới' : 'Create New Story'}</span>
            </button>
          </div>
        ) : (
          pageView
        )}
      </main>
        </>
      )}

      {/* MODALS */}

      {/* 1. MỤC CÀI ĐẶT: Giao diện sáng/tối, Ngôn ngữ Việt/Anh, API cá nhân trong localStorage */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        onChangeLanguage={handleChangeLanguage}
        themeMode={themeMode}
        onChangeThemeMode={handleChangeThemeMode}
        uiScale={uiScale}
        onChangeUiScale={handleChangeUiScale}
      />

      {/* 2. CHƯƠNG: Hiển thị toàn bộ số chương, số chữ/kí tự bên dưới mỗi chương, tạo chương mới */}
      {currentBook && (
        <ChaptersModal
          isOpen={isChaptersModalOpen}
          onClose={() => setIsChaptersModalOpen(false)}
          chapters={currentBook.chapters || []}
          activeChapterId={activeChapter.id}
          onSelectChapter={(chapterId) => {
            setActiveChapterId(chapterId);
            setActiveMode('write');
          }}
          onCreateNewChapter={handleCreateNextChapter}
          onDeleteChapter={handleDeleteChapter}
          onRenameChapter={handleRenameChapter}
          lang={lang}
          themeMode={themeMode}
        />
      )}

      {/* 3. TẠO TRUYỆN MỚI / THIẾT LẬP TRUYỆN */}
      <StorySetupModal
        isOpen={isStorySetupOpen}
        isNew={isNewStoryMode}
        book={targetSetupBook}
        onSave={handleSaveStory}
        onDelete={handleDeleteStory}
        onClose={() => setIsStorySetupOpen(false)}
        savedBook={targetSetupBook ? books.find((b) => b.id === targetSetupBook.id) : undefined}
        onOpenRelationships={() => targetSetupBook && setRelationshipsBookId(targetSetupBook.id)}
        lang={lang}
        themeMode={themeMode}
      />

      {/* 3a. THIẾT LẬP CHƯƠNG + AI THÊM THÔNG TIN: nhân vật mới của chương, tóm tắt, ghi chú */}
      {currentBook && chapterSetup && currentBook.chapters.some((ch) => ch.id === activeChapter.id) && (
        <ChapterSetupModal
          isOpen
          onClose={() => setChapterSetup(null)}
          book={currentBook}
          chapter={activeChapter}
          autoScan={chapterSetup.autoScan}
          onUpdate={handleUpdateChapterSetup}
          lang={lang}
          themeMode={themeMode}
        />
      )}

      {/* 3b. MỐI QUAN HỆ: sơ đồ nối các nhân vật, dùng làm dữ kiện cho AI */}
      {relationshipsBook && (
        <RelationshipMapModal
          isOpen
          onClose={() => setRelationshipsBookId(null)}
          book={relationshipsBook}
          onSave={handleSaveRelationshipMap}
          lang={lang}
          themeMode={themeMode}
        />
      )}

      {/* 4. SCENE GEN: Bỏ chọn act, thêm ô 'thông tin khác' có thể tạo nhiều */}
      {currentBook && (
        <SceneGenModal
          isOpen={isSceneGenOpen}
          onClose={() => setIsSceneGenOpen(false)}
          currentBook={currentBook}
          activeChapter={activeChapter}
          onInsertProse={(prose) => {
            handleUpdateChapterContent((activeChapter.content || '') + prose);
            showToast(lang === 'vi' ? 'Đã chèn cảnh vào chương!' : 'Prose inserted!');
          }}
          onStartNewChapterWithProse={handleStartNewChapterWithProse}
          onSaveChapterMemories={(memories) => handleSaveChapterMemories(currentBook.id, memories)}
          lang={lang}
          themeMode={themeMode}
        />
      )}

      {/* 5. TẢI XUỐNG TRUYỆN: Tùy chọn định dạng TXT & DOCX, chọn nhiều chương */}
      {currentBook && (
        <DownloadModal
          isOpen={isDownloadModalOpen}
          onClose={() => setIsDownloadModalOpen(false)}
          onExported={showToast}
          currentBook={currentBook}
          lang={lang}
          themeMode={themeMode}
        />
      )}
    </div>
  );
}
