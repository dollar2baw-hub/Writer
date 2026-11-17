import React from 'react';
import {
  X,
  Download,
  FileText,
  Check,
  CheckSquare,
  Square,
  FileCode,
  BookOpen
} from 'lucide-react';
import { BookProject, Chapter, AppLanguage, AppThemeMode } from '../types/story';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } from 'docx';
import { useBackHandler } from '../native/backButton';
import { saveBlob } from '../native/saveFile';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called with a short message once the file has been stored on the device. */
  onExported?: (message: string) => void;
  currentBook?: BookProject;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  onExported,
  currentBook,
  lang,
  themeMode,
}) => {
  const isLight = themeMode === 'light';

  // Format selection: 'txt' | 'docx'
  const [format, setFormat] = React.useState<'txt' | 'docx'>('txt');

  // Selected chapters: array of chapter IDs
  const [selectedChapterIds, setSelectedChapterIds] = React.useState<string[]>([]);
  const [isExporting, setIsExporting] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);

  const chapters: Chapter[] = React.useMemo(() => {
    return currentBook?.chapters || [];
  }, [currentBook]);

  // When opened, select all chapters by default
  React.useEffect(() => {
    if (isOpen && chapters.length > 0) {
      setSelectedChapterIds(chapters.map((ch) => ch.id));
    }
  }, [isOpen, chapters]);

  useBackHandler(isOpen, onClose);

  if (!isOpen || !currentBook) return null;

  const toggleChapter = (chapterId: string) => {
    if (selectedChapterIds.includes(chapterId)) {
      setSelectedChapterIds(selectedChapterIds.filter((id) => id !== chapterId));
    } else {
      setSelectedChapterIds([...selectedChapterIds, chapterId]);
    }
  };

  const handleSelectAll = () => {
    setSelectedChapterIds(chapters.map((ch) => ch.id));
  };

  const handleDeselectAll = () => {
    setSelectedChapterIds([]);
  };

  const countWords = (text: string) => {
    const trimmed = text?.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  };

  // Selected chapters list in order
  const selectedChapters = chapters.filter((ch) => selectedChapterIds.includes(ch.id));

  const totalWords = selectedChapters.reduce(
    (acc, ch) => acc + countWords(ch.content || ''),
    0
  );

  const sanitizeFilename = (name: string) => {
    return (name || 'manuscript')
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim();
  };

  const handleDownload = async () => {
    if (selectedChapters.length === 0) return;

    setIsExporting(true);
    setExportError(null);
    try {
      let saved: { location?: string } = {};
      const baseFilename = sanitizeFilename(currentBook.title || 'truyen');

      if (format === 'txt') {
        let content = `${currentBook.title.toUpperCase()}\n`;
        if (currentBook.tagline) content += `${currentBook.tagline}\n`;
        if (currentBook.synopsis) content += `Mô tả: ${currentBook.synopsis}\n`;
        content += `Ngày tải: ${new Date().toLocaleDateString()}\n`;
        content += `Số chương: ${selectedChapters.length} | Tổng số chữ: ${totalWords.toLocaleString()} từ\n`;
        content += `\n${'='.repeat(50)}\n\n`;

        selectedChapters.forEach((ch, idx) => {
          content += `\n${'='.repeat(50)}\n`;
          content += `${ch.title || `Chương ${idx + 1}`}\n`;
          if (ch.act) content += `(${ch.act})\n`;
          content += `${'='.repeat(50)}\n\n`;
          content += (ch.content || '').trim() + '\n\n';
        });

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        saved = await saveBlob(blob, `${baseFilename}.txt`);
      } else {
        // DOCX format using docx library
        const docChildren: any[] = [];

        // Title
        docChildren.push(
          new Paragraph({
            text: currentBook.title,
            heading: HeadingLevel.TITLE,
            spacing: { after: 200 },
          })
        );

        // Subtitle / Tagline
        if (currentBook.tagline) {
          docChildren.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: currentBook.tagline,
                  italics: true,
                  size: 24,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        // Synopsis
        if (currentBook.synopsis) {
          docChildren.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: lang === 'vi' ? 'Tóm tắt tác phẩm:' : 'Synopsis:',
                  bold: true,
                  size: 22,
                }),
              ],
              spacing: { before: 100, after: 100 },
            })
          );
          docChildren.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: currentBook.synopsis,
                  size: 22,
                }),
              ],
              spacing: { after: 300 },
            })
          );
        }

        // Add page break before chapters
        docChildren.push(
          new Paragraph({
            children: [new PageBreak()],
          })
        );

        // Add each chapter
        selectedChapters.forEach((ch, idx) => {
          docChildren.push(
            new Paragraph({
              text: ch.title || `Chương ${idx + 1}`,
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            })
          );

          if (ch.act) {
            docChildren.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: ch.act,
                    italics: true,
                    size: 20,
                  }),
                ],
                spacing: { after: 200 },
              })
            );
          }

          const rawParagraphs = (ch.content || '').split(/\n+/);
          rawParagraphs.forEach((para) => {
            const cleanPara = para.trim();
            if (cleanPara) {
              docChildren.push(
                new Paragraph({
                  children: [
                    new TextRun({
                      text: cleanPara,
                      size: 24, // 12pt
                    }),
                  ],
                  spacing: { after: 160, line: 360 }, // 1.5 line spacing
                })
              );
            }
          });

          // Page break between chapters (except last)
          if (idx < selectedChapters.length - 1) {
            docChildren.push(
              new Paragraph({
                children: [new PageBreak()],
              })
            );
          }
        });

        const doc = new Document({
          sections: [
            {
              properties: {},
              children: docChildren,
            },
          ],
        });

        const blob = await Packer.toBlob(doc);
        saved = await saveBlob(blob, `${baseFilename}.docx`);
      }

      if (saved.location) {
        onExported?.(
          lang === 'vi' ? `Đã lưu vào ${saved.location}` : `Saved to ${saved.location}`
        );
      }
      onClose();
    } catch (err: any) {
      console.error('Error exporting manuscript:', err);
      setExportError(
        (lang === 'vi' ? 'Không xuất được tệp: ' : 'Could not export the file: ') +
          (err?.message || String(err))
      );
    } finally {
      setIsExporting(false);
    }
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
        {/* Mobile handle */}
        <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold">
                {lang === 'vi' ? 'Tải truyện về máy' : 'Download Manuscript'}
              </h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {currentBook.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 @min-[640px]:p-5 space-y-4 custom-scrollbar text-xs">
          {/* 1. Chọn định dạng: TXT hoặc DOCX */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
              {lang === 'vi' ? 'Định dạng tải xuống' : 'Download Format'}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Option TXT */}
              <button
                type="button"
                onClick={() => setFormat('txt')}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-2.5 text-left ${
                  format === 'txt'
                    ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500'
                    : isLight
                    ? 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100'
                    : 'bg-neutral-950/60 border-neutral-800 hover:bg-neutral-850'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    format === 'txt'
                      ? 'bg-amber-500 text-neutral-950 font-bold'
                      : isLight
                      ? 'bg-neutral-200 text-neutral-600'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs flex items-center justify-between">
                    <span>.TXT</span>
                    {format === 'txt' && <Check className="w-3.5 h-3.5 text-amber-500" />}
                  </div>
                  <span className="text-[10px] text-neutral-400 block truncate">
                    {lang === 'vi' ? 'Văn bản thuần' : 'Plain Text'}
                  </span>
                </div>
              </button>

              {/* Option DOCX */}
              <button
                type="button"
                onClick={() => setFormat('docx')}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-2.5 text-left ${
                  format === 'docx'
                    ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500'
                    : isLight
                    ? 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100'
                    : 'bg-neutral-950/60 border-neutral-800 hover:bg-neutral-850'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    format === 'docx'
                      ? 'bg-amber-500 text-neutral-950 font-bold'
                      : isLight
                      ? 'bg-neutral-200 text-neutral-600'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  <FileCode className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs flex items-center justify-between">
                    <span>.DOCX</span>
                    {format === 'docx' && <Check className="w-3.5 h-3.5 text-amber-500" />}
                  </div>
                  <span className="text-[10px] text-neutral-400 block truncate">
                    {lang === 'vi' ? 'Microsoft Word' : 'MS Word'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Danh sách chọn chương muốn tải */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {lang === 'vi' ? 'Chọn chương tải về' : 'Select Chapters'}
              </label>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-amber-500 hover:underline cursor-pointer font-semibold"
                >
                  {lang === 'vi' ? 'Chọn tất cả' : 'All'}
                </button>
                <span className="text-neutral-400">•</span>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="text-neutral-400 hover:underline cursor-pointer"
                >
                  {lang === 'vi' ? 'Bỏ chọn' : 'None'}
                </button>
              </div>
            </div>

            {/* Chapter selection list */}
            <div
              className={`rounded-2xl border divide-y max-h-56 overflow-y-auto custom-scrollbar ${
                isLight
                  ? 'bg-neutral-50/70 border-neutral-200 divide-neutral-200'
                  : 'bg-neutral-950/60 border-neutral-800 divide-neutral-800'
              }`}
            >
              {chapters.length === 0 ? (
                <div className="p-4 text-center text-neutral-400 text-xs">
                  {lang === 'vi' ? 'Chưa có chương nào' : 'No chapters available'}
                </div>
              ) : (
                chapters.map((ch, idx) => {
                  const isChecked = selectedChapterIds.includes(ch.id);
                  const words = countWords(ch.content || '');
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleChapter(ch.id)}
                      className={`w-full p-2.5 @min-[640px]:p-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isChecked
                          ? isLight
                            ? 'bg-amber-500/5'
                            : 'bg-amber-500/10'
                          : isLight
                          ? 'hover:bg-neutral-100'
                          : 'hover:bg-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="text-amber-500 shrink-0">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4 text-neutral-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-xs truncate block">
                            {ch.title || `Chương ${idx + 1}`}
                          </span>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {words.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'} • {ch.act || 'Act I'}
                          </span>
                        </div>
                      </div>

                      {isChecked && (
                        <span className="text-[10px] font-bold text-amber-500 shrink-0">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Thống kê đã chọn */}
          <div
            className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
              isLight ? 'bg-neutral-100 border-neutral-200' : 'bg-neutral-900 border-neutral-800'
            }`}
          >
            <span className="text-neutral-500 dark:text-neutral-400">
              {lang === 'vi' ? 'Tổng số chương tải:' : 'Selected chapters:'}
            </span>
            <span className="font-bold">
              {selectedChapters.length} / {chapters.length} ({totalWords.toLocaleString()} {lang === 'vi' ? 'từ' : 'words'})
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        {exportError && (
          <p role="alert" className="px-4 py-2 text-xs text-rose-500 border-t border-rose-500/30 bg-rose-500/10 shrink-0 break-words">
            {exportError}
          </p>
        )}
        <div
          className={`p-4 border-t flex items-center justify-between gap-2 shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition-colors ${
              isLight
                ? 'bg-white border-neutral-300 hover:bg-neutral-100 text-neutral-700'
                : 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800 text-neutral-300'
            }`}
          >
            {lang === 'vi' ? 'Hủy' : 'Cancel'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={selectedChapters.length === 0 || isExporting}
            className="flex-1 @min-[640px]:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 min-h-[42px] active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting
                ? (lang === 'vi' ? 'Đang chuẩn bị...' : 'Preparing...')
                : (lang === 'vi' ? `Tải về máy (.${format})` : `Download (.${format})`)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
