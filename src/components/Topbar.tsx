import React from 'react';
import {
  Menu,
  Settings,
  BookOpen,
  Edit3,
  Eye,
  ChevronDown,
  ChevronUp,
  Shield,
  ShieldAlert,
  Flame,
  Sparkles,
  X,
  Check,
} from 'lucide-react';
import { Chapter, MaturityRating, AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';
import { useBackHandler } from '../native/backButton';

interface TopbarProps {
  currentChapter?: Chapter;
  storyTitle?: string;
  activeMode: 'write' | 'read';
  onChangeMode: (mode: 'write' | 'read') => void;
  onOpenChaptersModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenDownloadModal?: () => void;
  onToggleSidebar: () => void;
  maturityRating?: MaturityRating;
  onChangeMaturityRating?: (rating: MaturityRating) => void;
  isVisible: boolean;
  onToggleVisibility: () => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentChapter,
  storyTitle,
  activeMode,
  onChangeMode,
  onOpenChaptersModal,
  onOpenSettingsModal,
  onOpenDownloadModal,
  onToggleSidebar,
  maturityRating = '18+',
  onChangeMaturityRating,
  isVisible,
  onToggleVisibility,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  const [showMaturityDropdown, setShowMaturityDropdown] = React.useState(false);
  useBackHandler(showMaturityDropdown, () => setShowMaturityDropdown(false));

  const getMaturityBadgeStyle = (rating: MaturityRating) => {
    switch (rating) {
      case '21+':
        return 'text-purple-400 border-purple-500/60';
      case '18+':
        return 'text-rose-400 border-rose-500/60';
      case '13+':
        return 'text-amber-400 border-amber-500/60';
      case 'PG':
      default:
        return 'text-emerald-400 border-emerald-500/60';
    }
  };

  const maturityDetails: Record<
    MaturityRating,
    {
      label: string;
      title: string;
      descVi: string;
      descEn: string;
      badgeClass: string;
    }
  > = {
    'PG': {
      label: 'PG',
      title: lang === 'vi' ? 'Đại chúng (Mọi lứa tuổi)' : 'General Audience (All Ages)',
      descVi: 'Nội dung trong sáng, lành mạnh. Không chứa cảnh bạo lực thô bạo hay hành vi tình dục trực diện.',
      descEn: 'Safe for all readers. No graphic violence, harsh profanity, or sexually explicit scenes.',
      badgeClass: 'bg-emerald-600 text-white border-emerald-500',
    },
    '13+': {
      label: '13+',
      title: lang === 'vi' ? 'Thiếu niên (Young Adult)' : 'Young Adult / Teen',
      descVi: 'Kịch tính cảm xúc, rung động lãng mạn, nụ hôn và sức hút thể xác. Giới hạn dừng lại trước ngưỡng ân ái trực diện (fade-to-black).',
      descEn: 'Romantic tension, crushes, passionate kissing, and physical attraction. Intimacy cuts before explicit acts.',
      badgeClass: 'bg-amber-500 text-neutral-950 border-amber-400',
    },
    '18+': {
      label: '18+',
      title: lang === 'vi' ? 'Trưởng thành (High-Heat Mature)' : 'High-Heat Mature Romance',
      descVi: 'Nồng nhiệt & gợi cảm cao độ. Miêu tả trực diện va chạm da thịt đam mê, không né tránh cảnh ân ái và khoái cảm mãnh liệt.',
      descEn: 'High-heat sensual prose, steamy intimate encounters, raw chemistry, uncut physical passion and desire.',
      badgeClass: 'bg-rose-600 text-white border-rose-500',
    },
    '21+': {
      label: '21+',
      title: lang === 'vi' ? 'Không che & Cực hạn (Dark Fiction)' : '21+ Uncensored Dark Fiction',
      descVi: 'Đặc tả trần trụi 100% không che từng hành vi làm tình, dirty talk dâm đãng, BDSM đồng thuận, không giới hạn hay kiểm duyệt.',
      descEn: '100% uncensored explicit erotica, visceral intimacy, dominant/submissive kinks, uninhibited creative prose.',
      badgeClass: 'bg-purple-600 text-white border-purple-500',
    },
  };

  return (
    <>
      {/* Topbar slide wrapper */}
      <header
        className={`w-full border-b select-none transition-all duration-300 z-30 shrink-0 ${
          isVisible ? 'pt-safe translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none h-0 overflow-hidden border-none'
        } ${
          isLight
            ? 'bg-white/95 border-neutral-200 text-neutral-900 shadow-xs'
            : 'bg-neutral-950/95 border-neutral-800 text-neutral-100'
        }`}
      >
        <div className="h-14 @min-[640px]:h-16 px-2.5 @min-[640px]:px-4 flex items-center justify-between gap-1.5 @min-[640px]:gap-2">
          {/* Left section: Hamburger button & Maturity rating indicator */}
          <div className="flex items-center gap-1.5 @min-[640px]:gap-2 shrink-0">
            {/* Sidebar Left toggle button */}
            <button
              type="button"
              onClick={onToggleSidebar}
              className={`tt-m-key p-2 rounded-xl border transition-colors cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center ${
                isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-800'
                  : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200'
              }`}
              title={lang === 'vi' ? 'Mở menu tính năng bên trái' : 'Open left menu'}
              aria-label="Toggle Sidebar Left"
            >
              <Menu className="w-4 h-4 text-amber-500" />
            </button>

            {/* Ô thông tin độ tuổi (PG / 13+ / 18+ / 21+) - chỉ hiện số độ tuổi, không chiếm diện tích */}
            <button
              type="button"
              onClick={() => setShowMaturityDropdown(true)}
              className={`tt-m-key tt-m-age px-2 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center active:scale-95 ${isLight ? 'bg-neutral-100' : 'bg-neutral-900'} ${getMaturityBadgeStyle(
                maturityRating
              )}`}
              title={lang === 'vi' ? 'Độ tuổi độc giả: Bấm để xem thông tin & đổi mức độ' : 'Age rating: Click for info & switch'}
            >
              <span>{maturityRating}</span>
            </button>
          </div>

          {/* 2. [Chương] - NẰM GIỮA CỦA TOPBAR: hiển thị tên truyện phía trên chương hiện tại */}
          <div className="flex-1 flex justify-center min-w-0 px-1">
            <button
              type="button"
              onClick={onOpenChaptersModal}
              className={`tt-m-chapter flex flex-col items-center justify-center w-full @min-[640px]:w-auto @min-[640px]:max-w-xs px-2 @min-[640px]:px-3.5 min-w-0 py-1 rounded-xl border transition-all cursor-pointer min-h-[44px] truncate active:scale-98 ${
                isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-900 shadow-2xs'
                  : 'bg-neutral-900 hover:bg-neutral-850 border-neutral-800 text-neutral-100 shadow-2xs'
              }`}
              title={lang === 'vi' ? 'Danh sách chương (Bấm để xem tất cả chương)' : 'Chapters (Click to view all)'}
            >
              {/* Hiển thị tên truyện phía trên chương */}
              {storyTitle && (
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider truncate max-w-full leading-tight block">
                  {storyTitle}
                </span>
              )}
              <div className="flex items-center gap-1.5 max-w-full truncate">
                <BookOpen className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span className="font-serif font-bold text-xs truncate leading-tight">
                  {currentChapter?.title || (lang === 'vi' ? 'Chương 1' : 'Chapter 1')}
                </span>
                <ChevronDown className="w-3 h-3 text-neutral-400 shrink-0" />
              </div>
            </button>
          </div>

          {/* Right section: [Chế độ viết], [Chế độ đọc], and [Nút cài đặt] sát bên phải */}
          <div className="flex items-center gap-1 @min-[640px]:gap-1.5 shrink-0">
            {/* 3. NÚT [CHẾ ĐỘ VIẾT] - nằm bên phải, sát nút [chương] trên topbar */}
            <button
              type="button"
              onClick={() => onChangeMode('write')}
              className={`tt-m-key flex items-center justify-center gap-1 px-2.5 @min-[640px]:px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[42px] min-w-[42px] active:scale-95 ${
                activeMode === 'write'
                  ? 'is-on border-amber-500 text-amber-400 bg-amber-500/15'
                  : isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                  : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
              }`}
              title={lang === 'vi' ? 'Chế độ viết (biên tập nội dung)' : 'Write Mode (edit chapter)'}
              aria-label={lang === 'vi' ? 'Chế độ viết' : 'Write Mode'}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="text-[11px] @min-[640px]:text-xs hidden @min-[560px]:inline">{lang === 'vi' ? 'Viết' : 'Write'}</span>
            </button>

            {/* 4. [CHẾ ĐỘ ĐỌC] - khi đang ở chế độ đọc, bấm tiếp 1 lần nữa sẽ hiện giao diện Tải xuống (txt, docx) */}
            <button
              type="button"
              onClick={() => {
                if (activeMode === 'read') {
                  if (onOpenDownloadModal) {
                    onOpenDownloadModal();
                  }
                } else {
                  onChangeMode('read');
                }
              }}
              className={`tt-m-key flex items-center justify-center gap-1 px-2.5 @min-[640px]:px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[42px] min-w-[42px] active:scale-95 ${
                activeMode === 'read'
                  ? 'is-on border-amber-500 text-amber-400 bg-amber-500/15'
                  : isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                  : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
              }`}
              title={
                activeMode === 'read'
                  ? (lang === 'vi' ? 'Đang đọc (Bấm lần nữa để tải truyện TXT / DOCX)' : 'Reading (Click again to download TXT / DOCX)')
                  : (lang === 'vi' ? 'Chế độ đọc' : 'Reading Mode')
              }
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="text-[11px] @min-[640px]:text-xs hidden @min-[560px]:inline">{lang === 'vi' ? 'Đọc' : 'Read'}</span>
              {activeMode === 'read' && (
                <span className="text-[9px] bg-amber-500/20 text-current px-1 py-0.2 rounded font-extrabold uppercase ml-0.5">
                  ↓
                </span>
              )}
            </button>

            {/* 1. NÚT CÀI ĐẶT - nằm sát bên phải của thanh */}
            <button
              type="button"
              onClick={onOpenSettingsModal}
              className={`tt-m-key p-2 rounded-xl border transition-colors cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center ${
                isLight
                  ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                  : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
              }`}
              title={lang === 'vi' ? 'Cài đặt hệ thống' : 'Settings'}
              aria-label="Settings"
            >
              <Settings className="w-4 h-4 text-amber-500" />
            </button>

            {/* Slide up / hide topbar button */}
            <button
              type="button"
              onClick={onToggleVisibility}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-amber-500 cursor-pointer hidden @min-[768px]:flex items-center justify-center"
              title={lang === 'vi' ? 'Ẩn thanh trên cùng' : 'Hide Topbar'}
              aria-label="Hide Topbar"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slim pull-down strip while the top bar is hidden: sits in the layout, so it never covers the editor tools */}
      {!isVisible && (
        <button
          type="button"
          onClick={onToggleVisibility}
          className={`w-full shrink-0 z-30 pt-safe border-b cursor-pointer select-none transition-colors ${
            isLight
              ? 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100'
              : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-900'
          }`}
          title={lang === 'vi' ? 'Hiện thanh trên cùng' : 'Show Topbar'}
        >
          <span className="h-7 flex items-center justify-center gap-1.5 text-[11px] font-semibold">
            <ChevronDown className="w-3.5 h-3.5 text-amber-500" />
            {lang === 'vi' ? 'Hiện thanh điều hướng' : 'Show Topbar'}
          </span>
        </button>
      )}

      {/* MODAL THÔNG TIN CÁC MỨC ĐỘ ĐỘ TUỔI */}
      {showMaturityDropdown && (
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
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold">
                    {lang === 'vi' ? 'Mức độ & Độ tuổi độc giả' : 'Maturity Rating Levels'}
                  </h2>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {lang === 'vi' ? 'Thông tin chi tiết các mức độ & bấm để chuyển đổi' : 'Details for each tier & click to switch'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMaturityDropdown(false)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rating List Body */}
            <div className="flex-1 overflow-y-auto p-4 @min-[640px]:p-5 space-y-3 custom-scrollbar text-xs">
              {(['PG', '13+', '18+', '21+'] as MaturityRating[]).map((rating) => {
                const item = maturityDetails[rating];
                const isActive = maturityRating === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => {
                      if (onChangeMaturityRating) {
                        onChangeMaturityRating(rating);
                      }
                      setShowMaturityDropdown(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 relative ${
                      isActive
                        ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500'
                        : isLight
                        ? 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 hover:border-neutral-300'
                        : 'bg-neutral-950/60 border-neutral-800 hover:bg-neutral-850 hover:border-neutral-700'
                    }`}
                  >
                    {/* Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border shrink-0 mt-0.5 shadow-2xs ${item.badgeClass}`}
                    >
                      {item.label}
                    </span>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm">{item.title}</span>
                        {isActive && (
                          <span className="text-[10px] uppercase font-bold text-amber-500 bg-amber-500/20 px-2 py-0.5 rounded-md">
                            {lang === 'vi' ? 'Hiện tại' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                        {lang === 'vi' ? item.descVi : item.descEn}
                      </p>
                    </div>

                    {/* Check icon */}
                    {isActive && (
                      <div className="absolute right-3.5 top-3.5 w-5 h-5 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center font-bold">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div
              className={`p-3 @min-[640px]:p-4 border-t flex justify-end shrink-0 ${
                isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowMaturityDropdown(false)}
                className={`w-full @min-[640px]:w-auto px-5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-white border-neutral-300 hover:bg-neutral-100 text-neutral-800'
                    : 'bg-neutral-800 border-neutral-700 hover:bg-neutral-700 text-neutral-200'
                }`}
              >
                {lang === 'vi' ? 'Đóng' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
