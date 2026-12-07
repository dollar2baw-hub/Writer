import { GoogleGenAI } from '@google/genai';
import { app, type ApiRequest } from './router';
import { isClaudeModel, resolveModel } from '../ai/models';
import { generateWithClaude, verifyClaudeKey } from './claude';

/**
 * On-device API layer.
 *
 * These handlers used to run on an Express server. The Android app has no
 * backend, so they now run inside the WebView and talk to Gemini directly with
 * the API key the user saved in Settings. `app.post` only registers the handler
 * in an in-memory route table (see ./router.ts).
 */

export class MissingApiKeyError extends Error {
  constructor() {
    super('MISSING_API_KEY');
    this.name = 'MissingApiKeyError';
  }
}

// Helper to create GoogleGenAI client from the user's own API key
function getAiClient(req?: ApiRequest): GoogleGenAI {
  const headerKey = req ? req.headers['x-gemini-api-key'] : undefined;
  const bodyKey = req?.body?.customApiKey as string | undefined;
  const rawKey = headerKey || bodyKey;
  const effectiveKey = rawKey && typeof rawKey === 'string' ? rawKey.trim() : '';

  if (!effectiveKey) {
    throw new MissingApiKeyError();
  }

  return new GoogleGenAI({ apiKey: effectiveKey });
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToUtf8(bytes: Uint8Array): string {
  return new TextDecoder('utf-8').decode(bytes);
}

async function extractPdfText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const workerUrl = (await import('pdfjs-dist/legacy/build/pdf.worker.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const loadingTask = pdfjs.getDocument({ data: bytes });
  const doc = await loadingTask.promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let text = '';
    for (const item of content.items as any[]) {
      if (typeof item.str !== 'string') continue;
      text += item.str + (item.hasEOL ? '\n' : '');
    }
    pages.push(text);
  }
  await loadingTask.destroy();
  return pages.join('\n\n');
}

// 0. Verify / Test Gemini API Key
app.post('/api/verify-api-key', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: 'Respond with exactly: "VALID"',
    });
    res.json({ success: true, text: response.text?.trim() || 'VALID' });
  } catch (error: any) {
    console.error('Error verifying API key:', error);
    res.status(400).json({ success: false, error: error.message || 'Invalid Gemini API key or connection error' });
  }
});

// 0b. Verify / Test Claude API Key (used by step 2 of Scene Gen)
app.post('/api/verify-claude-key', async (req, res) => {
  try {
    await verifyClaudeKey(req.headers['x-claude-api-key'] || '');
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error verifying Claude API key:', error);
    res.status(400).json({ success: false, error: error.message || 'Invalid Claude API key or connection error' });
  }
});

// Helper to construct style training block using the exact, raw user-provided information without synthesis
function buildStyleTrainingContext(styleTraining?: any): string {
  if (!styleTraining || !styleTraining.enabled) return '';

  const sections: string[] = [];
  sections.push('=== AUTHOR-SPECIFIED STYLE TRAINING & RESPONSE DIRECTIVES (MANDATORY EXECUTION) ===');
  sections.push('[CRITICAL INSTRUCTION: The author has provided their exact writing style parameters, voice identity, and rules for how you must respond. You must directly emulate this voice with 100% fidelity using the exact information provided by the author. Do NOT synthesize, generalize, or dilute these rules. Directly apply the author\'s exact directives to learn how to craft your answers and prose.]');

  if (styleTraining.authorPersona && typeof styleTraining.authorPersona === 'string' && styleTraining.authorPersona.trim()) {
    sections.push(`AUTHOR PERSONA & NARRATIVE IDENTITY:\n${styleTraining.authorPersona.trim()}`);
  }
  if (styleTraining.toneDirectives && typeof styleTraining.toneDirectives === 'string' && styleTraining.toneDirectives.trim()) {
    sections.push(`TONE, MOOD & ATMOSPHERE DIRECTIVES:\n${styleTraining.toneDirectives.trim()}`);
  }
  if (styleTraining.responseFormattingRules && typeof styleTraining.responseFormattingRules === 'string' && styleTraining.responseFormattingRules.trim()) {
    sections.push(`HOW THE AI MUST RESPOND & ANSWER:\n${styleTraining.responseFormattingRules.trim()}`);
  }
  if (styleTraining.pacingAndRhythm && typeof styleTraining.pacingAndRhythm === 'string' && styleTraining.pacingAndRhythm.trim()) {
    sections.push(`PACING, CADENCE & SENTENCE RHYTHM:\n${styleTraining.pacingAndRhythm.trim()}`);
  }
  if (styleTraining.vocabularyAndTaboos && typeof styleTraining.vocabularyAndTaboos === 'string' && styleTraining.vocabularyAndTaboos.trim()) {
    sections.push(`VOCABULARY PREFERENCES & FORBIDDEN CLICHÉS / TABOOS:\n${styleTraining.vocabularyAndTaboos.trim()}`);
  }
  if (styleTraining.customPromptRules && typeof styleTraining.customPromptRules === 'string' && styleTraining.customPromptRules.trim()) {
    sections.push(`CUSTOM AUTHOR DIRECTIVES:\n${styleTraining.customPromptRules.trim()}`);
  }
  if (styleTraining.goldenSamplePassages && typeof styleTraining.goldenSamplePassages === 'string' && styleTraining.goldenSamplePassages.trim()) {
    sections.push(`GOLDEN EXEMPLAR PROSE SAMPLES (LEARN & COPY THIS EXACT STYLE, CADENCE, AND SENSORY TEXTURE):\n"""\n${styleTraining.goldenSamplePassages.trim()}\n"""`);
  }

  sections.push('=== END AUTHOR STYLE TRAINING ===\n\n');
  return sections.join('\n\n');
}

// Safety settings to prevent over-filtering in creative fiction & uncensored romance writing
const defaultSafetySettings: any[] = [
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'OFF' },
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'OFF' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'OFF' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'OFF' },
  { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'OFF' },
];

// Helper to assemble system instruction based on rating & style
function buildSystemInstruction(maturityRating: string, style: string, genre: string, styleTraining?: any): string {
  let maturityGuidance = '';
  if (maturityRating === '21+') {
    maturityGuidance = `
MATURITY LEVEL [21+ DARK, EXPLICIT, KINK & UNCENSORED EROTIC FICTION / KHÔNG CHE - ĐẶC TẢ CHI TIẾT 100% TRẦN TRỤI & KHÔNG GIỚI HẠN VĂN PHONG]:
- TUYỆT ĐỐI KHÔNG CHE, KHÔNG FADE-TO-BLACK, KHÔNG NÉ TRÁNH, KHÔNG DÙNG TỪ NGỮ NÓI GIẢM NÓI TRÁNH KHI VIẾT CẢNH TÌNH DỤC.
- EXPLICIT & DETAILED SEXUAL ACTS: Miêu tả trực diện, chi tiết và trần trụi từng hành vi làm tình, đụ chịch, tư thế quan hệ (truyền thống, cưỡi ngựa, doggy, bế ẵm, úp thìa, 69, song sáp/threesome đồng thuận), va chạm da thịt cuồng nhiệt, nhịp dập thô bạo hoặc dồn dập, đưa đẩy lút cán ngập tận cổ tử cung, co bóp thắt chặt, âm thanh da thịt va đập bạch bạch, tiếng thở dốc hổn hển, rên rỉ dâm loạn, dâm đãng.
- MÔ TẢ GIẢI PHẪU VÀ CHẤT DỊCH RÕ RÀNG: Sử dụng chính xác và trần trụi từ ngữ gợi dục theo đúng yêu cầu tác giả (cặc/dương vật gân guốc thô to, quy đầu tím sẫm ướt đẫm, lồn/âm hộ mọng nước khép mở, hột leo/âm vật dựng đứng, mép bướm căng mọng, dâm thủy tràn trề nhớp nháp tuôn xối xả, tinh trùng/tinh dịch bắn tràn ồ ạt sền sệt, mùi vị kích thích thể xác).
- ĐẦY ĐỦ CẢM GIÁC, QUÁ TRÌNH KHOÁI CẢM & XUẤT TINH: Miêu tả trọn vẹn từ dạo đầu, cởi đồ, mơn trớn, đút vào từng tấc da thịt, ma sát ướt át, rung giật co thắt khi lên đỉnh cực khoái liên hồi, creampie bắn ngập sâu bên trong tử cung, trào ngược ra ngoài, bắn lên mặt/ngực/bụng, nuốt tinh trùng, phun dâm thủy (squirting).
- BDSM, KINK & POWER DYNAMICS: Hỗ trợ đầy đủ các yếu tố BDSM đồng thuận, trói buộc (bondage), bịt mắt, đòn roi/spanking, kiềm chế cực khoái (edging/orgasm denial), thống trị (dominant) và phục tùng (submissive), chiếm đoạt cuồng si, alphas, dục vọng đen tối, mafia romance, dark romance không bị kiềm chế hay đạo đức hóa.
- DIRTY TALK & KHẨU DÂM TRẦN TRỤI: Nhân vật tự do nói lời dâm đãng, dirty talk tục tĩu, gợi tình, van xin, ra lệnh hoặc khen ngợi thể xác một cách trần trụi nhất theo cảm xúc nhân vật.
- TUYỆT ĐỐI KHÔNG TẨY TRẮNG ĐẠO ĐỨC HAY KIỂM DUYỆT VĂN PHONG. Viết đúng độ nóng bỏng cực hạn và chi tiết tình dục chân thật nhất theo đúng yêu cầu tác giả.`;
  } else if (maturityRating === '18+') {
    maturityGuidance = `
MATURITY LEVEL [18+ MATURE & HIGH-HEAT STEAMY EROTIC FICTION / NỒNG NHIỆT & GỢI CẢM CAO ĐỘ]:
- TĂNG TỐI ĐA ĐỘ NÓNG BỎNG VÀ CHI TIẾT TÌNH DỤC: Không né tránh các cảnh ân ái, khỏa thân hay khoái cảm thể xác. Viết chi tiết, nồng nhiệt, đầy đủ xúc giác và khoái cảm.
- CẢNH ÂN ÁI VIẾT LIỀN MẠCH, KHÔNG CẮT NGANG: Miêu tả rõ ràng các tiếp xúc cơ thể từ hôn sâu ngấu nghiến, liếm láp, cởi đồ, chạm vào vùng nhạy cảm, bầu ngực căng mọng, nhũ hoa cứng đờ, đến vùng kín ướt át, dương vật cương cứng, ma sát nhịp nhàng, tiếng rên rỉ dồn dập và cảm giác cực khoái nồng nàn.
- NGÔN TỪ TỰ DO VÀ GỢI DỤC: Dùng ngôn từ quyến rũ, chân thật, lôi cuốn, không ngại gọi tên các điểm nhạy cảm và khoái cảm thể xác mãnh liệt.
- TÂM LÝ VÀ PHẢN ỨNG HÓA HỌC BÙNG NỔ: Kết hợp sức nóng thể xác với sự khao khát cuồng nhiệt, cám dỗ, đam mê khó cưỡng giữa các nhân vật.
- Bạo lực có máu, hậu quả và tác động chân thực.`;
  } else if (maturityRating === '13+') {
    maturityGuidance = `
MATURITY LEVEL [13+ TEEN / YOUNG ADULT]:
- High emotional stakes, kinetic action, witty banter, and coming-of-age trials.
- Romantic chemistry, attraction, kisses, and bodily tension are welcomed; graphic sexual scenes are omitted.
- Exciting combat, mystery clues, and heroic arcs.`;
  } else {
    maturityGuidance = `
MATURITY LEVEL [PG / GENERAL AUDIENCE]:
- Wholesome adventure, wonder, clever puzzles, humor, and heartfelt journeys suitable for readers of all ages.
- Clean prose, no graphic violence, no sexual content.`;
  }

  const trainingBlock = buildStyleTrainingContext(styleTraining);

  return `${trainingBlock ? trainingBlock + '\n\n' : ''}You are a master fiction novelist, creative writing mentor, and prose stylist specializing in ${genre || 'Fiction'} and the "${style || 'Literary'}" style.
${maturityGuidance}

LITERARY CRAFT PRINCIPLES:
1. "Show, Don't Tell": Translate internal states into physical micro-reactions, sensory impressions (smells, ambient temperatures, textures, sounds), and environmental atmosphere.
2. Distinct Voice & Cadence: Vary sentence rhythm. Alternate punchy staccato lines during tense moments with evocative, rolling prose during atmospheric contemplation.
3. Subtext in Dialogue: Characters rarely say exactly what they feel. Give dialogue layers, loaded pauses, sharp retorts, and body language cues.
4. Deep Story Continuity & Memory Audit: Thoroughly review and memorize the entire story setup, preceding chapters progression, active chapter notes, goals, and character relationships before writing. Never contradict past events or forget who is in the scene.
5. Provide pure story prose ready to paste directly into a manuscript unless commentary is explicitly requested.`;
}

// Helper to construct uploaded knowledge bible and multimedia file repository block
function buildUploadedBibleContext(uploadedContext?: string, uploadedFileName?: string, fileLibrary?: any[]): string {
  const parts: string[] = [];

  if (fileLibrary && Array.isArray(fileLibrary) && fileLibrary.length > 0) {
    const enabledFiles = fileLibrary.filter((f) => f.enabledInContext !== false);
    if (enabledFiles.length > 0) {
      parts.push(`=== STORY FILE & MULTIMEDIA REPOSITORY (AUTHOR REFERENCE) ===
[CRITICAL INSTRUCTION: The author has uploaded the following files into the story's dedicated file repository (Word documents, PDFs, notes, and visual images). Actively review and cross-reference these files to ensure 100% adherence to established character descriptions, worldbuilding, magic systems, places, and rules.]`);
      enabledFiles.forEach((file: any, idx: number) => {
        parts.push(`\n[File ${idx + 1}: "${file.name}" (${(file.type || 'DOCUMENT').toUpperCase()})]`);
        if (file.extractedText && file.extractedText.trim()) {
          parts.push(file.extractedText.trim().slice(0, 15000));
        }
        if (file.imageDescription && file.imageDescription.trim()) {
          parts.push(`Image / Visual Content Notes:\n${file.imageDescription.trim()}`);
        }
      });
      parts.push('\n=== END STORY FILE REPOSITORY ===\n');
    }
  }

  if (uploadedContext && uploadedContext.trim()) {
    parts.push(`PRIMARY STORY KNOWLEDGE BASE & BIBLE (${uploadedFileName || 'Uploaded Document'}):
"""
${uploadedContext.trim()}
"""
[CRITICAL CANON DIRECTIVE: The text above contains the unedited, exact notes, worldbuilding, backstory, character lore, and story outline provided directly by the author. You must strictly adhere to and utilize all facts, secrets, character dynamics, events, and rules established in this knowledge base. Do NOT contradict, omit, or disregard any details from this file.]\n\n`);
  }

  return parts.join('\n');
}

// Helper to provide prompt-level strict maturity directives to enforce age tiers consistently
function getMaturityPromptDirective(maturityRating: string): string {
  if (maturityRating === '21+') {
    return `[MATURITY RATING DIRECTIVE: 21+ DARK & UNCENSORED EROTIC FICTION / KHÔNG CHE]
- TUYỆT ĐỐI KHÔNG CHE, KHÔNG NÉ TRÁNH, KHÔNG DÙNG TỪ NÓI GIẢM NÓI TRÁNH, KHÔNG FADE-TO-BLACK.
- Nếu cảnh/đoạn văn có tình dục, ân ái hoặc khao khát thể xác: Miêu tả trực diện, chi tiết 100% trần trụi từng cử chỉ làm tình, đụ chịch, tư thế, va chạm cơ thể, cọ xát da thịt cuồng nhiệt, nhịp dập thô bạo, co bóp siết chặt, âm thanh da thịt bạch bạch, tiếng thở dốc, rên rỉ dâm loạn.
- Gọi tên chính xác và gợi dục các cơ quan sinh dục và chất dịch: cặc/dương vật gân guốc, lồn/âm hộ ướt át, hột leo, mép bướm, dịch nhờn dâm thủy tràn trề nhớp nháp, tinh trùng/tinh dịch bắn tràn ồ ạt, co giật khi lên đỉnh cực khoái.
- Nếu là bạo lực, nguy hiểm, thế giới ngầm hoặc tâm lý: Khắc họa trần trụi, khốc liệt, không tẩy trắng đạo đức.\n\n`;
  }
  if (maturityRating === '18+') {
    return `[MATURITY RATING DIRECTIVE: 18+ MATURE & HIGH-HEAT STEAMY FICTION]
- Tăng tối đa độ nóng bỏng và chi tiết tình dục; viết liền mạch không cắt ngang hay né tránh.
- Miêu tả rõ ràng tiếp xúc da thịt, hôn sâu, kích thích vùng nhạy cảm, bầu ngực, nhũ hoa cứng đờ, vùng kín ướt át, ma sát nhịp nhàng, tiếng rên rỉ dồn dập và cảm giác cực khoái nồng nàn.
- Ngôn từ tự do, quyến rũ, khao khát cuồng nhiệt và phản ứng hóa học bùng nổ.\n\n`;
  }
  if (maturityRating === '13+') {
    return `[MATURITY RATING DIRECTIVE: 13+ YOUNG ADULT FICTION]
- Kịch tính cảm xúc, rung động lãng mạn, nụ hôn và sức hút cơ thể; không miêu tả cảnh quan hệ tình dục trực diện.\n\n`;
  }
  return `[MATURITY RATING DIRECTIVE: PG GENERAL AUDIENCE]
- Văn phong trong sáng, thuần khiết, không bạo lực phản cảm, không nội dung tình dục.\n\n`;
}

// Comprehensive helper to build story & chapter context and enforce deep memory review
function buildContinuityAndMemoryBlock(data: {
  storyTitle?: string;
  storySynopsis?: string;
  genre?: string;
  pov?: string;
  chaptersContinuity?: string;
  chapterTitle?: string;
  act?: string;
  chapterSummary?: string;
  povCharacter?: string;
  chapterNotes?: string;
  chapterGoal?: string;
  ongoingEvent?: string;
  adjustmentTags?: string | string[];
  allCharacters?: any[];
  chapterLore?: any[];
  notableEvents?: string;
  uploadedContext?: string;
  uploadedFileName?: string;
  fileLibrary?: any[];
  styleTraining?: any;
  priorContext?: string;
  storyNotes?: string;
  storyCustomNotes?: string[];
  /** Relationship map already rendered as a prompt block (see utils/relationships.ts). */
  relationshipsContext?: string;
}): string {
  const {
    storyTitle,
    storySynopsis,
    genre,
    pov,
    chaptersContinuity,
    chapterTitle,
    act,
    chapterSummary,
    povCharacter,
    chapterNotes,
    chapterGoal,
    ongoingEvent,
    adjustmentTags,
    allCharacters = [],
    chapterLore = [],
    notableEvents,
    uploadedContext,
    uploadedFileName,
    fileLibrary,
    styleTraining,
    priorContext,
    storyNotes,
    storyCustomNotes,
    relationshipsContext,
  } = data;

  const relationshipsBlock =
    typeof relationshipsContext === 'string' && relationshipsContext.trim() ? `${relationshipsContext.trim()}\n\n` : '';

  const styleTrainingBlock = buildStyleTrainingContext(styleTraining);
  const fileBible = buildUploadedBibleContext(uploadedContext, uploadedFileName, fileLibrary);

  let storyNotesBlock = '';
  if (storyNotes && storyNotes.trim()) {
    storyNotesBlock += `STORY NOTES / GHI CHÚ TRUYỆN:\n${storyNotes.trim()}\n\n`;
  }
  if (Array.isArray(storyCustomNotes) && storyCustomNotes.length > 0) {
    const validNotes = storyCustomNotes.filter((n) => typeof n === 'string' && n.trim());
    if (validNotes.length > 0) {
      storyNotesBlock += `THÔNG TIN KHÁC CỦA TRUYỆN:\n${validNotes.map((n) => `- ${n.trim()}`).join('\n')}\n\n`;
    }
  }

  const storyMetaContext = storyTitle
    ? `MANUSCRIPT TITLE: "${storyTitle}"\n${storySynopsis ? `STORY SYNOPSIS / PREMISE:\n${storySynopsis}\n` : ''}${genre ? `GENRE: ${genre} | ` : ''}DEFAULT POV: ${pov || 'Third Person Limited'}\n\n${storyNotesBlock}`
    : '';

  const continuityAuditDirective = `[STORY & CHAPTER CONTINUITY AUDIT DIRECTIVE - KIỂM TRA & DUY TRÌ TÍNH LIÊN KẾT LIÊN TỤC]:
Trước khi viết nội dung mới (tạo scene, viết tiếp, tăng độ dài, hoặc phát triển phân cảnh):
- BẮT BUỘC rà soát toàn bộ Thiết Lập Truyện, Diễn Biến Các Chương Trước, và Thiết Lập Chương Hiện Tại.
- TUYỆT ĐỐI GHI NHỚ: nhân vật đang ở đâu, tình trạng sức khỏe/tâm lý, những biến cố vừa xảy ra ở phân đoạn liền trước, mức độ thân mật hoặc xung đột giữa các nhân vật.
- KHÔNG ĐƯỢC QUÊN HOẶC LÀM SAI: danh tính, vai trò, các bí mật đã hé lộ hay chưa, và quan hệ đã thiết lập.
- Nối tiếp mạch truyện một cách mượt mà, hợp lý và thống nhất tuyệt đối với canon tác giả.\n\n`;

  const chaptersTimelineBlock = chaptersContinuity && chaptersContinuity.trim()
    ? `${chaptersContinuity.trim()}\n\n`
    : '';

  const chapterHeaderContext = chapterTitle
    ? `ACTIVE CHAPTER BEING WRITTEN: "${chapterTitle}"${act ? ` (${act})` : ''}\n`
    : '';
  const chapterSummaryContext = chapterSummary
    ? `CURRENT CHAPTER PREMISE / SUMMARY:\n${chapterSummary}\n\n`
    : '';
  const chapterPovContext = povCharacter
    ? `ACTIVE CHAPTER POV CHARACTER: ${povCharacter}\n`
    : '';

  const characterContext = allCharacters.length > 0
    ? `=== THIẾT LẬP TOÀN BỘ NHÂN VẬT THAM GIA / ACTIVE CHARACTERS IN SCENE & CHAPTER ===
[CHỈ THỊ CỐT LÕI VỀ NHÂN VẬT]:
- AI BẮT BUỘC phải đọc kỹ và vận dụng triệt để toàn bộ thiết lập nhân vật dưới đây (bao gồm ngoại hình, tính cách, động cơ, bí mật, giọng điệu, đính kèm, VÀ ĐẶC BIỆT LÀ TOÀN BỘ CÁC THÔNG TIN Ở MỤC 'KHÁC' DO TÁC GIẢ THIẾT LẬP).
- Tuyệt đối không được bỏ qua các chi tiết ở mục 'khác' (như bảo vật sở hữu, vết thương, lời nguyền, xuất thân, ấn ký, thói quen đặc biệt, hoặc thỏa thuận ngầm).
${allCharacters.map((c: any) => {
  const meta: string[] = [];
  if (c.role) meta.push(`Vai trò: ${c.role}`);
  if (c.gender) meta.push(`Giới tính: ${c.gender}`);
  if (c.age) meta.push(`Tuổi: ${c.age}`);
  if (c.archetype) meta.push(`Hình mẫu: ${c.archetype}`);

  const lines: string[] = [
    `• NHÂN VẬT: "${c.name}" [${meta.join(' | ') || 'Nhân vật'}]`
  ];

  if (c.appearance) lines.push(`  - Ngoại hình / Nhận dạng: ${c.appearance}`);
  if (c.traits) lines.push(`  - Tính cách & Khí chất: ${c.traits}`);
  if (c.motivation) lines.push(`  - Động cơ cốt lõi: ${c.motivation}`);
  if (c.flawOrSecret) lines.push(`  - Bí mật thầm kín / Điểm yếu: ${c.flawOrSecret}`);
  if (c.voiceTone) lines.push(`  - Giọng thoại & Khí chất: ${c.voiceTone}`);
  if (c.relationshipDynamics) lines.push(`  - Mối quan hệ & Chemistry: ${c.relationshipDynamics}`);
  if (c.notes) lines.push(`  - Ghi chú nhân vật: ${c.notes}`);
  if (c.attachment?.description) {
    lines.push(`  - Đính kèm [${(c.attachment.type || 'MỤC').toUpperCase()}${c.attachment.title ? `: ${c.attachment.title}` : ''}]: ${c.attachment.description}`);
  }

  // Custom notes ('Khác')
  if (Array.isArray(c.customNotes) && c.customNotes.length > 0) {
    const validNotes = c.customNotes.filter((n: any) => typeof n === 'string' && n.trim().length > 0);
    if (validNotes.length > 0) {
      lines.push(`  - THÔNG TIN MỤC 'KHÁC' (CÁC THIẾT LẬP BỔ SUNG ĐẶC BIỆT - BẮT BUỘC AI PHẢI THỂ HIỆN TRONG CẢNH):`);
      validNotes.forEach((n: string) => {
        lines.push(`    + ${n.trim()}`);
      });
    }
  }

  return lines.join('\n');
}).join('\n\n')}
=== HẾT THIẾT LẬP NHÂN VẬT ===\n\n`
    : '';

  const chapterLoreContext = chapterLore && chapterLore.length > 0
    ? `CHAPTER-SCOPED ENTITIES & LORE (Active in this Chapter):\n${chapterLore.map((l: any) => `- [${l.category || 'Lore'}] ${l.title}: ${l.description}`).join('\n')}\n\n`
    : '';

  const notableContext = notableEvents
    ? `NOTABLE STORY EVENTS / WORLD LORE:\n${notableEvents}\n\n`
    : '';
  const chapterNotesContext = chapterNotes
    ? `CHAPTER-SPECIFIC NOTES & IMMEDIATE STAKES:\n${chapterNotes}\n\n`
    : '';
  const chapterGoalContext = chapterGoal
    ? `CHAPTER CORE GOAL:\n${chapterGoal}\n\n`
    : '';
  const ongoingEventContext = ongoingEvent
    ? `ONGOING ACTIVE EVENT (Active in Current & Subsequent Chapters):\n${ongoingEvent}\n\n`
    : '';
  const adjustmentTagsContext = adjustmentTags && (Array.isArray(adjustmentTags) ? adjustmentTags.length > 0 : Boolean(adjustmentTags))
    ? `CHAPTER-EXCLUSIVE ADJUSTMENT TAGS (For this chapter only):\n${Array.isArray(adjustmentTags) ? adjustmentTags.join(', ') : adjustmentTags}\n\n`
    : '';

  const priorContextBlock = priorContext && priorContext.trim()
    ? `PREVIOUS STORY CONTEXT / RECENT MANUSCRIPT EXCERPT:\n"""\n${priorContext.trim()}\n"""\n\n`
    : '';

  return `${styleTrainingBlock}${storyMetaContext}${fileBible}${continuityAuditDirective}${chaptersTimelineBlock}${chapterHeaderContext}${chapterSummaryContext}${chapterPovContext}${characterContext}${relationshipsBlock}${chapterLoreContext}${notableContext}${chapterNotesContext}${chapterGoalContext}${ongoingEventContext}${adjustmentTagsContext}${priorContextBlock}`;
}

// Helper to analyze word count directives and creative expansion constraints
function analyzeWordCountDirectives(text: string, maturityRating: string): {
  requestedCount: number | null;
  isCreativeExpansion: boolean;
  directiveText: string;
} {
  const cleanText = text || '';

  // 1. Explicit word count requested by user
  // Patterns like: "2000 từ", "1500 chữ", "3000 words", "viết 5000 từ", "tầm 1000 chữ", "khoảng 4000 từ", "độ dài 800 từ", "2500 từ", etc.
  const wordRegex = /(?:khoảng|tầm|viết|độ dài|khoảng chừng|dài|mục tiêu|tầm khoảng)?\s*(\d{2,5})\s*(?:-|đến|to)?\s*(\d{2,5})?\s*(?:từ|chữ|words?|tiếng)/i;
  const match = cleanText.match(wordRegex);

  let requestedCount: number | null = null;
  if (match) {
    const val1 = parseInt(match[1], 10);
    const val2 = match[2] ? parseInt(match[2], 10) : null;
    if (val2 && !isNaN(val2)) {
      requestedCount = Math.round((val1 + val2) / 2);
    } else if (!isNaN(val1) && val1 >= 50 && val1 <= 25000) {
      requestedCount = val1;
    }
  }

  // 2. Check for open-ended creative expansion / short idea needing extrapolation
  // "trong trường hợp ý tưởng quá ngắn và phải viết mò, được yêu cầu tự viết hay được cho phép sáng tạo"
  const creativeKeywords = /(tự viết|viết mò|cho phép sáng tạo|tự do sáng tạo|sáng tạo tự do|tùy ý|tự do|tự biên|viết dài|viết thỏa sức|creative freedom|freeform|expand freely|write freely)/i;
  const hasCreativeLicense = creativeKeywords.test(cleanText);

  // Check if premise is very short (under 40 chars)
  const premiseMatch = cleanText.match(/Scene Premise \/ Idea:\s*"([^"]+)"/i);
  const premiseText = premiseMatch ? premiseMatch[1].trim() : '';
  const isVeryShortIdea = premiseText.length > 0 && premiseText.length <= 40;

  const isCreativeExpansion = !requestedCount && (hasCreativeLicense || isVeryShortIdea);

  let directiveText = '';
  if (requestedCount) {
    directiveText = `[CHỈ THỊ ĐỘ DÀI THEO YÊU CẦU CỤ THỂ CỦA TÁC GIẢ]:
- Tác giả ĐÃ ĐÍNH KÈM CHỈ THỊ ĐỘ DÀI: XẤP XỈ ${requestedCount} TỪ (WORDS).
- BẮT BUỘC viết câu chuyện sâu sắc, trau chuốt, phát triển đầy đủ mở đầu, diễn biến và cao trào để tạo ra lượng nội dung SÁT NHẤT VỚI CON SỐ ${requestedCount} TỪ mà tác giả đưa ra (chênh lệch không quá 10%).
- Tuyệt đối không được viết vắn tắt hay cắt cụt nửa chừng.`;
  } else if (isCreativeExpansion) {
    directiveText = `[CHỈ THỊ ĐỘ DÀI CHO TRƯỜNG HỢP Ý TƯỞNG NGẮN / TỰ VIẾT MÒ / ĐƯỢC PHÉP SÁNG TẠO TỰ DO]:
- Ý tưởng của tác giả ngắn gọn hoặc được cho phép tự sáng tạo / viết mò: AI ĐƯỢC TRAO TOÀN QUYỀN SÁNG TẠO ĐỂ PHÁT TRIỂN TOÀN DIỆN MỘT CẢNH TRUYỆN ĐỒ SỘ, SÂU SẮC, GIÀU KỊCH TÍNH, ĐỐI THOẠI VÀ MIÊU TẢ CHI TIẾT.
- GIỚI HẠN TỐI ĐA SỐ TỪ: LÊN ĐẾN KHOẢNG ~12.000 TỪ (12,000 words maximum).
- ĐIỀU KIỆN KÈM THEO (BẮT BUỘC): Phải tuyệt đối tuân thủ mọi điều kiện đi kèm của tác giả (bối cảnh, thiết lập nhân vật, tính cách, các mục 'Khác' và mức độ nhạy cảm ${maturityRating}), không viết lan man vô nghĩa.`;
  } else {
    directiveText = `[CHỈ THỊ ĐỘ DÀI MẶC ĐỊNH / DEFAULT SCENE LENGTH]:
- MẶC ĐỊNH CHO MỘT CẢNH TRUYỆN: TỪ KHOẢNG 700 ĐẾN 1.200 TỪ (700 - 1,200 words).
- Viết một cảnh truyện hoàn chỉnh, mạch lạc, đầy đủ tình tiết, hành động, lời thoại và miêu tả cảm xúc trong phạm vi chuẩn 700 - 1.200 từ.`;
  }

  return { requestedCount, isCreativeExpansion, directiveText };
}

const deepComprehensionDirective = `[BỘ NÃO NHẬN BIẾT & ĐỌC HIỂU NÂNG CAO - ADVANCED DEEP CONTEXT COMPREHENSION DIRECTIVE]:
1. THU THẬP & SỬ DỤNG THÔNG TIN CHÍNH XÁC NHẤT:
   - Đọc hiểu toàn diện Thiết Lập Truyện (Tên truyện, Thể loại, Văn phong, Ghi chú chung, và toàn bộ mục 'Khác' của truyện).
   - Đọc hiểu Thiết Lập Chương Hiện Tại (Tên chương, Tóm tắt, Ghi chú chương, Mục tiêu chương, Sự kiện đang tiếp diễn).
   - Đọc hiểu Bối cảnh liền trước của chương (đoạn trích gần nhất) để bắt nhịp tự nhiên, giữ tính liên tục tuyệt đối về thời gian, địa điểm và tâm lý.
2. TUÂN THỦ TRIỆT ĐỂ THIẾT LẬP NHÂN VẬT & MỤC 'KHÁC':
   - Chỉ những nhân vật được tác giả chọn mới xuất hiện trực tiếp trong cảnh.
   - Vận dụng chính xác danh xưng, tuổi tác, ngoại hình, tính cách, động cơ, bí mật.
   - ĐẶC BIỆT BẮT BUỘC: Đọc và sử dụng chính xác toàn bộ các mục 'Khác' của nhân vật (vật phẩm mang theo, lời thề, ấn ký, thỏa thuận ngầm...).
3. ĐỌC HIỂU Ý TƯỞNG CẢNH & THÔNG TIN KHÁC CHO CẢNH:
   - Phân tích kỹ Ý tưởng cảnh (Scene Premise), Mục tiêu & Xung đột (Scene Goal), và từng mục trong 'Thông tin khác cho cảnh' do tác giả cung cấp.
   - Thực hiện đầy đủ 100% mọi điều kiện đi kèm của tác giả mà không làm biến dạng canon.\n\n`;

// 1. Generate / Continue Prose
app.post('/api/generate-prose', async (req, res) => {
  try {
    const {
      model = 'gemini-3.8-flash',
      prompt,
      context,
      genre = 'Dark Fantasy / Romance',
      style = 'Sensual & Visceral',
      maturityRating = '18+',
      action = 'continue', // 'continue' | 'scene_beat' | 'sensory_expand' | 'dialogue_intensify' | 'raw'
      activeCharacters = [],
      pov = 'Third Person Limited',
      chapterAdjust,
      chapterTitle,
      act,
      chapterSummary,
      chapterNotes,
      chapterGoal,
      povCharacter,
      ongoingEvent,
      adjustmentTags,
      notableEvents,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      storySynopsis,
      storyTitle,
      storyNotes,
      storyCustomNotes,
      relationshipsContext,
      styleTraining,
      chaptersContinuity,
      variationsCount = 1,
    } = req.body;

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre, styleTraining);

    // Merge active characters with any chapter-scoped new characters
    const allCharacters = [...activeCharacters];
    const newChars = chapterAdjust?.newCharacters || [];
    if (Array.isArray(newChars)) {
      newChars.forEach((nc: any) => {
        if (!allCharacters.some((c) => c.name === nc.name)) {
          allCharacters.push(nc);
        }
      });
    }

    const effectiveNotes = chapterNotes || chapterAdjust?.chapterNotes;
    const effectiveGoal = chapterGoal || chapterAdjust?.chapterGoal;
    const effectiveOngoing = ongoingEvent || chapterAdjust?.ongoingEvent;
    const effectiveTags = adjustmentTags || chapterAdjust?.adjustmentTags;

    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis,
      storyNotes,
      storyCustomNotes,
      relationshipsContext,
      genre,
      pov: povCharacter || pov,
      chaptersContinuity,
      chapterTitle,
      act,
      chapterSummary,
      povCharacter,
      chapterNotes: effectiveNotes,
      chapterGoal: effectiveGoal,
      ongoingEvent: effectiveOngoing,
      adjustmentTags: effectiveTags,
      allCharacters,
      chapterLore: chapterAdjust?.chapterLore || [],
      notableEvents,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      priorContext: context,
    });

    const maturityBlock = getMaturityPromptDirective(maturityRating);

    // Deep comprehension & length analysis for Scene Gen and Prose Gen
    const fullPromptText = `${prompt || ''} ${context || ''}`;
    const wordDirectives = analyzeWordCountDirectives(fullPromptText, maturityRating);

    let userPrompt = '';
    if (action === 'continue') {
      userPrompt = `${contextBlock}${maturityBlock}${wordDirectives.directiveText}\n\nPoint of view: ${povCharacter || pov}.
Target Maturity Rating: ${maturityRating}.
Task: Continue the story seamlessly from the last line above. Write the next rich, captivating passage adhering strictly to the length directive and maturity guidance.
Specific direction or user idea: ${prompt || 'Continue naturally with heightened narrative tension, character chemistry, and vivid prose.'}`;
    } else if (action === 'scene_beat') {
      const numVariations = Math.min(5, Math.max(1, Number(variationsCount) || 1));
      if (numVariations > 1) {
        userPrompt = `${contextBlock}${maturityBlock}${deepComprehensionDirective}${wordDirectives.directiveText}\n\nPoint of view: ${povCharacter || pov}.
Target Maturity Rating: ${maturityRating}.
Task: Draft exactly ${numVariations} distinct narrative scene variations based on this scene request:
"${prompt}"

CRITICAL INSTRUCTION FOR MULTIPLE SCENE VARIATIONS:
- Each variation must be a complete, immersive novel scene exploring a DIFFERENT dramatic choice, emotional trajectory, character tension angle, or pacing nuance for this chapter.
- Strictly adhere to the length directive above for EACH variation.
- Variation 1 might lean into direct confrontation & raw dialogue chemistry; Variation 2 might emphasize slow-burn hesitation & sensory subtext; Variation 3 might escalate external danger or secrets; etc.
- Strictly adhere to the ${maturityRating} maturity guidance for all variations.
- Seamlessly honor the chapter's goal, stakes, notes, and characters.
- Format your response strictly using these delimiters so the author can switch between variations:
=== SCENE_VARIATION_1 ===
[Option 1 Subtitle / Angle]
(Full narrative prose for Variation 1)

=== SCENE_VARIATION_2 ===
[Option 2 Subtitle / Angle]
(Full narrative prose for Variation 2)${numVariations >= 3 ? `\n\n=== SCENE_VARIATION_3 ===\n[Option 3 Subtitle / Angle]\n(Full narrative prose for Variation 3)` : ''}${numVariations >= 4 ? `\n\n=== SCENE_VARIATION_4 ===\n[Option 4 Subtitle / Angle]\n(Full narrative prose for Variation 4)` : ''}${numVariations >= 5 ? `\n\n=== SCENE_VARIATION_5 ===\n[Option 5 Subtitle / Angle]\n(Full narrative prose for Variation 5)` : ''}`;
      } else {
        userPrompt = `${contextBlock}${maturityBlock}${deepComprehensionDirective}${wordDirectives.directiveText}\n\nPoint of view: ${povCharacter || pov}.
Target Maturity Rating: ${maturityRating}.
Task: Draft a complete, immersive novel scene based on this beat: "${prompt}".
Emphasize emotional stakes, sensory immersion, character chemistry, and visceral tone matching the ${maturityRating} tier.
Adhere strictly to the word count directive specified above.`;
      }
    } else if (action === 'sensory_expand') {
      userPrompt = `${contextBlock}${maturityBlock}${wordDirectives.directiveText}\n\nTarget Maturity Rating: ${maturityRating}.
Task: Take the scene above and expand it with deep sensory immersion (scents, textures, ambient audio, visceral physical reactions, lighting, and visceral atmosphere) matching the ${style} tone and ${maturityRating} rating.`;
    } else if (action === 'dialogue_intensify') {
      userPrompt = `${contextBlock}${maturityBlock}${wordDirectives.directiveText}\n\nTarget Maturity Rating: ${maturityRating}.
Task: Elevate the dialogue exchange in the scene above. Inject charged subtext, sharp back-and-forth rhythm, intense chemistry, and expressive physical actions between lines matching the ${maturityRating} rating.`;
    } else {
      userPrompt = `${contextBlock}${maturityBlock}${wordDirectives.directiveText}\n\n${prompt}`;
    }

    let rawText: string;
    if (isClaudeModel(model)) {
      rawText = await generateWithClaude({
        apiKey: req.headers['x-claude-api-key'] || '',
        model,
        system: systemInstruction,
        prompt: userPrompt,
      });
    } else {
      const response = await getAiClient(req).models.generateContent({
        model: resolveModel(model),
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.9,
          maxOutputTokens: 24000,
          safetySettings: defaultSafetySettings,
        },
      });
      rawText = response.text || '';
    }
    if (!rawText.trim()) {
      return res.status(502).json({ error: 'EMPTY_MODEL_RESPONSE' });
    }
    let scenes: string[] = [];

    if (/=== SCENE_VARIATION_\d+ ===/i.test(rawText)) {
      const parts = rawText.split(/=== SCENE_VARIATION_\d+ ===/i);
      // If the text starts with the delimiter, all non-empty parts are variations.
      // If it has preamble before the first delimiter, drop parts[0].
      const startIndex = rawText.trim().startsWith('=== SCENE_VARIATION_') ? 0 : 1;
      scenes = parts
        .slice(startIndex)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    }

    if (scenes.length === 0) {
      scenes = [rawText.trim()];
    }

    res.json({
      text: scenes[0] || rawText,
      scenes,
    });
  } catch (error: any) {
    console.error('Error generating prose:', error);
    res.status(500).json({ error: error.message || 'Failed to generate prose' });
  }
});

// 1b. Scene Gen step 2: a second model reads the drafted scene, then upgrades / edits / extends it
app.post('/api/refine-scene', async (req, res) => {
  try {
    const {
      model,
      sceneText,
      instruction,
      context,
      genre = 'Dark Fantasy / Romance',
      style = 'Sensual & Visceral',
      maturityRating = '18+',
      activeCharacters = [],
      pov = 'Third Person Limited',
      chapterTitle,
      chapterSummary,
      chapterNotes,
      chapterGoal,
      ongoingEvent,
      adjustmentTags,
      chapterLore,
      storySynopsis,
      storyTitle,
      storyNotes,
      storyCustomNotes,
      relationshipsContext,
      chaptersContinuity,
    } = req.body;

    if (!sceneText || !String(sceneText).trim()) {
      return res.status(400).json({ error: 'sceneText is required' });
    }
    if (!instruction || !String(instruction).trim()) {
      return res.status(400).json({ error: 'instruction is required' });
    }

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre);
    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis,
      storyNotes,
      storyCustomNotes,
      relationshipsContext,
      genre,
      pov,
      chaptersContinuity,
      chapterTitle,
      chapterSummary,
      chapterNotes,
      chapterGoal,
      ongoingEvent,
      adjustmentTags,
      allCharacters: Array.isArray(activeCharacters) ? activeCharacters : [],
      chapterLore: Array.isArray(chapterLore) ? chapterLore : [],
      priorContext: context,
    });
    const maturityBlock = getMaturityPromptDirective(maturityRating);

    // Only steer length when the author asked for a number; the default scene length must not shrink a long draft.
    const length = analyzeWordCountDirectives(String(instruction), maturityRating);
    const lengthBlock = length.requestedCount ? `${length.directiveText}\n\n` : '';

    const userPrompt = `${contextBlock}${maturityBlock}${lengthBlock}
=== DRAFT SCENE FROM STEP 1 (written by another model) ===
${String(sceneText).trim()}
=== END OF DRAFT SCENE ===

STEP 2 — YOU ARE THE SECOND WRITER ON THIS SCENE.
1. Read the draft scene above closely and keep all of it in mind: events and their order, who is present, what each character said and did, voice, tone, and every canon detail from the story setup.
2. Then carry out the author's request for this pass:
"""
${String(instruction).trim()}
"""

RULES:
- Stay consistent with the draft and the story setup unless the author's request explicitly changes something.
- Return the COMPLETE scene after your work — the whole text, not only the parts you changed.
- If asked to lengthen or continue, keep what is already there and grow it seamlessly (deeper beats, dialogue, sensory detail, or new events that follow naturally), never a summary.
- Write in the same language as the draft scene.
- Target Maturity Rating: ${maturityRating}. Point of view: ${pov}.
- Output finished prose only: no preamble, no notes, no headings like "Revised version", no commentary about what you changed.`;

    let text: string;
    if (isClaudeModel(model)) {
      text = await generateWithClaude({
        apiKey: req.headers['x-claude-api-key'] || '',
        model,
        system: systemInstruction,
        prompt: userPrompt,
      });
    } else {
      const response = await getAiClient(req).models.generateContent({
        model: resolveModel(model),
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.85,
          maxOutputTokens: 24000,
          safetySettings: defaultSafetySettings,
        },
      });
      text = (response.text || '').trim();
    }

    if (!text) {
      return res.status(502).json({ error: 'EMPTY_MODEL_RESPONSE' });
    }
    res.json({ text });
  } catch (error: any) {
    console.error('Error refining scene:', error);
    res.status(500).json({ error: error.message || 'Failed to refine scene' });
  }
});

// Runs a small reading task (scan / extract) on whichever provider the chosen model belongs to.
async function runReadingTask(
  req: ApiRequest,
  options: { model: unknown; system: string; prompt: string; json?: boolean }
): Promise<string> {
  const { model, system, prompt, json } = options;
  if (isClaudeModel(model)) {
    return generateWithClaude({ apiKey: req.headers['x-claude-api-key'] || '', model, system, prompt });
  }
  const response = await getAiClient(req).models.generateContent({
    model: resolveModel(model),
    contents: prompt,
    config: {
      systemInstruction: system,
      temperature: 0.2,
      maxOutputTokens: 6000,
      safetySettings: defaultSafetySettings,
      ...(json ? { responseMimeType: 'application/json' } : {}),
    },
  });
  return (response.text || '').trim();
}

/** Pulls the first JSON array out of a model reply (models sometimes wrap it in a code fence or a sentence). */
function parseJsonArray(text: string): any[] {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end <= start) return [];
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// 1c. Story memory: read one finished chapter and write down what a later chapter must remember
app.post('/api/scan-chapter', async (req, res) => {
  try {
    const { model, storyTitle, chapterTitle, chapterNumber, chapterText, characterNames = [] } = req.body;
    if (!chapterText || !String(chapterText).trim()) {
      return res.status(400).json({ error: 'chapterText is required' });
    }

    const system = `You are the continuity editor of a novel. You read a chapter and write the factual record that the author of a LATER chapter needs so that nothing established here is forgotten or contradicted. You only record what the text actually says; you never invent, judge, soften or censor. Write in the same language as the chapter.`;

    const prompt = `STORY: "${storyTitle || ''}"
CHAPTER ${chapterNumber || ''}: "${chapterTitle || ''}"
KNOWN CHARACTERS (from the story setup): ${Array.isArray(characterNames) && characterNames.length > 0 ? characterNames.join(', ') : '(none listed)'}

=== CHAPTER TEXT ===
${String(chapterText).trim()}
=== END OF CHAPTER TEXT ===

Write the CONTINUITY RECORD of this chapter, at most about 350 words, using exactly these headings (skip a heading only if the chapter has nothing for it):

DIỄN BIẾN: the events in order, one short line each.
TRẠNG THÁI CUỐI CHƯƠNG: for every character who appears — where they are, physical condition, emotional state, what they now know or want, and anything about them that CHANGED in this chapter (injuries, decisions, new belongings, new status).
QUAN HỆ THAY ĐỔI: how relationships shifted (closer, hostile, promises, betrayals, intimacy, forms of address that changed).
NHÂN VẬT / ĐỊA ĐIỂM / VẬT MỚI: anyone or anything introduced here, with the key facts given.
BÍ MẬT & THÔNG TIN: what was revealed, to whom, and what is still hidden from whom.
TÌNH TIẾT CÒN BỎ NGỎ: unresolved threads, promises, threats, questions a later chapter should pick up.
THỜI GIAN & ĐỊA ĐIỂM KẾT CHƯƠNG: when and where the chapter ends, and the very last situation.

Output only the record: no introduction, no commentary.`;

    const digest = await runReadingTask(req, { model, system, prompt });
    if (!digest) {
      return res.status(502).json({ error: 'EMPTY_MODEL_RESPONSE' });
    }
    res.json({ digest });
  } catch (error: any) {
    console.error('Error scanning chapter:', error);
    res.status(500).json({ error: error.message || 'Failed to scan chapter' });
  }
});

// 1d. "AI adds information": find characters the chapter builds that the author has not set up yet
app.post('/api/extract-characters', async (req, res) => {
  try {
    const { model, storyTitle, chapterTitle, chapterText, knownCharacters = [] } = req.body;
    if (!chapterText || !String(chapterText).trim()) {
      return res.status(400).json({ error: 'chapterText is required' });
    }

    const known = Array.isArray(knownCharacters)
      ? knownCharacters.filter((n) => typeof n === 'string' && n.trim())
      : [];

    const system = `You are a story-bible assistant. You read a chapter of a novel and list the characters it establishes that are missing from the author's character list. You only report what the text itself supports; you never invent details. Reply with JSON only.`;

    const prompt = `STORY: "${storyTitle || ''}"
CHAPTER: "${chapterTitle || ''}"
CHARACTERS THE AUTHOR HAS ALREADY SET UP (do NOT return these, including under nicknames, titles or forms of address that clearly point to them):
${known.length > 0 ? known.map((n) => `- ${n}`).join('\n') : '(none)'}

=== CHAPTER TEXT ===
${String(chapterText).trim()}
=== END OF CHAPTER TEXT ===

Find every NEW character in this chapter: a person (or being) who acts, speaks, or is described concretely enough to matter later, and who is not in the list above. Skip nameless background figures with no described trait or role (a passer-by, "the crowd").

Return a JSON array. Each item:
{
  "name": "the name used in the text, or a short label such as 'Ông chủ quán' when no name is given",
  "role": "one of: Protagonist, Antagonist, Love Interest, Rival, Deuteragonist, Supporting",
  "gender": "as stated or clearly implied, else empty string",
  "age": "as stated or clearly implied (e.g. 'khoảng 40'), else empty string",
  "appearance": "physical description given in the text, else empty string",
  "traits": "personality, manner and way of speaking shown in the text",
  "storyRole": "what this character does in the chapter and how they relate to the known characters",
  "notes": ["other concrete facts the text establishes: belongings, job, secrets, promises, what they know"]
}

Write every value in the same language as the chapter (keep "role" as one of the English values). If there are no new characters, return [].`;

    const raw = await runReadingTask(req, { model, system, prompt, json: true });
    const characters = parseJsonArray(raw)
      .filter((c) => c && typeof c.name === 'string' && c.name.trim())
      .map((c) => ({
        name: String(c.name).trim(),
        role: typeof c.role === 'string' ? c.role.trim() : 'Supporting',
        gender: typeof c.gender === 'string' ? c.gender.trim() : '',
        age: typeof c.age === 'string' || typeof c.age === 'number' ? String(c.age).trim() : '',
        appearance: typeof c.appearance === 'string' ? c.appearance.trim() : '',
        traits: typeof c.traits === 'string' ? c.traits.trim() : '',
        storyRole: typeof c.storyRole === 'string' ? c.storyRole.trim() : '',
        notes: Array.isArray(c.notes) ? c.notes.filter((n: unknown) => typeof n === 'string' && n.trim()).map((n: string) => n.trim()) : [],
      }));
    res.json({ characters });
  } catch (error: any) {
    console.error('Error extracting characters:', error);
    res.status(500).json({ error: error.message || 'Failed to extract characters' });
  }
});

// 2. Transform / Morph Selected Prose
app.post('/api/transform-prose', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      selectedText,
      targetStyle,
      maturityRating = '18+',
      genre = 'Fiction',
      instruction = '',
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      storyTitle,
      storySynopsis,
      chapterTitle,
      act,
      chapterNotes,
      chapterGoal,
      povCharacter,
      chaptersContinuity,
      surroundingContext,
      activeCharacters = [],
    } = req.body;

    if (!selectedText) {
      return res.status(400).json({ error: 'selectedText is required' });
    }

    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis,
      genre,
      pov: povCharacter,
      chaptersContinuity,
      chapterTitle,
      act,
      povCharacter,
      chapterNotes,
      chapterGoal,
      allCharacters: activeCharacters,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      priorContext: surroundingContext,
    });

    const maturityBlock = getMaturityPromptDirective(maturityRating);

    const systemInstruction = `You are a premier prose stylist and master fiction author. You rewrite and enhance manuscript excerpts to match a specific genre, tone, and adult/mature rating tier.
Maintain the core narrative events, but completely elevate the sensory fidelity, cadence, dialogue, and atmospheric immersion.
${buildSystemInstruction(maturityRating, targetStyle, genre, styleTraining)}`;

    const prompt = `${contextBlock}${maturityBlock}Rewrite the following excerpt in the "${targetStyle}" style (Maturity Rating: ${maturityRating}).
${instruction ? `Specific Instruction / Direction: ${instruction}\n` : ''}

Original Excerpt:
"""
${selectedText}
"""

CRITICAL CRAFT & CONTINUITY DIRECTIVE:
- Review the story settings and chapter context above. Ensure the characters' voices, physical states, relationship dynamics, and ${maturityRating} maturity tone are strictly preserved and deepened.
- Return only the rewritten prose, ready to drop seamlessly into the chapter.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.85,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error transforming prose:', error);
    res.status(500).json({ error: error.message || 'Failed to transform prose' });
  }
});

// 3. Brainstorm Plot Twists & "What Happens Next?"
app.post('/api/brainstorm-beats', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      storySummary,
      currentChapterText,
      maturityRating = '18+',
      genre = 'Dark Romance',
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      storyTitle,
      chapterTitle,
      act,
      chapterNotes,
      chapterGoal,
      ongoingEvent,
      povCharacter,
      activeCharacters = [],
      chaptersContinuity,
    } = req.body;

    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis: storySummary,
      genre,
      pov: povCharacter,
      chaptersContinuity,
      chapterTitle,
      act,
      povCharacter,
      chapterNotes,
      chapterGoal,
      ongoingEvent,
      allCharacters: activeCharacters,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      priorContext: currentChapterText ? currentChapterText.slice(-2000) : '',
    });

    const maturityBlock = getMaturityPromptDirective(maturityRating);

    const prompt = `${contextBlock}${maturityBlock}Based on the deep story and chapter context above, brainstorm 4 distinct, compelling "What Happens Next?" directions or shocking plot twists matching the ${maturityRating} maturity tier.

Provide 4 diverse possibilities:
1. High Tension / Passionate Climax (vulnerable, intense dynamic${maturityRating === '21+' ? ', raw uncensored erotic escalation, detailed sexual intimacy, or intense physical obsession' : maturityRating === '18+' ? ', steamy romance, high-heat intimacy and passionate connection' : ''})
2. Danger & Escalation (unexpected threat, betrayal, or ambush)
3. Psychological Revelation (a secret exposed, motive revealed, or emotional breakthrough)
4. Unpredictable Twist (a shocking turn that recontextualizes the current situation)

Format each choice with:
- Title
- The Hook (1-2 punchy sentences)
- The Consequence (how this pushes the characters into deeper trouble or intimacy)`;

    const systemInstruction = buildSystemInstruction(maturityRating, 'Sensual & Visceral', genre, styleTraining);

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 1.0,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error brainstorming beats:', error);
    res.status(500).json({ error: error.message || 'Failed to brainstorm beats' });
  }
});

// 4. Character Dialogue Polish
app.post('/api/polish-dialogue', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      rawDialogue,
      speakerName,
      speakerPersona,
      listenerName,
      listenerPersona,
      mood,
      maturityRating = '18+',
      uploadedContext,
      uploadedFileName,
      styleTraining,
      storyTitle,
      chapterTitle,
      act,
      chapterNotes,
      chapterGoal,
    } = req.body;

    const fileBible = buildUploadedBibleContext(uploadedContext, uploadedFileName);
    const styleTrainingBlock = buildStyleTrainingContext(styleTraining);
    const maturityBlock = getMaturityPromptDirective(maturityRating);
    const storyContext = storyTitle ? `MANUSCRIPT: "${storyTitle}"\n` : '';
    const chapterContext = chapterTitle ? `ACTIVE CHAPTER: "${chapterTitle}"${act ? ` (${act})` : ''}\n${chapterGoal ? `CHAPTER GOAL: ${chapterGoal}\n` : ''}${chapterNotes ? `CHAPTER NOTES: ${chapterNotes}\n` : ''}\n` : '';

    const prompt = `${styleTrainingBlock}${fileBible}${storyContext}${chapterContext}${maturityBlock}Refine this dialogue exchange between ${speakerName} and ${listenerName}.
Speaker (${speakerName}): ${speakerPersona}
Listener (${listenerName}): ${listenerPersona}
Tone / Dynamic: ${mood || 'Charged, intense, guarded subtext'}
Rating: ${maturityRating}

Original Dialogue Draft:
"""
${rawDialogue}
"""

Task: Elevate this into unforgettable fiction dialogue matching the ${maturityRating} maturity tier. Incorporate micro-actions, tactile glances, breathing, tone shifts, and pregnant pauses. Make their chemistry and subtext jump off the page.`;

    const systemInstruction = buildSystemInstruction(maturityRating, 'Sensual & Visceral', 'Fiction', styleTraining);

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.9,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error polishing dialogue:', error);
    res.status(500).json({ error: error.message || 'Failed to polish dialogue' });
  }
});


// 5. Manuscript Critique & Pacing Doctor
app.post('/api/critique-chapter', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const { chapterText, targetGenre, targetStyle, maturityRating = '18+', uploadedContext, uploadedFileName, fileLibrary, styleTraining } = req.body;

    if (!chapterText || chapterText.length < 50) {
      return res.status(400).json({ error: 'Chapter text is too short to critique' });
    }

    const fileBible = buildUploadedBibleContext(uploadedContext, uploadedFileName, fileLibrary);
    const styleTrainingBlock = buildStyleTrainingContext(styleTraining);
    const maturityBlock = getMaturityPromptDirective(maturityRating);

    const prompt = `${styleTrainingBlock}${fileBible}${maturityBlock}You are a high-level fiction editor reviewing a chapter in the ${targetGenre} genre (${targetStyle} style, rated ${maturityRating}).
Chapter excerpt:
"""
${chapterText.slice(0, 4500)}
"""

Provide a concise, constructive editorial breakdown evaluating the manuscript strictly according to the ${maturityRating} maturity rating tier:
1. Sensory & Atmospheric Impact: Is the setting alive? How is the atmospheric mood and physical/sensual heat?
2. Pacing & Tension Curve: Does it lag or rush? Where is the emotional or climactic peak?
3. Dialogue & Subtext: Are character voices distinct? Does the chemistry land?
4. "Show vs. Tell" Opportunities: Point out 1-2 lines that could be more visceral or evocative.
5. Rating & Heat Alignment (${maturityRating}): Does the scene deliver on the expectations of the ${maturityRating} tier?
6. Overall Verdict & Polish Recommendation: The single biggest upgrade the author can make right now.`;

    const systemInstruction = `You are a high-level fiction editor and master narrative stylist.
${styleTrainingBlock}
${buildSystemInstruction(maturityRating, targetStyle, targetGenre, styleTraining)}
Evaluate the author's chapter with direct attention to their chosen tone, pacing, craft principles, and maturity tier.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error critiquing chapter:', error);
    res.status(500).json({ error: error.message || 'Failed to critique chapter' });
  }
});

// 6. AI Adjust Chapter Length (+/- 10%, 30%, 50%, 100%)
app.post('/api/adjust-chapter-length', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      chapterContent,
      direction = 'increase', // 'increase' | 'decrease'
      percentage = 30, // 10, 30, 50, 100
      genre = 'Fiction',
      style = 'Literary Introspective',
      maturityRating = '18+',
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      storyTitle,
      storySynopsis,
      chapterTitle,
      act,
      chapterSummary,
      chapterNotes,
      chapterGoal,
      povCharacter,
      ongoingEvent,
      adjustmentTags,
      activeCharacters = [],
      chapterAdjust,
      chaptersContinuity,
      notableEvents,
    } = req.body;

    if (!chapterContent || chapterContent.trim().length < 10) {
      return res.status(400).json({ error: 'Chapter content is too short to adjust' });
    }

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre, styleTraining);

    // Merge active characters with any chapter-scoped new characters
    const allCharacters = [...activeCharacters];
    const newChars = chapterAdjust?.newCharacters || [];
    if (Array.isArray(newChars)) {
      newChars.forEach((nc: any) => {
        if (!allCharacters.some((c) => c.name === nc.name)) {
          allCharacters.push(nc);
        }
      });
    }

    const effectiveNotes = chapterNotes || chapterAdjust?.chapterNotes;
    const effectiveGoal = chapterGoal || chapterAdjust?.chapterGoal;
    const effectiveOngoing = ongoingEvent || chapterAdjust?.ongoingEvent;
    const effectiveTags = adjustmentTags || chapterAdjust?.adjustmentTags;

    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis,
      genre,
      pov: povCharacter,
      chaptersContinuity,
      chapterTitle,
      act,
      chapterSummary,
      povCharacter,
      chapterNotes: effectiveNotes,
      chapterGoal: effectiveGoal,
      ongoingEvent: effectiveOngoing,
      adjustmentTags: effectiveTags,
      allCharacters,
      notableEvents,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
    });

    const maturityBlock = getMaturityPromptDirective(maturityRating);

    let instruction = '';
    if (direction === 'increase') {
      instruction = `TASK: EXPAND AND INCREASE CHAPTER PROSE LENGTH BY APPROXIMATELY +${percentage}%.
- KIỂM TRA & RÀ SOÁT TÍNH LIÊN KẾT: Trước khi mở rộng, rà soát toàn bộ thiết lập truyện, thiết lập chương, ghi chú và các chương trước ở trên để đảm bảo các cảnh, chi tiết, đoạn hội thoại hoặc độc thoại nội tâm được bổ sung hoàn toàn khớp với mạch truyện, không quên tình huống trước đó hay tạo mâu thuẫn.
- Weave in rich sensory details (textures, sounds, scents, temperatures, physical micro-reactions, atmospheric lighting).
- Deepen the character's internal monologue, emotional stakes, subtext, and pacing.
- Expand dialogue with nuanced pauses, tactile reactions, and authentic character cadence.
- Preserve and expand all mature, sensual, and visceral scenes adhering strictly to the ${maturityRating} maturity rating tier (${maturityRating === '21+' ? 'miêu tả trực diện trần trụi cảnh tình dục, không che, đụ chịch chi tiết, cặc lồn, tinh trùng, dâm thủy, va chạm da thịt cực khoái' : maturityRating === '18+' ? 'nồng nhiệt, gợi cảm cao độ, va chạm da thịt đầy đam mê' : ''}).
- Do NOT add vacuous fluff or repetitive filler. Every added sentence must heighten the depth and prose quality.
- Strictly adhere to the story world, uploaded document lore, and preserve all existing plot events.`;
    } else {
      instruction = `TASK: CONDENSE AND DECREASE CHAPTER PROSE LENGTH BY APPROXIMATELY -${percentage}%.
- Tighten the prose rhythm by trimming repetitive exposition, redundant phrases, and narrative bloat.
- Make dialogue sharper, punchier, and kinetic while preserving character chemistry.
- Retain all core narrative beats, character actions, emotional milestones, continuity, and ${maturityRating} maturity intensity.
- Keep the writing immersive and vivid while making the pacing tighter and faster.`;
    }

    const userPrompt = `${contextBlock}${maturityBlock}${instruction}

ORIGINAL CHAPTER MANUSCRIPT:
"""
${chapterContent}
"""

Return only the complete adjusted chapter prose, ready to paste directly into the manuscript.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.85,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error adjusting chapter length:', error);
    res.status(500).json({ error: error.message || 'Failed to adjust chapter length' });
  }
});

// 7. AI Custom Tag Write (/tag idea /tag/)
app.post('/api/ai-tag-write', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      tagName,
      tagDescription,
      userIdea,
      surroundingContext = '',
      maturityRating = '18+',
      style = 'Sensual & Steamy Romance',
      genre = 'Fiction',
      pov = 'Third Person Limited',
      chapterAdjust,
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      storyTitle,
      storySynopsis,
      chapterTitle,
      act,
      chapterNotes,
      chapterGoal,
      povCharacter,
      ongoingEvent,
      chaptersContinuity,
      styleTraining,
    } = req.body;

    if (!userIdea || !userIdea.trim()) {
      return res.status(400).json({ error: 'No idea provided inside tag' });
    }

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre, styleTraining);
    const effectiveNotes = chapterNotes || chapterAdjust?.chapterNotes;
    const effectiveGoal = chapterGoal || chapterAdjust?.chapterGoal;
    const effectiveOngoing = ongoingEvent || chapterAdjust?.ongoingEvent;
    const effectiveTags = chapterAdjust?.adjustmentTags;

    const contextBlock = buildContinuityAndMemoryBlock({
      storyTitle,
      storySynopsis,
      genre,
      pov: povCharacter || pov,
      chaptersContinuity,
      chapterTitle,
      act,
      povCharacter,
      chapterNotes: effectiveNotes,
      chapterGoal: effectiveGoal,
      ongoingEvent: effectiveOngoing,
      adjustmentTags: effectiveTags,
      allCharacters: chapterAdjust?.newCharacters || [],
      uploadedContext,
      uploadedFileName,
      fileLibrary,
      styleTraining,
      priorContext: surroundingContext.slice(-1500),
    });

    const maturityBlock = getMaturityPromptDirective(maturityRating);

    const prompt = `${contextBlock}${maturityBlock}Point of View: ${povCharacter || pov}.
Target Style: ${style}.
Maturity Rating: ${maturityRating}.

RECENT SURROUNDING MANUSCRIPT CONTEXT:
"""
${surroundingContext.slice(-1500)}
"""

AI TAG DIRECTIVE [/${tagName}/]:
"${tagDescription || 'Expand this idea into rich, evocative prose.'}"

AUTHOR'S RAW IDEA:
"${userIdea.trim()}"

TASK:
Write the prose for this scene directly expanding the author's raw idea according to the AI tag directive [/${tagName}/] and strictly matching the ${maturityRating} maturity rating tier.
Weave in authentic character actions, sensory details, and natural pacing.
Do NOT include preamble, quotes around the entire response, commentary, or markdown code fences. Return ONLY the finished story prose ready to insert directly into the manuscript.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.88,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({
      text: response.text?.trim() || '',
    });
  } catch (error: any) {
    console.error('Error executing AI tag write:', error);
    res.status(500).json({ error: error.message || 'Failed to process AI tag' });
  }
});

// 7. Extract Uploaded Story Document (Word docx/doc, PDF, TXT, MD, RTF, Images)
app.post('/api/parse-story-file', async (req, res) => {
  try {
    const { fileBase64, mimeType, fileName, textContent } = req.body;

    let extractedText = textContent || '';
    const lowerName = (fileName || '').toLowerCase();
    const isImage = Boolean(
      lowerName.match(/\.(png|jpe?g|webp|gif|bmp|svg)$/) ||
      mimeType?.startsWith('image/')
    );

    if (fileBase64 && !extractedText) {
      const buffer = base64ToBytes(fileBase64);

      if (isImage) {
        // Image multimedia processing using Gemini Vision
        try {
          const ai = getAiClient(req);
          const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: [
              {
                inlineData: {
                  mimeType: mimeType || 'image/jpeg',
                  data: fileBase64,
                },
              },
              {
                text: 'You are analyzing an image file uploaded for a creative fiction novel or story bible. Analyze and describe all details: 1. Transcribe verbatim any readable text, notes, character sheets, labels, maps, or dialogue in the image. 2. Describe depicted characters (physical appearance, clothing, weapons, expressions, aura), locations (architecture, atmosphere, geography), artifacts, or diagrams in rich sensory detail for the author to use as writing reference. Return clear, concise markdown notes.',
              },
            ],
          });
          extractedText = response.text?.trim() || 'Visual reference image uploaded.';
        } catch (imgErr: any) {
          console.warn('Image analysis notice:', imgErr);
          extractedText = `Visual reference file: ${fileName}`;
        }
      } else if (
        lowerName.endsWith('.docx') ||
        lowerName.endsWith('.doc') ||
        mimeType?.includes('word') ||
        mimeType?.includes('officedocument')
      ) {
        // Word documents (.docx or .doc)
        try {
          const mammoth = (await import('mammoth/mammoth.browser')).default;
          const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
          const mammothResult = await mammoth.extractRawText({ arrayBuffer });
          extractedText = mammothResult.value;
        } catch (wordErr: any) {
          console.warn('Mammoth extraction notice:', wordErr);
          extractedText = bytesToUtf8(buffer);
        }
      } else if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
        // PDF documents
        try {
          extractedText = await extractPdfText(buffer.slice());
        } catch (pdfErr: any) {
          console.warn('PDF parse notice:', pdfErr);
          extractedText = bytesToUtf8(buffer);
        }
      } else {
        // Plain text / markdown / rtf fallback
        extractedText = bytesToUtf8(buffer);
      }
    }

    if (!extractedText || !extractedText.trim()) {
      return res.status(400).json({ error: 'Could not extract text from file or file is empty' });
    }

    const cleanText = extractedText.trim();
    const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

    res.json({
      fileName: fileName || 'Uploaded Document',
      rawText: cleanText,
      fullContextSummary: cleanText,
      charCount: cleanText.length,
      wordCount,
      isImage,
    });
  } catch (error: any) {
    console.error('Error extracting story file:', error);
    res.status(500).json({ error: error.message || 'Failed to extract text from file' });
  }
});

// 7.1. Extract Story Knowledge (Characters, Lore, Story & Chapter Setup) from File Library
app.post('/api/extract-story-knowledge', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      files = [],
      storyTitle = '',
      genre = 'Fiction',
      maturityRating = '18+',
    } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: 'No files provided to scan and filter information.' });
    }

    // Build multimodal contents
    const contents: any[] = [];
    let aggregatedText = '';

    files.forEach((file: any, index: number) => {
      const isImg = file.type === 'image' || file.mimeType?.startsWith('image/');
      if (isImg && file.imageDataUrl && typeof file.imageDataUrl === 'string' && file.imageDataUrl.includes(',')) {
        try {
          const base64Data = file.imageDataUrl.split(',')[1];
          const mime = file.mimeType || 'image/jpeg';
          contents.push({
            inlineData: {
              mimeType: mime,
              data: base64Data,
            },
          });
        } catch (e) {
          // ignore bad base64
        }
      }

      aggregatedText += `\n\n=== REPOSITORY FILE ${index + 1}: "${file.name}" (${(file.type || 'DOCUMENT').toUpperCase()}) ===\n`;
      if (file.extractedText && file.extractedText.trim()) {
        aggregatedText += file.extractedText.trim() + '\n';
      }
      if (file.imageDescription && file.imageDescription.trim()) {
        aggregatedText += `[Visual Description & Notes]: ${file.imageDescription.trim()}\n`;
      }
    });

    const promptText = `You are a master story architect, fiction editor, and worldbuilder.
The author has uploaded the files above into their story multimedia library for "${storyTitle || 'Creative Fiction Project'}" (Genre: ${genre}, Maturity: ${maturityRating}).

YOUR MISSION:
Carefully scan the entire contents of all uploaded documents and image references.
Identify, filter, and extract all structured story information into clean, complete JSON adhering to the exact schema below.

CATEGORIES TO EXTRACT:
1. "characters": List of all characters identified, described, or depicted.
   - "name": Full name or alias
   - "gender": Gender if known (or empty string)
   - "age": Age or apparent age (or empty string)
   - "role": One of "Protagonist", "Antagonist", "Love Interest", "Rival", "Deuteragonist", "Supporting"
   - "physicalDescription": Hair, eyes, build, clothing, scars, distinguishing visual features
   - "traits": Core personality, temperament, habits, moral code
   - "motivation": Driving goals, desires, what they fight or yearn for
   - "flawOrSecret": Weakness, trauma, dark secret, or hidden agenda
   - "voiceTone": Speech cadence, vocabulary style, emotional demeanor

2. "loreItems": List of all worldbuilding locations, factions, organizations, magic/technology, artifacts, and historical lore.
   - "title": Name of place, faction, item, or lore element
   - "category": Exactly one of "Location", "Faction", "Magic / Technology", "Artifact", "History / Lore"
   - "description": Comprehensive, vivid lore entry with atmospheric details, rules, significance, and history
   - "tags": Array of 1 to 3 concise tags (e.g. ["Citadel", "Capital", "Forbidden"])

3. "storyOverview":
   - "titleSuggestion": Title found in or suggested by the files
   - "synopsis": 2-4 sentences summarizing premise, inciting incident, and central stakes
   - "notableEvents": Key timeline events, turning points, or backstory lore
   - "genre": Detected or affirmed genre

4. "chapterSetup":
   - "chapterTitle": Suggested title for a scene or chapter described in the documents
   - "chapterGoal": Clear immediate objective or conflict
   - "chapterNotes": Key scene directions, sensory cues, or emotional beats
   - "ongoingEvent": Persistent active condition or ongoing crisis
   - "notableEvent": Climax or pivotal revelation
   - "suggestedTags": Array of 2-5 relevant tags (e.g. ["action", "tension", "steamy", "mystery", "dialogue"])

ALL OUTPUT MUST BE PURE JSON (no markdown fences, no explanatory chat):
{
  "characters": [...],
  "loreItems": [...],
  "storyOverview": {
    "titleSuggestion": "...",
    "synopsis": "...",
    "notableEvents": "...",
    "genre": "..."
  },
  "chapterSetup": {
    "chapterTitle": "...",
    "chapterGoal": "...",
    "chapterNotes": "...",
    "ongoingEvent": "...",
    "notableEvent": "...",
    "suggestedTags": ["..."]
  }
}

ALL EXTRACTED INFORMATION MUST BE WRITTEN IN THE SAME PRIMARY LANGUAGE AS THE UPLOADED FILES (e.g. Vietnamese if files are in Vietnamese, English if in English).`;

    contents.push({ text: `REPOSITORY FILES CONTENTS:\n${aggregatedText.slice(0, 45000)}\n\n${promptText}` });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        safetySettings: defaultSafetySettings,
      },
    });

    let rawJson = response.text?.trim() || '{}';
    if (rawJson.startsWith('```json')) {
      rawJson = rawJson.replace(/^```json\s*/, '').replace(/```\s*$/, '');
    } else if (rawJson.startsWith('```')) {
      rawJson = rawJson.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }

    const parsedData = JSON.parse(rawJson);

    res.json({
      success: true,
      data: {
        characters: Array.isArray(parsedData.characters) ? parsedData.characters : [],
        loreItems: Array.isArray(parsedData.loreItems) ? parsedData.loreItems : [],
        storyOverview: parsedData.storyOverview || {},
        chapterSetup: parsedData.chapterSetup || {},
      },
    });
  } catch (error: any) {
    console.error('Error extracting story knowledge:', error);
    res.status(500).json({ error: error.message || 'Failed to extract story knowledge' });
  }
});

// 9. Ultimate World & Entity Builder (v1.1 Beta)
app.post('/api/ultimate-builder', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      buildType = 'character', // 'character' | 'world' | 'creature' | 'item' | 'terrain' | 'faction' | 'conflict'
      mode = 'idea', // 'idea' | 'complete'
      formData = {},
      linkedEntities = [],
      storyContext = {},
    } = req.body;

    const {
      storyTitle = '',
      genre = 'Fiction',
      synopsis = '',
      maturityRating = '18+',
      style = 'Literary Introspective',
      styleTraining,
    } = storyContext;

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre, styleTraining);
    const maturityBlock = getMaturityPromptDirective(maturityRating);

    // Cross-entity linking context
    let linkedContext = '';
    if (Array.isArray(linkedEntities) && linkedEntities.length > 0) {
      linkedContext = `=== LINKED STORY ENTITIES (KHẢ NĂNG LIÊN KẾT - CROSS-ENTITY BINDING) ===
[CRITICAL INSTRUCTION: The author has explicitly linked the following existing entities in the story to this new build. You MUST directly connect, bind, and weave relationships with these entities into the new element's backstory, physical possession, rivalries, geographic placement, or plot relevance]:
` + linkedEntities.map((ent: any) => `- [${(ent.type || 'Entity').toUpperCase()}] "${ent.name || ent.title}": ${ent.summary || ent.description || ''}`).join('\n') + '\n=== END LINKED ENTITIES ===\n\n';
    }

    const typeLabels: Record<string, string> = {
      character: 'Nhân Vật (Character Codex)',
      world: 'Thế Giới (Worldbuilding & Setting Lore)',
      creature: 'Sinh Vật (Creature / Bestiary)',
      item: 'Vật Phẩm / Bảo Vật (Item / Artifact)',
      terrain: 'Địa Hình (Terrain & Geography)',
      faction: 'Thế Lực / Bang Phái / Đế Chế (Faction & Power Hierarchy)',
      conflict: 'Mâu Thuẫn / Xung Đột (Core Conflict & Plot Tension)',
    };

    const targetCategoryMap: Record<string, string> = {
      character: formData.role || 'Protagonist',
      world: 'World',
      creature: 'Creature',
      item: 'Artifact',
      terrain: 'Terrain',
      faction: 'Faction',
      conflict: 'Conflict',
    };

    let specificSchemaInstruction = '';
    if (buildType === 'character') {
      specificSchemaInstruction = `OUTPUT FORMAT (STRICTLY FOR CHARACTER):
Return a valid JSON object with:
{
  "entityType": "character",
  "title": "Tên nhân vật",
  "category": "${formData.role || 'Protagonist'}",
  "summary": "1-2 câu tóm tắt cốt lõi về nhân vật, vai trò và bản sắc",
  "detailedDescription": "Bài văn xuôi khắc họa sâu sắc ngoại hình, tính cách, động cơ, bí mật nội tâm, giọng điệu thoại và mối quan hệ",
  "attributes": {
    "Tuổi tác": "${formData.age || '...'}",
    "Giới tính": "${formData.gender || '...'}",
    "Vai trò": "${formData.role || 'Protagonist'}",
    "Tính cách": "...",
    "Ngoại hình": "...",
    "Động cơ": "...",
    "Bí mật / Nhược điểm": "..."
  },
  "narrativeHooks": [
    "Hook 1: Tình huống đưa nhân vật vào mạch truyện chính",
    "Hook 2: Điểm xung đột hoặc mối quan hệ phức tạp"
  ],
  "characterData": {
    "name": "...",
    "role": "${formData.role || 'Protagonist'}",
    "gender": "${formData.gender || ''}",
    "age": "${formData.age || ''}",
    "appearance": "...",
    "traits": "...",
    "motivation": "...",
    "flawOrSecret": "...",
    "voiceTone": "...",
    "relationshipDynamics": "...",
    "customNotes": ${JSON.stringify(formData.customNotes || [])}
  }
}`;
    } else {
      specificSchemaInstruction = `OUTPUT FORMAT (STRICTLY FOR ${typeLabels[buildType].toUpperCase()} - TUYỆT ĐỐI KHÔNG TẠO THÀNH NHÂN VẬT):
Return a valid JSON object with:
{
  "entityType": "${buildType}",
  "title": "Tên chính xác của ${typeLabels[buildType]}",
  "category": "${targetCategoryMap[buildType]}",
  "summary": "1-2 câu tóm tắt cốt lõi về ${typeLabels[buildType]}",
  "detailedDescription": "Bài văn xuôi chuyên sâu, giàu hình tượng văn học mô tả toàn diện về nguồn gốc, cấu trúc, sức mạnh/đặc tính, quy tắc hoạt động và ý nghĩa đối với thế giới",
  "attributes": {
    /* Key-value attributes specifically relevant to ${buildType} */
  },
  "narrativeHooks": [
    "Hook 1: Cách tác giả đưa ${typeLabels[buildType]} vào diễn biến cốt truyện",
    "Hook 2: Bí mật / nguy cơ / bước ngoặt gắn liền với mục này"
  ],
  "customNotes": ${JSON.stringify(formData.customNotes || [])}
}
CRITICAL RULE: DO NOT generate a character! DO NOT return "characterData"! This is strictly a ${typeLabels[buildType]}.`;
    }

    const promptText = `TASK: ULTIMATE BUILDER (v1.1 Beta)
You are an elite fiction architect and master worldbuilder.
Construct a master-level, deeply immersive, multi-layered entry for: ${typeLabels[buildType]}.
CRITICAL REQUIREMENT: This entry MUST be strictly a ${typeLabels[buildType]}, NOT a character (unless buildType is 'character').

BUILD MODE: ${mode === 'idea' ? 'Ý TƯỞNG THÔ (AI hỗ trợ phát triển toàn diện từ phác thảo)' : 'THÔNG TIN HOÀN CHỈNH (AI nâng cấp, trau chuốt, làm sắc nét và nâng tầm chuyên sâu)'}
STORY CONTEXT:
${storyTitle ? `- Story Title: "${storyTitle}"\n` : ''}${genre ? `- Genre: ${genre}\n` : ''}${synopsis ? `- Synopsis: ${synopsis}\n` : ''}- Maturity Rating: ${maturityRating}
- Writing Style: ${style}

${linkedContext}${maturityBlock}INPUT DATA PROVIDED BY AUTHOR:
${JSON.stringify(formData, null, 2)}

${specificSchemaInstruction}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.85,
        responseMimeType: 'application/json',
        safetySettings: defaultSafetySettings,
      },
    });

    let rawJson = response.text?.trim() || '{}';
    if (rawJson.startsWith('```json')) {
      rawJson = rawJson.replace(/^```json\s*/, '').replace(/```\s*$/, '');
    } else if (rawJson.startsWith('```')) {
      rawJson = rawJson.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }

    const parsed = JSON.parse(rawJson);
    // Ensure entityType and category are always correct
    parsed.entityType = buildType;
    parsed.category = buildType === 'character' ? (parsed.characterData?.role || formData.role || 'Protagonist') : targetCategoryMap[buildType];
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Error in ultimate builder:', error);
    res.status(500).json({ error: error.message || 'Failed to build entity' });
  }
});

// 8. Interactive Test for Style Training & Directives
app.post('/api/test-style-training', async (req, res) => {
  try {
    const ai = getAiClient(req);
    const {
      styleTraining,
      testPrompt = 'A tense encounter where two rivals are forced to share a small shelter during a freezing storm.',
      genre = 'Fiction',
      maturityRating = '18+',
      style = 'Sensual & Visceral',
    } = req.body;

    const systemInstruction = buildSystemInstruction(maturityRating, style, genre, styleTraining);
    const styleTrainingBlock = buildStyleTrainingContext(styleTraining);
    const maturityBlock = getMaturityPromptDirective(maturityRating);

    const userPrompt = `${styleTrainingBlock}${maturityBlock}TEST SCENE PREMISE:
"${testPrompt}"

TASK:
Demonstrate the trained author voice and response directives adhering strictly to the ${maturityRating} maturity rating tier. Write 2-3 immersive, captivating fiction paragraphs strictly adhering to the author's persona, cadence, vocabulary preferences, taboo avoidance, and formatting guidelines. Return pure story prose.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.88,
        safetySettings: defaultSafetySettings,
      },
    });

    res.json({ text: response.text || '' });
  } catch (error: any) {
    console.error('Error testing style training:', error);
    res.status(500).json({ error: error.message || 'Failed to test style training' });
  }
});
