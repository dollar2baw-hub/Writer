import React from 'react';
import {
  X,
  Key,
  Eye,
  EyeOff,
  Check,
  Save,
  Trash2,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Sun,
  Moon,
  Languages,
  Layers,
  CheckCircle2,
  Scaling,
  Minus,
  Plus,
  Download,
  RotateCcw,
} from 'lucide-react';
import { applyBackup, exportBackup, readBackup } from '../utils/backup';
import { AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';
import { getCustomApiKey, setCustomApiKey, clearCustomApiKey, apiFetch } from '../utils/apiKey';
import { ClaudeKeySection } from './ClaudeKeySection';
import { SKINS, SkinId, loadSkin, saveSkin } from '../theme/skin';
import { APP_NAME, APP_VERSION } from '../appInfo';
import { useBackHandler } from '../native/backButton';
import { UI_SCALE_MIN, UI_SCALE_STEP, effectiveUiScale, maxUiScaleForWindow } from '../utils/uiScale';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLanguage;
  onChangeLanguage: (newLang: AppLanguage) => void;
  themeMode: AppThemeMode;
  onChangeThemeMode: (newMode: AppThemeMode) => void;
  uiScale: number;
  onChangeUiScale: (scale: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onChangeLanguage,
  themeMode,
  onChangeThemeMode,
  uiScale,
  onChangeUiScale,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  const [skin, setSkin] = React.useState<SkinId>(loadSkin);
  const [apiKeyInput, setApiKeyInput] = React.useState('');
  const [showKeyText, setShowKeyText] = React.useState(false);
  const [savedKey, setSavedKey] = React.useState('');
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [verifyStatus, setVerifyStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [verifyError, setVerifyError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      const stored = getCustomApiKey();
      setSavedKey(stored);
      setApiKeyInput(stored);
      setSaveSuccess(false);
      setVerifyStatus('idle');
      setVerifyError(null);
      setShowKeyText(false);
    }
  }, [isOpen]);

  useBackHandler(isOpen, onClose);

  const restoreInputRef = React.useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = React.useState<string | null>(null);

  const handleBackup = async () => {
    try {
      const result = await exportBackup();
      setBackupMessage(
        lang === 'vi'
          ? `Đã sao lưu${result.location ? `: ${result.location}` : ''}`
          : `Backed up${result.location ? `: ${result.location}` : ''}`
      );
    } catch (err) {
      console.error('Backup failed', err);
      setBackupMessage(lang === 'vi' ? 'Không sao lưu được' : 'Backup failed');
    }
  };

  const handleRestoreFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const { file: backup, storyCount } = readBackup(await file.text());
      const ok = window.confirm(
        lang === 'vi'
          ? `Khôi phục ${storyCount} truyện từ file này? Truyện hiện có trong app sẽ được thay bằng bản sao lưu.`
          : `Restore ${storyCount} stories from this file? The stories now in the app will be replaced.`
      );
      if (!ok) return;
      applyBackup(backup);
      window.location.reload();
    } catch (err) {
      console.error('Restore failed', err);
      setBackupMessage(lang === 'vi' ? 'File này không phải bản sao lưu Writree' : 'This is not a Writree backup file');
    }
  };

  if (!isOpen) return null;

  const handleSaveKey = () => {
    const trimmed = apiKeyInput.trim();
    setCustomApiKey(trimmed);
    setSavedKey(trimmed);
    setSaveSuccess(true);
    setVerifyStatus('idle');
    setVerifyError(null);
    setTimeout(() => setSaveSuccess(false), 2200);
  };

  const handleClearKey = () => {
    clearCustomApiKey();
    setSavedKey('');
    setApiKeyInput('');
    setSaveSuccess(false);
    setVerifyStatus('idle');
    setVerifyError(null);
  };

  const handleTestKey = async () => {
    const keyToTest = apiKeyInput.trim() || savedKey;
    if (!keyToTest) return;

    setIsVerifying(true);
    setVerifyStatus('idle');
    setVerifyError(null);

    try {
      const res = await apiFetch('/api/verify-api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': keyToTest,
        },
        body: JSON.stringify({ customApiKey: keyToTest }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || (lang === 'vi' ? 'Khóa API không hợp lệ' : 'Invalid API key'));
      }
      setVerifyStatus('success');
    } catch (err: any) {
      setVerifyStatus('error');
      setVerifyError(err.message || 'Key verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const hasCustomKey = Boolean(savedKey);

  // Interface size: the + limit depends on how wide the window is right now
  const maxScale = maxUiScaleForWindow();
  const shownScale = effectiveUiScale(uiScale);
  const stepUiScale = (direction: 1 | -1) => {
    const next = Math.round((shownScale + direction * UI_SCALE_STEP) * 100) / 100;
    onChangeUiScale(Math.min(maxScale, Math.max(UI_SCALE_MIN, next)));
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
        {/* Mobile handle indicator */}
        <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

        {/* Modal Header */}
        <div
          className={`relative flex items-center justify-end px-5 py-4 border-b shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <h2 className="absolute inset-x-0 text-center text-base font-bold pointer-events-none" title={`${APP_NAME} ${APP_VERSION}`}>{t.settingsTitle}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* 1. Giao diện: Sáng / Tối */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="relative flex items-center justify-center min-h-[24px]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {isLight ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-amber-500" />}
                <span>{lang === 'vi' ? 'Giao diện' : 'Appearance'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onChangeThemeMode('light')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] ${
                  themeMode === 'light'
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-sm'
                    : isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{t.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeThemeMode('dark')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] ${
                  themeMode === 'dark'
                    ? 'bg-neutral-800 text-amber-400 border-amber-500 font-bold shadow-sm'
                    : isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>{t.darkMode}</span>
              </button>
            </div>
          </div>

          {/* Chủ đề hình ảnh */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="relative flex items-center justify-center min-h-[24px]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <Layers className="w-4 h-4 text-amber-500" />
                <span>{lang === 'vi' ? 'Chủ đề' : 'Theme'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {SKINS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={!s.ready}
                  onClick={() => {
                    saveSkin(s.id);
                    setSkin(s.id);
                  }}
                  title={s.ready ? undefined : lang === 'vi' ? 'Đang vẽ, sắp có' : 'Coming soon'}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed ${
                    skin === s.id
                      ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-sm'
                      : isLight
                      ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                  }`}
                >
                  <span>{lang === 'vi' ? s.vi : s.en}</span>
                  {!s.ready && <span className="text-[10px] font-semibold opacity-80">{lang === 'vi' ? '(sắp có)' : '(soon)'}</span>}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Ngôn ngữ: Tiếng Anh / Tiếng Việt */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="relative flex items-center justify-center min-h-[24px]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <Languages className="w-4 h-4 text-amber-500" />
                <span>{lang === 'vi' ? 'Ngôn ngữ' : 'Language'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onChangeLanguage('vi')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] ${
                  lang === 'vi'
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-sm'
                    : isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                }`}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] ${
                  lang === 'en'
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-sm'
                    : isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* 3. Cỡ giao diện: phóng to / thu nhỏ toàn bộ app cho vừa màn hình */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="relative flex items-center justify-center min-h-[24px]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <Scaling className="w-4 h-4 text-amber-500" />
                <span>{lang === 'vi' ? 'Cỡ giao diện' : 'Interface size'}</span>
              </div>
              {uiScale !== 1 && (
                <button
                  type="button"
                  onClick={() => onChangeUiScale(1)}
                  className="absolute right-0 text-[11px] font-semibold text-amber-500 hover:text-amber-400 cursor-pointer py-1"
                >
                  {lang === 'vi' ? 'Về mặc định' : 'Reset'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepUiScale(-1)}
                disabled={shownScale <= UI_SCALE_MIN}
                aria-label={lang === 'vi' ? 'Thu nhỏ giao diện' : 'Smaller interface'}
                className={`flex-1 rounded-xl border text-base font-bold cursor-pointer min-h-[44px] flex items-center justify-center disabled:opacity-30 ${
                  isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <div
                aria-live="polite"
                className="w-20 text-center text-sm font-mono font-bold text-amber-500 tabular-nums"
              >
                {Math.round(shownScale * 100)}%
              </div>
              <button
                type="button"
                onClick={() => stepUiScale(1)}
                disabled={shownScale >= maxScale}
                aria-label={lang === 'vi' ? 'Phóng to giao diện' : 'Larger interface'}
                className={`flex-1 rounded-xl border text-base font-bold cursor-pointer min-h-[44px] flex items-center justify-center disabled:opacity-30 ${
                  isLight
                    ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dữ liệu: sao lưu toàn bộ truyện ra một file, khôi phục từ file đó (dùng khi đổi máy / cài lại) */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 min-h-[24px]">
              <Save className="w-4 h-4 text-amber-500" />
              <span>{lang === 'vi' ? 'Dữ liệu' : 'Data'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleBackup}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  isLight ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100' : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Sao lưu' : 'Back up'}
              </button>
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[44px] whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  isLight ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100' : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Khôi phục' : 'Restore'}
              </button>
              <input
                ref={restoreInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleRestoreFile}
              />
            </div>
            {backupMessage && (
              <p className="text-center text-[11px] font-semibold text-amber-500">{backupMessage}</p>
            )}
          </div>

          {/* 4. API cá nhân: Nhập API riêng, lưu localStorage, dùng hạn mức riêng */}
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
            }`}
          >
            <div className="relative flex items-center justify-center min-h-[24px]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <Key className="w-4 h-4 text-amber-500" />
                <span>{lang === 'vi' ? 'API cá nhân' : 'Personal API Key'}</span>
              </div>
              <span
                className={`absolute right-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  hasCustomKey
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                {hasCustomKey
                  ? (lang === 'vi' ? 'Đã lưu API riêng' : 'Custom Key Active')
                  : (lang === 'vi' ? 'Chưa cài đặt' : 'Not configured')}
              </span>
            </div>

            <div className="relative flex items-center">
              <input
                type={showKeyText ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={lang === 'vi' ? 'Dán khóa API Gemini của bạn (AIzaSy...)' : 'Paste your Gemini API key (AIzaSy...)'}
                autoComplete="off"
                spellCheck="false"
                className={`w-full py-2.5 pl-3 pr-20 rounded-xl border text-xs font-mono outline-none transition-colors ${
                  isLight
                    ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
                }`}
              />
              <div className="absolute right-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKeyText(!showKeyText)}
                  className="p-1.5 text-neutral-400 hover:text-neutral-200 rounded transition-colors cursor-pointer"
                  title={showKeyText ? 'Hide' : 'Show'}
                >
                  {showKeyText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                {apiKeyInput && (
                  <button
                    type="button"
                    onClick={() => setApiKeyInput('')}
                    className="p-1.5 text-neutral-400 hover:text-rose-500 rounded transition-colors cursor-pointer"
                    title="Clear"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Buttons: Save, Test, Clear */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveKey}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer min-h-[38px] active:scale-95 ${
                    saveSuccess
                      ? 'bg-emerald-500 text-neutral-950 font-bold'
                      : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold'
                  }`}
                >
                  {saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{lang === 'vi' ? 'Đã lưu vào bộ nhớ' : 'Saved'}</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{lang === 'vi' ? 'Lưu API' : 'Save API Key'}</span>
                    </>
                  )}
                </button>

                {(apiKeyInput.trim() || savedKey) && (
                  <button
                    type="button"
                    onClick={handleTestKey}
                    disabled={isVerifying}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-h-[38px] ${
                      isLight
                        ? 'bg-white hover:bg-neutral-100 text-neutral-700 border-neutral-300'
                        : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-neutral-700'
                    }`}
                  >
                    <Sparkles className={`w-3.5 h-3.5 text-amber-500 ${isVerifying ? 'animate-spin' : ''}`} />
                    <span>{isVerifying ? (lang === 'vi' ? 'Đang kiểm tra...' : 'Testing...') : (lang === 'vi' ? 'Kiểm tra' : 'Test')}</span>
                  </button>
                )}
              </div>

              {hasCustomKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{lang === 'vi' ? 'Xóa API' : 'Remove'}</span>
                </button>
              )}
            </div>

            {/* Test Status feedback */}
            {verifyStatus === 'success' && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="text-[11px] font-medium">
                  {lang === 'vi' ? 'Khóa API hoạt động chính xác!' : 'API key verified and working!'}
                </span>
              </div>
            )}

            {verifyStatus === 'error' && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <span className="font-bold">{lang === 'vi' ? 'Lỗi kiểm tra: ' : 'Error: '}</span>
                  <span>{verifyError}</span>
                </div>
              </div>
            )}

            <div className="pt-1 text-[10px] text-neutral-400">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 text-amber-500 hover:underline"
              >
                <span>{lang === 'vi' ? 'Lấy khóa API miễn phí từ Google AI Studio' : 'Get a free API key at Google AI Studio'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <ClaudeKeySection lang={lang} isLight={isLight} />
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className={`p-4 border-t flex items-center justify-end shrink-0 ${
            isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors cursor-pointer min-h-[40px]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
