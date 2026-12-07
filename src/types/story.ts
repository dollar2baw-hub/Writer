export type MaturityRating = 'PG' | '13+' | '18+' | '21+';

export type WritingStyle =
  | 'Sensual & Steamy Romance'
  | 'Grimdark & Visceral Realism'
  | 'Hardboiled Smoky Noir'
  | 'Dark Gothic & Psychological'
  | 'High Fantasy & Mythic Grandeur'
  | 'Cyberpunk Neon Grit'
  | 'Pulse-Pounding Thriller'
  | 'Literary Introspective';

export type ChapterStatus = 'drafting' | 'review' | 'polished';

export interface CharacterAttachment {
  type: 'item' | 'information' | 'other';
  title?: string;
  description: string;
}

export interface Character {
  id: string;
  name: string;
  gender?: string;
  age?: string; // Optional age
  appearance?: string; // Optional physical appearance
  role: 'Protagonist' | 'Antagonist' | 'Love Interest' | 'Rival' | 'Deuteragonist' | 'Supporting';
  archetype?: string;
  physicalDescription?: string;
  traits: string; // personality / traits
  motivation: string;
  flawOrSecret: string;
  voiceTone: string;
  relationshipDynamics?: string;
  avatarColor?: string;
  // Attachment for chapter modify (noticeable item, important info, or custom detail)
  attachment?: CharacterAttachment;
  linkedEntityIds?: string[];
  customFields?: Record<string, any>;
  notes?: string;
  customNotes?: string[]; // Mảng các mục 'khác' do người dùng nhập thêm (vô hạn)
}

export interface ChapterAdjustInfo {
  newCharacters?: Character[];
  chapterLore?: LoreItem[]; // Scoped lore, creatures, artifacts, terrain, factions, conflicts for this chapter
  chapterNotes?: string;
  chapterGoal?: string;
  notableEvent?: string;
  ongoingEvent?: string; // Event active until user removes it in a later chapter
  adjustmentTags?: string[]; // Adjustment tags used ONLY for this specific chapter
}

export interface Chapter {
  id: string;
  title: string;
  act: string;
  summary: string;
  content: string;
  status: ChapterStatus;
  targetWords: number;
  notes?: string;
  povCharacter?: string;
  chapterAdjust?: ChapterAdjustInfo;
  /** What the AI wrote down after scanning this chapter, reused until the chapter text changes. */
  memory?: ChapterMemory;
}

export interface ChapterMemory {
  /** Continuity record: events, each character's state at the end, changed relationships, open threads. */
  digest: string;
  /** Fingerprint of the chapter text the record was made from. */
  sourceHash: string;
  updatedAt: string;
}

export type LoreCategory =
  | 'Location'
  | 'Faction'
  | 'Magic / Technology'
  | 'Artifact'
  | 'History / Lore'
  | 'Creature'
  | 'Conflict'
  | 'Terrain'
  | 'World';

export interface LoreItem {
  id: string;
  title: string;
  category: LoreCategory;
  summary?: string;
  description: string;
  tags?: string[];
  linkedEntityIds?: string[];
  customFields?: Record<string, any>;
  customNotes?: string[];
  narrativeHooks?: string[];
}

export interface Beat {
  id: string;
  title: string;
  description: string;
  act: string;
  completed: boolean;
  chapterId?: string;
  linkedEntityIds?: string[];
}

export interface AiCustomTag {
  id: string;
  tag: string; // e.g. "write", "dialogue", "action", "sensory"
  description: string; // Instructions for AI
  createdAt?: string;
}

export interface StyleTrainingData {
  enabled: boolean;
  authorPersona?: string; // Voice, persona, narrative identity
  toneDirectives?: string; // Tone, mood, emotional atmosphere
  responseFormattingRules?: string; // How AI must answer (structure, in-media-res, no meta commentary, paragraphs)
  pacingAndRhythm?: string; // Cadence, sentence structure, flow
  vocabularyAndTaboos?: string; // Words to use, forbidden clichés, taboo phrases
  goldenSamplePassages?: string; // Raw exemplary prose written by user for few-shot learning
  customPromptRules?: string; // Any other custom guidelines directly from author
  lastUpdated?: string;
}

/** How close two characters are; each tier has its own line colour and relation presets. */
export type RelationshipTier = 'family' | 'relative' | 'friend' | 'other';

/** A character placed on the relationship map (x / y are the centre of its card). */
export interface RelationshipNode {
  characterId: string;
  x: number;
  y: number;
}

/** One line on the relationship map, joining two characters. */
export interface CharacterRelationship {
  id: string;
  fromId: string;
  toId: string;
  tier?: RelationshipTier;
  /** Name of the tier when `tier` is 'other'. */
  customTier?: string;
  /** e.g. "Mẹ – Con": the part before the dash is `fromId`'s role, the part after is `toId`'s. */
  relation?: string;
  /** What `fromId` calls `toId`, and the other way round. */
  fromCallsTo?: string;
  toCallsFrom?: string;
  notes?: string[];
}

export interface RelationshipMap {
  nodes: RelationshipNode[];
  links: CharacterRelationship[];
}

export type StoryFileType ='word' | 'pdf' | 'text' | 'image' | 'other';

export interface StoryFile {
  id: string;
  name: string;
  type: StoryFileType;
  mimeType: string;
  size: number;
  uploadDate: string;
  extractedText?: string;
  imageDataUrl?: string;
  imageDescription?: string;
  enabledInContext: boolean;
}

export interface BookProject {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: string;
  tags?: string[];
  maturityRating: MaturityRating;
  style: WritingStyle;
  pov: string;
  targetWordCount: number;
  notes?: string;
  customNotes?: string[];
  notableEvents?: string;
  uploadedContext?: string;
  uploadedFileName?: string;
  fileLibrary?: StoryFile[];
  chapters: Chapter[];
  characters: Character[];
  /** Relationship map the author added to the story; the AI treats it as canon. */
  relationshipMap?: RelationshipMap;
  lorebook: LoreItem[];
  outlineBeats: Beat[];
  customAiTags?: AiCustomTag[];
  styleTraining?: StyleTrainingData;
  themeColor: string;
  createdAt: string;
  updatedAt: string;
}

export type EditorTheme = 'obsidian' | 'sepia' | 'parchment' | 'velvet' | 'cyber';
export type EditorFont = 'serif' | 'sans' | 'mono';
export type AppLanguage = 'en' | 'vi';
export type AppThemeMode = 'dark' | 'light';

/**
 * Calculates effective chapter adjustment sequentially.
 * An adjustment remains active for subsequent chapters until the user changes it again.
 * - newCharacters: accumulated across all chapters up to target index.
 * - ongoingEvent: the most recent non-empty event set in chapters <= target index (cleared if explicitly empty).
 * - chapterNotes & chapterGoal: inherited from the most recent chapter <= target index with adjustments.
 * - adjustmentTags: ONLY from the target chapter itself (chapter-exclusive).
 */
export function getEffectiveChapterAdjustment(
  chapters: Chapter[],
  targetChapterId: string
): ChapterAdjustInfo | undefined {
  const targetIndex = chapters.findIndex((c) => c.id === targetChapterId);
  if (targetIndex === -1) return undefined;

  let effectiveNotes: string | undefined = undefined;
  let effectiveGoal: string | undefined = undefined;
  let effectiveOngoingEvent: string | undefined = undefined;
  const accumulatedCharacters: Character[] = [];
  const accumulatedLore: LoreItem[] = [];

  for (let i = 0; i <= targetIndex; i++) {
    const adj = chapters[i].chapterAdjust;
    if (!adj) continue;

    if (adj.chapterNotes !== undefined) effectiveNotes = adj.chapterNotes;
    if (adj.chapterGoal !== undefined) effectiveGoal = adj.chapterGoal;
    if (adj.ongoingEvent !== undefined) {
      effectiveOngoingEvent = adj.ongoingEvent.trim() ? adj.ongoingEvent : undefined;
    }

    if (adj.newCharacters && Array.isArray(adj.newCharacters)) {
      adj.newCharacters.forEach((nc) => {
        if (!accumulatedCharacters.some((c) => c.id === nc.id || c.name === nc.name)) {
          accumulatedCharacters.push(nc);
        }
      });
    }

    if (adj.chapterLore && Array.isArray(adj.chapterLore)) {
      adj.chapterLore.forEach((nl) => {
        if (!accumulatedLore.some((l) => l.id === nl.id || l.title === nl.title)) {
          accumulatedLore.push(nl);
        }
      });
    }
  }

  const currentChapterAdj = chapters[targetIndex].chapterAdjust;
  const adjustmentTags = currentChapterAdj?.adjustmentTags || [];

  if (
    !effectiveNotes &&
    !effectiveGoal &&
    !effectiveOngoingEvent &&
    accumulatedCharacters.length === 0 &&
    accumulatedLore.length === 0 &&
    adjustmentTags.length === 0
  ) {
    return undefined;
  }

  return {
    chapterNotes: effectiveNotes,
    chapterGoal: effectiveGoal,
    ongoingEvent: effectiveOngoingEvent,
    newCharacters: accumulatedCharacters,
    chapterLore: accumulatedLore,
    adjustmentTags,
  };
}

/**
 * Builds a chronological summary of all chapters to ensure AI maintains deep memory
 * and continuity of previous situations, character positions, and plot developments.
 */
export function buildStoryContinuityContext(
  chapters: Chapter[],
  targetChapterId?: string
): string {
  if (!chapters || chapters.length === 0) return '';
  const targetIndex = targetChapterId ? chapters.findIndex((c) => c.id === targetChapterId) : -1;

  const lines: string[] = ['CHRONOLOGICAL CHAPTER PROGRESSION & CONTINUITY MEMORY:'];
  lines.push('Review this chapter progression carefully to avoid forgetting prior situations, locations, relationships, or character states:');

  chapters.forEach((ch, idx) => {
    const isCurrent = ch.id === targetChapterId;
    const isPast = targetIndex !== -1 ? idx < targetIndex : true;
    const isFuture = targetIndex !== -1 ? idx > targetIndex : false;

    if (isFuture) return; // Only focus on chapters up to the current one

    const statusTag = isCurrent ? '[ACTIVE CHAPTER BEING WRITTEN]' : `[Chapter ${idx + 1}]`;
    let entry = `${statusTag} "${ch.title}"${ch.act ? ` (${ch.act})` : ''}`;
    if (ch.povCharacter) entry += ` | POV: ${ch.povCharacter}`;
    if (ch.summary?.trim()) entry += `\n  - Summary: ${ch.summary.trim()}`;
    const notes = ch.notes || ch.chapterAdjust?.chapterNotes;
    if (notes?.trim()) entry += `\n  - Notes/Stakes: ${notes.trim()}`;
    const ongoing = ch.chapterAdjust?.ongoingEvent;
    if (ongoing?.trim()) entry += `\n  - Ongoing Event: ${ongoing.trim()}`;
    const tags = ch.chapterAdjust?.adjustmentTags;
    if (tags && tags.length > 0) entry += `\n  - Chapter Tags: ${tags.join(', ')}`;
    const lore = ch.chapterAdjust?.chapterLore;
    if (lore && lore.length > 0) {
      entry += `\n  - Scoped Lore/Entities: ${lore.map((l) => `${l.title} (${l.category})`).join(', ')}`;
    }

    // If it's the immediately preceding chapter, include the ending excerpt
    if (targetIndex !== -1 && idx === targetIndex - 1 && ch.content?.trim()) {
      const endLines = ch.content.trim().slice(-400);
      entry += `\n  - Prior Chapter Ending Excerpt:\n    """\n${endLines}\n    """`;
    }

    lines.push(entry);
  });

  lines.push('=== END CHAPTER PROGRESSION & CONTINUITY ===\n');
  return lines.join('\n');
}

/**
 * Builds context from the story's multimedia and document library (Word, PDF, Text, Images)
 * to ensure AI can cross-reference lore, character descriptions, and worldbuilding facts.
 */
export function buildStoryFilesContext(files?: StoryFile[]): string {
  if (!files || files.length === 0) return '';
  const enabledFiles = files.filter((f) => f.enabledInContext !== false);
  if (enabledFiles.length === 0) return '';

  const lines: string[] = ['=== STORY MEDIA & FILE REPOSITORY (CANON REFERENCE) ==='];
  lines.push('The author has uploaded the following files into the story file library. Cross-reference these notes, lore, character sheets, and image descriptions for story consistency:');

  enabledFiles.forEach((file, idx) => {
    lines.push(`\n[File ${idx + 1}: "${file.name}" (${file.type.toUpperCase()})]`);
    if (file.extractedText?.trim()) {
      lines.push(file.extractedText.trim().slice(0, 15000));
    }
    if (file.imageDescription?.trim()) {
      lines.push(`Image / Visual Reference Notes:\n${file.imageDescription.trim()}`);
    }
  });

  lines.push('\n=== END STORY MEDIA REPOSITORY ===\n');
  return lines.join('\n');
}

