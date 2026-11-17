import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  storyTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  storyTitle,
  onConfirm,
  onCancel,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center overlay-safe-center bg-black/75 backdrop-blur-xs animate-in fade-in select-none">
      <div
        className={`relative w-full max-w-sm max-h-full overflow-y-auto rounded-2xl shadow-2xl border p-5 transition-colors ${
          isLight
            ? 'bg-white text-neutral-900 border-neutral-300'
            : 'bg-neutral-900 text-neutral-100 border-neutral-800'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold">{t.confirmDeleteStoryTitle}</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
              {lang === 'vi'
                ? `Bạn có chắc chắn muốn xóa tác phẩm "${storyTitle}" không? Hành động này không thể hoàn tác.`
                : `Are you sure you want to delete "${storyTitle}"? All chapters will be permanently removed.`}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[40px] ${
              isLight
                ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300'
            }`}
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer min-h-[40px] shadow-sm"
          >
            {t.deleteStory}
          </button>
        </div>
      </div>
    </div>
  );
};
