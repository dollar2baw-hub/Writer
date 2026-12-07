import React from 'react';
import {
  X,
  Sparkles,
  Clapperboard,
  Plus,
  Copy,
  Check,
  ArrowRight,
  Trash2,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Wand2,
  ChevronDown,
} from 'lucide-react';
import {
  BookProject,
  Chapter,
  Character,
  AppLanguage,
  AppThemeMode,
} from '../types/story';
import { getTranslation } from '../i18n/translations';
import { apiFetch } from '../utils/apiKey';
import { useBackHandler } from '../native/backButton';
import {
  DEFAULT_MODEL,
  STEP2_MODELS,
  Step2ModelId,
  getModelInfo,
  resolveStep2Model,
} from '../ai/models';
import { ModelPicker } from './ModelPicker';
import { buildRelationshipsContext } from '../utils/relationships';
import { charactersForChapter, collectStoryMemory } from '../utils/storyMemory';
import type { ChapterMemory } from '../types/story';

interface SceneGenModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBook?: BookProject;
  activeChapter?: Chapter;
  onInsertProse: (prose: string) => void;
  onStartNewChapterWithProse: (title: string, prose: string, act: string) => void;
  /** Stores the records the AI made while scanning chapters, so they are not scanned again. */
  onSaveChapterMemories: (memories: Record<string, ChapterMemory>) => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const SceneGenModal: React.FC<SceneGenModalProps> = ({
  isOpen,
  onClose,
  currentBook,
  activeChapter,
  onInsertProse,
  onStartNewChapterWithProse,
  onSaveChapterMemories,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  // Form State
  const [sceneName, setSceneName] = React.useState('');
  const [sceneDescribe, setSceneDescribe] = React.useState('');
  const [sceneGoal, setSceneGoal] = React.useState('');
  const [customInfoList, setCustomInfoList] = React.useState<string[]>(['']);
  const [selectedCharNames, setSelectedCharNames] = React.useState<string[]>([]);
  const [variationsCount, setVariationsCount] = React.useState<number>(3); // 1 to 5 variations
  const [selectedModel, setSelectedModel] = React.useState<Step2ModelId>(DEFAULT_MODEL);

  // Step 2: a second model re-reads the drafted scene, then upgrades / edits / extends it
  const [isStep2Open, setIsStep2Open] = React.useState(false);
  const [step2Model, setStep2Model] = React.useState<Step2ModelId>(DEFAULT_MODEL);
  const [step2Prompt, setStep2Prompt] = React.useState('');
  const [isRefining, setIsRefining] = React.useState(false);
  const [step2Error, setStep2Error] = React.useState<string | null>(null);
  // Which tabs in `generatedScenes` came out of step 2 (so they can be labelled as such)
  const [step2Indexes, setStep2Indexes] = React.useState<number[]>([]);

  // Output State
  const [generatedScenes, setGeneratedScenes] = React.useState<string[]>([]);
  const [activeVariationIndex, setActiveVariationIndex] = React.useState<number>(0);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copiedAll, setCopiedAll] = React.useState(false);
  const [isExpandedOutput, setIsExpandedOutput] = React.useState(false);

  // Character list from Book
  // Story characters plus the ones added to chapters up to the current one
  const allAvailableCharacters = React.useMemo(() => {
    return currentBook ? charactersForChapter(currentBook, activeChapter?.id) : [];
  }, [currentBook, activeChapter?.id]);

  // Memory pass: before writing, the AI scans the earlier chapters (see utils/storyMemory.ts)
  const [scanProgress, setScanProgress] = React.useState<{ done: number; total: number } | null>(null);
  const [memoryNote, setMemoryNote] = React.useState<string | null>(null);

  // Load and retain draft state across modal toggles and chapter modifications
  React.useEffect(() => {
    if (!currentBook?.id) return;
    try {
      const saved = localStorage.getItem(`scenegen_draft_${currentBook.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.sceneName !== undefined) setSceneName(parsed.sceneName);
        if (parsed.sceneDescribe !== undefined) setSceneDescribe(parsed.sceneDescribe);
        if (parsed.sceneGoal !== undefined) setSceneGoal(parsed.sceneGoal);
        if (Array.isArray(parsed.customInfoList) && parsed.customInfoList.length > 0) {
          setCustomInfoList(parsed.customInfoList);
        }
        if (Array.isArray(parsed.selectedCharNames) && parsed.selectedCharNames.length > 0) {
          setSelectedCharNames(parsed.selectedCharNames);
        }
        if (Array.isArray(parsed.generatedScenes) && parsed.generatedScenes.length > 0) {
          setGeneratedScenes(parsed.generatedScenes);
        }
        if (typeof parsed.activeVariationIndex === 'number') {
          setActiveVariationIndex(parsed.activeVariationIndex);
        }
        if (parsed.selectedModel) {
          setSelectedModel(resolveStep2Model(parsed.selectedModel));
        }
        if (parsed.step2Model) {
          setStep2Model(resolveStep2Model(parsed.step2Model));
        }
        if (typeof parsed.step2Prompt === 'string') {
          setStep2Prompt(parsed.step2Prompt);
        }
        if (Array.isArray(parsed.step2Indexes)) {
          setStep2Indexes(parsed.step2Indexes.filter((n: unknown) => typeof n === 'number'));
        }
      } else {
        // First time initialization for this book
        if (selectedCharNames.length === 0 && allAvailableCharacters.length > 0) {
          if (activeChapter?.povCharacter) {
            const match = allAvailableCharacters.find(
              (c) => c.name.toLowerCase() === activeChapter.povCharacter?.toLowerCase()
            );
            setSelectedCharNames([match ? match.name : allAvailableCharacters[0].name]);
          } else {
            setSelectedCharNames([allAvailableCharacters[0].name]);
          }
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [currentBook?.id]);

  // Automatically persist any changes so ideas, categories, and generated outputs are never lost
  React.useEffect(() => {
    if (!currentBook?.id) return;
    try {
      const draft = {
        sceneName,
        sceneDescribe,
        sceneGoal,
        customInfoList,
        selectedCharNames,
        generatedScenes,
        activeVariationIndex,
        selectedModel,
        step2Model,
        step2Prompt,
        step2Indexes,
      };
      localStorage.setItem(`scenegen_draft_${currentBook.id}`, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [
    currentBook?.id,
    sceneName,
    sceneDescribe,
    sceneGoal,
    customInfoList,
    selectedCharNames,
    generatedScenes,
    activeVariationIndex,
    selectedModel,
    step2Model,
    step2Prompt,
    step2Indexes,
  ]);

  useBackHandler(isOpen, onClose);

  if (!isOpen || !currentBook) return null;

  const toggleChar = (name: string) => {
    if (selectedCharNames.includes(name)) {
      setSelectedCharNames(selectedCharNames.filter((n) => n !== name));
    } else {
      setSelectedCharNames([...selectedCharNames, name]);
    }
  };

  // Custom Info list handlers
  const handleAddCustomInfo = () => {
    setCustomInfoList((prev) => [...prev, '']);
  };

  const handleUpdateCustomInfo = (index: number, value: string) => {
    setCustomInfoList((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleRemoveCustomInfo = (index: number) => {
    if (customInfoList.length <= 1) {
      setCustomInfoList(['']);
      return;
    }
    setCustomInfoList((prev) => prev.filter((_, i) => i !== index));
  };

  // Explicit draft reset (only when author deliberately chooses to clear)
  const handleClearDraft = () => {
    setSceneName('');
    setSceneDescribe('');
    setSceneGoal('');
    setCustomInfoList(['']);
    setGeneratedScenes([]);
    setActiveVariationIndex(0);
    setStep2Indexes([]);
    setStep2Prompt('');
    setStep2Error(null);
    if (allAvailableCharacters.length > 0) {
      if (activeChapter?.povCharacter) {
        const match = allAvailableCharacters.find(
          (c) => c.name.toLowerCase() === activeChapter.povCharacter?.toLowerCase()
        );
        setSelectedCharNames([match ? match.name : allAvailableCharacters[0].name]);
      } else {
        setSelectedCharNames([allAvailableCharacters[0].name]);
      }
    } else {
      setSelectedCharNames([]);
    }
    if (currentBook?.id) {
      localStorage.removeItem(`scenegen_draft_${currentBook.id}`);
    }
  };

  const currentGeneratedScene = generatedScenes[activeVariationIndex] || '';

  // Story + chapter setup sent with every AI call so both steps work from the same canon
  const loadStoryMemory = async (model: Step2ModelId): Promise<string> => {
    setScanProgress({ done: 0, total: 0 });
    try {
      const result = await collectStoryMemory(currentBook, activeChapter?.id, {
        model,
        onProgress: (done, total) => setScanProgress({ done, total }),
      });
      if (Object.keys(result.memories).length > 0) onSaveChapterMemories(result.memories);
      setMemoryNote(
        result.failed > 0
          ? lang === 'vi'
            ? `Không quét được ${result.failed} chương; AI dùng đoạn trích nguyên văn của các chương đó.`
            : `${result.failed} chapter(s) could not be scanned; raw excerpts were used instead.`
          : null
      );
      return result.context;
    } finally {
      setScanProgress(null);
    }
  };

  const buildStoryPayload = (activeCharObjects: Character[], storyMemory: string) => ({
    context: activeChapter?.content ? activeChapter.content.slice(-4000) : '',
    genre: currentBook.genre,
    style: currentBook.style,
    maturityRating: currentBook.maturityRating,
    activeCharacters: activeCharObjects,
    pov: activeChapter?.povCharacter || currentBook.pov,
    storyTitle: currentBook.title,
    storySynopsis: currentBook.synopsis,
    storyNotes: currentBook.notes,
    storyCustomNotes: currentBook.customNotes,
    relationshipsContext: buildRelationshipsContext(currentBook.relationshipMap, currentBook.characters || []),
    chapterTitle: activeChapter?.title,
    chapterSummary: activeChapter?.summary,
    chapterNotes: activeChapter?.notes || activeChapter?.chapterAdjust?.chapterNotes,
    chapterGoal: activeChapter?.chapterAdjust?.chapterGoal,
    ongoingEvent: activeChapter?.chapterAdjust?.ongoingEvent,
    adjustmentTags: activeChapter?.chapterAdjust?.adjustmentTags,
    chapterLore: activeChapter?.chapterAdjust?.chapterLore || currentBook.lorebook,
    chaptersContinuity:
      storyMemory ||
      (currentBook.chapters || [])
        .map((c, i) => `Chương ${i + 1}: "${c.title}"${c.summary ? ` - Tóm tắt: ${c.summary}` : ''}`)
        .join('\n'),
  });

  // Step 2: hand the scene on screen to a second model together with the author's request
  const handleRunStep2 = async () => {
    const source = currentGeneratedScene.trim();
    const instruction = step2Prompt.trim();
    if (!source || !instruction || isRefining || isGenerating) return;

    setIsRefining(true);
    setStep2Error(null);
    try {
      const activeCharObjects = allAvailableCharacters.filter((c) =>
        selectedCharNames.includes(c.name)
      );
      const storyMemory = await loadStoryMemory(step2Model);
      const res = await apiFetch('/api/refine-scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildStoryPayload(activeCharObjects, storyMemory),
          model: step2Model,
          sceneText: source,
          instruction,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.text) {
        throw new Error(data.error || (lang === 'vi' ? 'Bước 2 thất bại' : 'Step 2 failed'));
      }

      // Keep the original; the result becomes its own tab so the two can be compared (and refined again).
      const newIndex = generatedScenes.length;
      setGeneratedScenes((prev) => [...prev, data.text]);
      setStep2Indexes((prev) => [...prev, newIndex]);
      setActiveVariationIndex(newIndex);
    } catch (err: any) {
      console.error(err);
      setStep2Error(err?.message || String(err));
    } finally {
      setIsRefining(false);
    }
  };

  const getSceneTabLabel = (idx: number) => {
    const step2Position = step2Indexes.indexOf(idx);
    if (step2Position >= 0) {
      return lang === 'vi' ? `Bước 2 · ${step2Position + 1}` : `Step 2 · ${step2Position + 1}`;
    }
    return lang === 'vi' ? `Phương án ${idx + 1}` : `Option ${idx + 1}`;
  };

  const handleGenerate = async () => {
    if (!sceneDescribe.trim()) return;
    setIsGenerating(true);
    setGeneratedScenes([]);
    setActiveVariationIndex(0);
    setStep2Indexes([]);
    setStep2Error(null);

    try {
      const activeCharObjects = allAvailableCharacters.filter((c) =>
        selectedCharNames.includes(c.name)
      );

      const cleanOtherInfo = customInfoList.map((s) => s.trim()).filter(Boolean);
      const otherInfoBlock =
        cleanOtherInfo.length > 0
          ? `\nTHÔNG TIN KHÁC CHO CẢNH:\n${cleanOtherInfo.map((item) => `- ${item}`).join('\n')}\n`
          : '';

      const promptDetails = `SCENE GENERATION REQUEST:
Scene Name: ${sceneName || (lang === 'vi' ? 'Cảnh truyện' : 'Untitled Scene')}
Scene Premise / Idea:
"${sceneDescribe}"
Scene Goal & Conflict:
${sceneGoal || (lang === 'vi' ? 'Phát triển cảm xúc và xung đột nhân vật' : 'Heightened narrative stakes and tension.')}
${otherInfoBlock}
Characters Present:
${
  activeCharObjects.length > 0
    ? activeCharObjects
        .map((c) => {
          const lines = [`• ${c.name} (${c.role || 'Nhân vật'})`];
          if (c.traits) lines.push(`  - Tính cách: ${c.traits}`);
          if (c.appearance) lines.push(`  - Ngoại hình: ${c.appearance}`);
          if (c.motivation) lines.push(`  - Động cơ: ${c.motivation}`);
          if (c.flawOrSecret) lines.push(`  - Bí mật/Điểm yếu: ${c.flawOrSecret}`);
          if (c.relationshipDynamics) lines.push(`  - Mối quan hệ: ${c.relationshipDynamics}`);
          if (c.attachment?.description) lines.push(`  - Đính kèm: ${c.attachment.description}`);
          if (c.customNotes && c.customNotes.length > 0) {
            const valid = c.customNotes.filter((n: any) => typeof n === 'string' && n.trim());
            if (valid.length > 0) {
              lines.push(`  - Mục 'Khác' của nhân vật: ${valid.join('; ')}`);
            }
          }
          return lines.join('\n');
        })
        .join('\n\n')
    : 'None'
}

Task: Write finished narrative fiction prose for this scene in "${currentBook.style || 'Sensual & Steamy Romance'}" style, rated "${currentBook.maturityRating || '18+'}".`;

      // Scan first, write second: the earlier chapters become the memory the scene is written from.
      const storyMemory = await loadStoryMemory(selectedModel);

      const res = await apiFetch('/api/generate-prose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildStoryPayload(activeCharObjects, storyMemory),
          model: selectedModel,
          prompt: promptDetails,
          action: 'scene_beat',
          variationsCount,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate scene');

      if (Array.isArray(data.scenes) && data.scenes.length > 0) {
        setGeneratedScenes(data.scenes);
      } else if (data.text) {
        setGeneratedScenes([data.text]);
      } else {
        setGeneratedScenes(['No prose generated.']);
      }
      setActiveVariationIndex(0);
    } catch (err: any) {
      console.error(err);
      setGeneratedScenes([`Error: ${err.message}`]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCurrent = () => {
    if (!currentGeneratedScene) return;
    navigator.clipboard.writeText(currentGeneratedScene);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAll = () => {
    if (generatedScenes.length === 0) return;
    const combined = generatedScenes.join('\n\n* * *\n\n');
    navigator.clipboard.writeText(combined);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleInsertCurrent = () => {
    if (!currentGeneratedScene) return;
    const divider = activeChapter?.content?.trim() ? '\n\n* * *\n\n' : '';
    onInsertProse(divider + currentGeneratedScene.trim());
    onClose();
    // Intentionally keep all state preserved! Author inputs and selections are not wiped.
  };

  const handleCreateNewChapterWithThis = () => {
    if (!currentGeneratedScene) return;
    const title = sceneName || (lang === 'vi' ? 'Cảnh mới' : 'New Scene');
    onStartNewChapterWithProse(title, currentGeneratedScene.trim(), 'Act I');
    onClose();
    // Intentionally keep all state preserved! Author inputs and selections are not wiped.
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end @min-[640px]:items-center justify-center overlay-safe bg-black/75 backdrop-blur-xs animate-in fade-in select-none">
      <div
        className={`relative w-full @min-[640px]:max-w-2xl rounded-t-3xl @min-[640px]:rounded-2xl shadow-2xl border overflow-hidden flex flex-col sheet-safe transition-colors ${
          isLight
            ? 'bg-white text-neutral-900 border-neutral-300'
            : 'bg-neutral-900 text-neutral-100 border-neutral-800'
        }`}
      >
        {/* Mobile drag handle */}
        <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Clapperboard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.sceneGen}</h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {lang === 'vi' ? 'Tạo cảnh truyện từ ý tưởng của bạn' : 'Draft novel scene from your idea'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClearDraft}
              title={lang === 'vi' ? 'Xóa các ô để bắt đầu cảnh mới' : 'Reset fields to start fresh'}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-[11px] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden @min-[640px]:inline">{lang === 'vi' ? 'Làm mới' : 'Reset'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Form Body */}
        <div className="flex-1 overflow-y-auto p-4 @min-[640px]:p-5 space-y-4 text-xs custom-scrollbar">
          {/* Tên cảnh */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              {lang === 'vi' ? 'Tên cảnh' : 'Scene Name'}
            </label>
            <input
              type="text"
              value={sceneName}
              onChange={(e) => setSceneName(e.target.value)}
              placeholder={lang === 'vi' ? 'Nhập tên cảnh...' : 'Enter scene name...'}
              className={`w-full py-2.5 px-3 rounded-xl border text-xs outline-none transition-colors ${
                isLight
                  ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
              }`}
            />
          </div>

          {/* Mô tả / Ý tưởng cảnh */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              {lang === 'vi' ? 'Ý tưởng cảnh *' : 'Scene Idea *'}
            </label>
            <textarea
              rows={3}
              value={sceneDescribe}
              onChange={(e) => setSceneDescribe(e.target.value)}
              placeholder={lang === 'vi' ? 'Nhập ý tưởng cảnh...' : 'Enter scene idea...'}
              className={`w-full p-3 rounded-xl border text-xs outline-none leading-relaxed transition-colors ${
                isLight
                  ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
              }`}
            />
          </div>

          {/* Mục tiêu cảnh */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
              {lang === 'vi' ? 'Mục tiêu cảnh' : 'Scene Goal'}
            </label>
            <input
              type="text"
              value={sceneGoal}
              onChange={(e) => setSceneGoal(e.target.value)}
              placeholder={lang === 'vi' ? 'Nhập mục tiêu cảnh...' : 'Enter scene goal...'}
              className={`w-full py-2.5 px-3 rounded-xl border text-xs outline-none transition-colors ${
                isLight
                  ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
              }`}
            />
          </div>

          {/* THÊM Ô 'THÔNG TIN KHÁC', CÓ THỂ TẠO NHIỀU (Bỏ phần chọn hồi truyện act) */}
          <div
            className={`p-3.5 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {lang === 'vi' ? 'Thông tin khác' : 'Other Information'}
              </span>
              <button
                type="button"
                onClick={handleAddCustomInfo}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer min-h-[32px] px-2 py-1 rounded-lg hover:bg-amber-500/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'vi' ? 'Thêm thông tin khác (+)' : 'Add (+)'}</span>
              </button>
            </div>

            <div className="space-y-2">
              {customInfoList.map((info, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={info}
                    onChange={(e) => handleUpdateCustomInfo(idx, e.target.value)}
                    placeholder={lang === 'vi' ? `Nhập thông tin khác #${idx + 1}...` : `Enter other info #${idx + 1}...`}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs outline-none transition-colors ${
                      isLight
                        ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
                    }`}
                  />
                  {customInfoList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomInfo(idx)}
                      className="p-2 text-neutral-400 hover:text-rose-500 rounded-lg cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Nhân vật tham gia cảnh: Hiển thị số nhân vật đã chọn */}
          {allAvailableCharacters.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {lang === 'vi' ? 'Nhân vật tham gia' : 'Characters in Scene'}
                </label>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                      selectedCharNames.length > 0
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-500 dark:text-amber-400'
                        : isLight
                        ? 'bg-neutral-100 border-neutral-300 text-neutral-400'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    {lang === 'vi'
                      ? `Đã chọn: ${selectedCharNames.length}/${allAvailableCharacters.length} nhân vật`
                      : `Selected: ${selectedCharNames.length}/${allAvailableCharacters.length} characters`}
                  </span>
                  {selectedCharNames.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCharNames([])}
                      className="text-[10px] text-neutral-400 hover:text-rose-500 cursor-pointer underline"
                      title={lang === 'vi' ? 'Bỏ chọn toàn bộ' : 'Clear all'}
                    >
                      {lang === 'vi' ? 'Bỏ chọn' : 'Clear'}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {allAvailableCharacters.map((c) => {
                  const isSelected = selectedCharNames.includes(c.name);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleChar(c.name)}
                      className={`px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer min-h-[36px] flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-500 dark:text-amber-300 border-amber-500 font-bold'
                          : isLight
                          ? 'bg-neutral-100 text-neutral-600 border-neutral-300 hover:bg-neutral-200'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-neutral-200'
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-[10px] opacity-60">({c.role})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lựa chọn Model viết cảnh (bước 1) */}
          <div
            className={`p-3 rounded-2xl border space-y-2 ${
              isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {lang === 'vi' ? 'Mô hình AI (Model)' : 'AI Model'}
              </span>
              <span className="text-[10px] text-amber-500 font-semibold">
                {getModelInfo(selectedModel).short}
              </span>
            </div>
            <ModelPicker
              value={selectedModel}
              onChange={setSelectedModel}
              models={STEP2_MODELS}
              lang={lang}
              isLight={isLight}
            />
          </div>

          {/* Số lượng phương án (1 - 5) */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {lang === 'vi' ? 'Số phương án sinh' : 'Variations'}
            </span>
            <div className="grid grid-cols-5 gap-1.5 shrink-0">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setVariationsCount(num)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center ${
                    variationsCount === num
                      ? 'bg-amber-500 text-neutral-950 border-amber-500 font-bold shadow-xs'
                      : isLight
                      ? 'bg-neutral-100 border-neutral-300 text-neutral-700 hover:bg-neutral-200'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-900'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Button: Generate Scene */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating || isRefining || !sceneDescribe.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 active:scale-98 min-h-[46px]"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>
                {isGenerating
                  ? scanProgress
                    ? scanProgress.total > 0
                      ? (lang === 'vi'
                          ? `Đang quét các chương trước (${scanProgress.done}/${scanProgress.total})...`
                          : `Scanning earlier chapters (${scanProgress.done}/${scanProgress.total})...`)
                      : (lang === 'vi' ? 'Đang nhớ lại các chương trước...' : 'Recalling earlier chapters...')
                    : (lang === 'vi' ? 'Đang viết cảnh truyện...' : 'Generating Scene...')
                  : (lang === 'vi' ? `Tạo ${variationsCount} phương án cảnh` : `Generate ${variationsCount} Scene Variations`)}
              </span>
            </button>
            <p className="mt-1.5 text-[10px] leading-normal text-neutral-500 dark:text-neutral-400">
              {lang === 'vi'
                ? 'Trước khi viết, AI quét các chương trước và ghi nhớ diễn biến, trạng thái nhân vật, tình tiết còn bỏ ngỏ. Chương đã quét được nhớ lại ngay, chỉ quét lại khi nội dung chương thay đổi.'
                : 'Before writing, the AI scans the earlier chapters and remembers events, character states and open threads. Scanned chapters are reused until their text changes.'}
            </p>
            {memoryNote && <p className="mt-1 text-[10px] font-semibold text-rose-500">{memoryNote}</p>}
          </div>

          {/* Generated Result Preview */}
          {generatedScenes.length > 0 && (
            <div
              className={`p-4 rounded-2xl border space-y-3 animate-in fade-in ${
                isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-neutral-950 border-neutral-800'
              }`}
            >
              {/* Variation Tabs & Word Count */}
              <div className="flex items-center justify-between gap-2 border-b pb-2 border-neutral-200 dark:border-neutral-800 flex-wrap">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {generatedScenes.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveVariationIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[32px] shrink-0 whitespace-nowrap ${
                        activeVariationIndex === idx
                          ? 'bg-amber-500 text-neutral-950 font-bold shadow-2xs'
                          : isLight
                          ? 'bg-neutral-200 text-neutral-700'
                          : 'bg-neutral-900 text-neutral-400'
                      }`}
                    >
                      {getSceneTabLabel(idx)}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {/* Hiển thị số từ & số ký tự của cảnh */}
                  <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5 bg-black/5 dark:bg-white/5 px-2 py-1 rounded-lg">
                    <span className="text-amber-500 font-bold">
                      {(currentGeneratedScene.trim() ? currentGeneratedScene.trim().split(/\s+/).length : 0).toLocaleString()} {lang === 'vi' ? 'từ' : 'words'}
                    </span>
                    <span className="opacity-40">•</span>
                    <span>{currentGeneratedScene.length.toLocaleString()} {lang === 'vi' ? 'ký tự' : 'chars'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCurrent}
                    className="p-1.5 text-xs rounded-lg text-neutral-500 hover:text-amber-500 flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Prose Content: Ô cảnh có thể kéo dãn (resize-y) để đọc nhanh hơn */}
              <div className="space-y-1">
                <div
                  className={`p-3.5 rounded-xl font-serif text-xs leading-relaxed overflow-y-auto whitespace-pre-wrap select-text border resize-y transition-all ${
                    isExpandedOutput
                      ? 'min-h-[360px] max-h-[calc(70dvh/var(--ui-zoom))]'
                      : 'min-h-[140px] max-h-64'
                  } ${
                    isLight ? 'bg-white border-neutral-200 text-neutral-800' : 'bg-neutral-900 border-neutral-800 text-neutral-200'
                  }`}
                >
                  {currentGeneratedScene}
                </div>

                {/* Resize Hint & Expand toggle */}
                <div className="flex items-center justify-between px-1 text-[10px] text-neutral-400">
                  <span className="hidden @min-[640px]:inline italic">
                    {lang === 'vi' ? 'Kéo góc phải bên dưới để kéo dãn ô đọc' : 'Drag corner to resize height'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsExpandedOutput(!isExpandedOutput)}
                    className="ml-auto flex items-center gap-1 text-amber-500 hover:text-amber-400 cursor-pointer font-semibold py-0.5"
                  >
                    {isExpandedOutput ? (
                      <>
                        <Minimize2 className="w-3 h-3" />
                        <span>{lang === 'vi' ? 'Thu gọn ô đọc' : 'Collapse view'}</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3 h-3" />
                        <span>{lang === 'vi' ? 'Kéo dãn toàn phần' : 'Expand full view'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={handleCreateNewChapterWithThis}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-semibold cursor-pointer min-h-[40px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Tạo thành chương mới' : 'Start as New Chapter'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleInsertCurrent}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold shadow-xs cursor-pointer min-h-[40px] active:scale-95"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Chèn vào chương đang viết' : 'Insert into Chapter'}</span>
                </button>
              </div>

              {/* BƯỚC 2: chọn model thứ hai để xem lại, nâng cấp, chỉnh sửa hoặc kéo dài cảnh đang hiển thị */}
              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
                <button
                  type="button"
                  onClick={() => setIsStep2Open(!isStep2Open)}
                  aria-expanded={isStep2Open}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer min-h-[40px] transition-colors ${
                    isLight
                      ? 'bg-white border-amber-300 text-amber-700 hover:bg-amber-50'
                      : 'bg-neutral-900 border-amber-500/40 text-amber-400 hover:bg-neutral-850'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Wand2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {lang === 'vi' ? 'Bước 2 · Xem lại & nâng cấp' : 'Step 2 · Review & upgrade'}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0 text-[10px] font-semibold text-neutral-500 dark:text-neutral-400">
                    {getModelInfo(step2Model).short}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isStep2Open ? 'rotate-180' : ''}`} />
                  </span>
                </button>

                {isStep2Open && (
                  <div className="space-y-2.5 animate-in fade-in">
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
                      {lang === 'vi'
                        ? `Model được chọn sẽ đọc lại "${getSceneTabLabel(activeVariationIndex)}" đang hiển thị ở trên, ghi nhớ nội dung rồi làm theo yêu cầu của bạn. Kết quả hiện thành một thẻ mới, bản gốc vẫn giữ nguyên.`
                        : `The chosen model re-reads "${getSceneTabLabel(activeVariationIndex)}" shown above, then follows your request. The result opens as a new tab; the original stays.`}
                    </p>

                    <ModelPicker
                      value={step2Model}
                      onChange={setStep2Model}
                      models={STEP2_MODELS}
                      lang={lang}
                      isLight={isLight}
                      disabled={isRefining}
                    />

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(lang === 'vi'
                        ? [
                            ['Nâng cấp', 'Nâng cấp văn phong: câu chữ mượt hơn, miêu tả và cảm xúc sâu hơn, giữ nguyên diễn biến.'],
                            ['Kéo dài', 'Kéo dài cảnh: giữ nguyên phần đã có, viết tiếp và đào sâu thêm tình tiết, lời thoại.'],
                            ['Sửa lỗi', 'Rà soát và sửa lỗi: lặp từ, câu lủng củng, chi tiết mâu thuẫn với thiết lập truyện.'],
                          ]
                        : [
                            ['Upgrade', 'Upgrade the prose: smoother sentences, deeper description and emotion, same events.'],
                            ['Extend', 'Extend the scene: keep what is there, continue it and deepen the beats and dialogue.'],
                            ['Fix', 'Review and fix: repetition, clumsy sentences, details that contradict the story setup.'],
                          ]
                      ).map(([label, text]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setStep2Prompt(text)}
                          disabled={isRefining}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer min-h-[32px] disabled:opacity-50 ${
                            isLight
                              ? 'bg-neutral-100 border-neutral-300 text-neutral-700 hover:bg-neutral-200'
                              : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={step2Prompt}
                      onChange={(e) => setStep2Prompt(e.target.value)}
                      disabled={isRefining}
                      rows={3}
                      placeholder={
                        lang === 'vi'
                          ? 'Nhập điều bạn muốn model này làm với cảnh trên (vd: kéo dài lên khoảng 2000 từ, thêm đối thoại căng thẳng hơn)...'
                          : 'Tell this model what to do with the scene above (e.g. extend to about 2000 words, sharper dialogue)...'
                      }
                      className={`w-full p-3 rounded-xl border text-xs outline-none resize-y leading-relaxed select-text transition-colors ${
                        isLight
                          ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
                      }`}
                    />

                    {step2Error && (
                      <p role="alert" className="text-[11px] text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2.5 py-2 break-words select-text">
                        {step2Error}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleRunStep2}
                      disabled={isRefining || isGenerating || !step2Prompt.trim() || !currentGeneratedScene.trim()}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 active:scale-98 min-h-[44px]"
                    >
                      <Wand2 className={`w-4 h-4 ${isRefining ? 'animate-spin' : ''}`} />
                      <span>
                        {isRefining
                          ? (lang === 'vi' ? 'Đang xem lại & viết...' : 'Reviewing & writing...')
                          : (lang === 'vi'
                              ? `Chạy bước 2 với ${getModelInfo(step2Model).short}`
                              : `Run step 2 with ${getModelInfo(step2Model).short}`)}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
