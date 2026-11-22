import React from 'react';
import { AlertCircle, Check, CheckCircle2, ExternalLink, Eye, EyeOff, Save, Sparkles, Trash2 } from 'lucide-react';
import { AppLanguage } from '../types/story';
import { apiFetch, getClaudeApiKey, setClaudeApiKey } from '../utils/apiKey';

interface ClaudeKeySectionProps {
  lang: AppLanguage;
  isLight: boolean;
}

/** Settings block for the optional Claude API key that step 2 of Scene Gen can use. */
export const ClaudeKeySection: React.FC<ClaudeKeySectionProps> = ({ lang, isLight }) => {
  const vi = lang === 'vi';
  const [savedKey, setSavedKey] = React.useState(getClaudeApiKey);
  const [input, setInput] = React.useState(savedKey);
  const [showText, setShowText] = React.useState(false);
  const [justSaved, setJustSaved] = React.useState(false);
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [verify, setVerify] = React.useState<{ ok: boolean; message?: string } | null>(null);

  const handleSave = () => {
    const trimmed = input.trim();
    setClaudeApiKey(trimmed);
    setSavedKey(trimmed);
    setVerify(null);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const handleClear = () => {
    setClaudeApiKey('');
    setSavedKey('');
    setInput('');
    setVerify(null);
  };

  const handleTest = async () => {
    const key = input.trim() || savedKey;
    if (!key) return;
    setIsVerifying(true);
    setVerify(null);
    try {
      const res = await apiFetch('/api/verify-claude-key', {
        method: 'POST',
        headers: { 'x-claude-api-key': key },
      });
      const data = await res.json();
      setVerify(res.ok && data.success ? { ok: true } : { ok: false, message: data.error });
    } catch (err: any) {
      setVerify({ ok: false, message: err?.message || String(err) });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="pt-3 mt-1 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
          {vi ? 'Khóa API Claude (tùy chọn)' : 'Claude API key (optional)'}
        </span>
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
            savedKey
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
              : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 border-neutral-300 dark:border-neutral-700'
          }`}
        >
          {savedKey ? (vi ? 'Đã lưu' : 'Saved') : vi ? 'Chưa cài đặt' : 'Not configured'}
        </span>
      </div>

      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
        {vi
          ? 'Dùng cho Tạo cảnh (viết cảnh và Bước 2) khi bạn chọn Claude Sonnet hoặc Haiku. Khóa chỉ lưu trên máy này và chỉ gửi tới Anthropic; chi phí tính vào tài khoản Claude của bạn.'
          : 'Used by Scene Gen (drafting and Step 2) when you pick Claude Sonnet or Haiku. The key stays on this device and is only sent to Anthropic; usage is billed to your Claude account.'}
      </p>

      <div className="relative flex items-center">
        <input
          type={showText ? 'text' : 'password'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={vi ? 'Dán khóa API Claude của bạn (sk-ant-...)' : 'Paste your Claude API key (sk-ant-...)'}
          autoComplete="off"
          spellCheck="false"
          className={`w-full py-2.5 pl-3 pr-10 rounded-xl border text-xs font-mono outline-none transition-colors ${
            isLight
              ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
              : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
          }`}
        />
        <button
          type="button"
          onClick={() => setShowText(!showText)}
          className="absolute right-2 p-1.5 text-neutral-400 hover:text-neutral-200 rounded transition-colors cursor-pointer"
          title={showText ? 'Hide' : 'Show'}
        >
          {showText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer min-h-[38px] active:scale-95 text-neutral-950 ${
              justSaved ? 'bg-emerald-500' : 'bg-amber-500 hover:bg-amber-400'
            }`}
          >
            {justSaved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Save className="w-3.5 h-3.5" />}
            <span>{justSaved ? (vi ? 'Đã lưu vào bộ nhớ' : 'Saved') : vi ? 'Lưu khóa Claude' : 'Save Claude key'}</span>
          </button>

          {(input.trim() || savedKey) && (
            <button
              type="button"
              onClick={handleTest}
              disabled={isVerifying}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-h-[38px] ${
                isLight
                  ? 'bg-white hover:bg-neutral-100 text-neutral-700 border-neutral-300'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-neutral-700'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 text-amber-500 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>{isVerifying ? (vi ? 'Đang kiểm tra...' : 'Testing...') : vi ? 'Kiểm tra' : 'Test'}</span>
            </button>
          )}
        </div>

        {savedKey && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>{vi ? 'Xóa khóa' : 'Remove'}</span>
          </button>
        )}
      </div>

      {verify?.ok && (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="text-[11px] font-medium">
            {vi ? 'Khóa API Claude hoạt động chính xác!' : 'Claude API key verified and working!'}
          </span>
        </div>
      )}

      {verify && !verify.ok && (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-start gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-bold">{vi ? 'Lỗi kiểm tra: ' : 'Error: '}</span>
            <span>{verify.message}</span>
          </div>
        </div>
      )}

      <div className="text-[10px] text-neutral-400">
        <a
          href="https://console.anthropic.com/settings/keys"
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-amber-500 hover:underline"
        >
          <span>{vi ? 'Tạo khóa API tại Claude Console' : 'Create an API key in the Claude Console'}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
