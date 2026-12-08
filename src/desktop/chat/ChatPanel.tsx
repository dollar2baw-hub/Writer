import React from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Paperclip,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  SquarePen,
  X,
} from 'lucide-react';
import type { AppLanguage, BookProject } from '../../types/story';
import { STEP2_MODELS, getModelInfo, resolveStep2Model, type Step2ModelId } from '../../ai/models';
import { ChatError, streamChat, type ChatTurn } from '../../ai/chat';
import {
  ACCEPT_FILES,
  buildContext,
  canPickFolder,
  newId,
  pickFolder,
  readFiles,
  readFolder,
  sourceChars,
  type ChatSource,
} from './sources';
import { Markdown } from './Markdown';
import { describeUpdate, splitReply, type StoryUpdate } from './storyUpdate';
import './chat.css';

/**
 * AI chat box of the desktop app: talk with the app's models about the story, with files and
 * folders from the computer as reference material. Desktop only (rendered by DesktopShell).
 */

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  model?: Step2ModelId;
  error?: boolean;
  /** Names of the sources attached when the message was sent (shown under the message). */
  sources?: string[];
  /** What the author did with the setup change proposed in this reply. */
  update?: 'applied' | 'dismissed';
}

interface ChatPanelProps {
  lang: AppLanguage;
  book?: BookProject;
  onClose: () => void;
  /** "Add to story notes": appends the text to the story's Notes, which the AI reads when writing. */
  onAddStoryNote: (text: string) => void;
  /** Writes a setup change the model proposed (after the author pressed Apply). */
  onApplyStoryUpdate: (update: StoryUpdate) => void;
}

const MODEL_KEY = 'writree_chat_model_v1';
const historyKey = (bookId: string) => `writree_chat_v1:${bookId}`;
const foldersKey = (bookId: string) => `writree_chat_folders_v1:${bookId}`;
const MAX_SAVED_CHARS = 300_000;
const MAX_TURNS_SENT = 60;

function loadJson<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function saveHistory(bookId: string, messages: ChatMessage[]) {
  // Keep the newest messages that fit; stories share this storage, so stay small.
  const kept: ChatMessage[] = [];
  let size = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    size += messages[i].text.length;
    if (size > MAX_SAVED_CHARS) break;
    kept.unshift(messages[i]);
  }
  try {
    if (kept.length) localStorage.setItem(historyKey(bookId), JSON.stringify(kept));
    else localStorage.removeItem(historyKey(bookId));
  } catch {
    /* storage full: the chat just isn't remembered */
  }
}

const formatChars = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));

export const ChatPanel: React.FC<ChatPanelProps> = ({ lang, book, onClose, onAddStoryNote, onApplyStoryUpdate }) => {
  const vi = lang === 'vi';
  const tr = (v: string, e: string) => (vi ? v : e);
  const bookId = book?.id || '_none';

  const [model, setModel] = React.useState<Step2ModelId>(() =>
    resolveStep2Model(localStorage.getItem(MODEL_KEY) || undefined)
  );
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => loadJson(historyKey(bookId), []));
  const [sources, setSources] = React.useState<ChatSource[]>([]);
  const [withChapters, setWithChapters] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [savedId, setSavedId] = React.useState<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  // Each story has its own conversation and folders.
  React.useEffect(() => {
    abortRef.current?.abort();
    setMessages(loadJson(historyKey(bookId), []));
    const folders: string[] = loadJson(foldersKey(bookId), []);
    setSources(
      folders.map((path) => ({
        id: newId(),
        kind: 'folder' as const,
        name: path.split(/[\\/]/).filter(Boolean).pop() || path,
        path,
        docs: [],
        images: [],
        status: 'loading' as const,
      }))
    );
    // Re-read the remembered folders so the material is current.
    folders.forEach((path) => void loadFolder(path));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  React.useEffect(() => {
    if (!busy) saveHistory(bookId, messages);
  }, [bookId, messages, busy]);

  React.useEffect(() => {
    localStorage.setItem(MODEL_KEY, model);
  }, [model]);

  React.useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  React.useEffect(() => () => abortRef.current?.abort(), []);

  const rememberFolders = (list: ChatSource[]) => {
    const paths = list.filter((s) => s.kind === 'folder' && s.path).map((s) => s.path!);
    try {
      localStorage.setItem(foldersKey(bookId), JSON.stringify(paths));
    } catch {
      /* ignore */
    }
  };

  const updateSource = (match: (s: ChatSource) => boolean, patch: Partial<ChatSource>) =>
    setSources((prev) => prev.map((s) => (match(s) ? { ...s, ...patch } : s)));

  async function loadFolder(path: string) {
    updateSource((s) => s.path === path, { status: 'loading', error: undefined });
    try {
      const read = await readFolder(path);
      updateSource((s) => s.path === path, { ...read, status: 'ready' });
    } catch (err: any) {
      const code = String(err?.message || '');
      updateSource((s) => s.path === path, {
        status: 'error',
        error: code.includes('FOLDER_MISSING')
          ? tr('Không tìm thấy thư mục', 'Folder not found')
          : code.includes('FOLDER_NOT_ALLOWED')
          ? tr('Chọn lại thư mục', 'Pick the folder again')
          : tr('Không đọc được', 'Could not read'),
      });
    }
  }

  const addFolder = async () => {
    const path = await pickFolder();
    if (!path) return;
    if (sources.some((s) => s.path === path)) {
      void loadFolder(path);
      return;
    }
    const next: ChatSource = {
      id: newId(),
      kind: 'folder',
      name: path.split(/[\\/]/).filter(Boolean).pop() || path,
      path,
      docs: [],
      images: [],
      status: 'loading',
    };
    setSources((prev) => {
      const list = [...prev, next];
      rememberFolders(list);
      return list;
    });
    void loadFolder(path);
  };

  const addFiles = async (files: File[]) => {
    if (!files.length) return;
    const entries: ChatSource[] = files.map((f) => ({
      id: newId(),
      kind: 'file',
      name: f.name,
      docs: [],
      images: [],
      status: 'loading',
    }));
    setSources((prev) => [...prev, ...entries]);
    await Promise.all(
      files.map(async (file, i) => {
        const id = entries[i].id;
        const read = await readFiles([file]);
        const empty = !read.docs.some((d) => d.text.trim()) && !read.images.length;
        updateSource((s) => s.id === id, {
          ...read,
          status: empty ? 'error' : 'ready',
          error: empty ? tr('Không đọc được', 'Could not read') : undefined,
        });
      })
    );
  };

  const removeSource = (id: string) =>
    setSources((prev) => {
      const list = prev.filter((s) => s.id !== id);
      rememberFolders(list);
      return list;
    });

  const errorText = (err: unknown): string => {
    const code = err instanceof ChatError ? err.message : '';
    switch (code) {
      case 'MISSING_GEMINI_KEY':
        return tr('Chưa có khoá Gemini. Thêm trong Cài đặt.', 'No Gemini key yet. Add one in Settings.');
      case 'MISSING_CLAUDE_KEY':
        return tr('Chưa có khoá Claude. Thêm trong Cài đặt.', 'No Claude key yet. Add one in Settings.');
      case 'CLAUDE_INVALID_KEY':
        return tr('Khoá Claude không đúng.', 'The Claude key is not valid.');
      case 'CLAUDE_NO_ACCESS':
        return tr('Khoá Claude không dùng được model này.', 'This Claude key cannot use this model.');
      case 'CLAUDE_REFUSED':
        return tr('Model từ chối trả lời câu này.', 'The model declined to answer this.');
      case 'RATE_LIMIT':
        return tr('Đang quá tải, thử lại sau ít phút.', 'Rate limited, try again in a few minutes.');
      case 'CONNECTION':
        return tr('Mất kết nối mạng.', 'Network connection lost.');
      default: {
        const msg = err instanceof Error ? err.message : String(err);
        if (/api key|API_KEY_INVALID|permission/i.test(msg)) return tr('Khoá Gemini không đúng.', 'The Gemini key is not valid.');
        if (/quota|429|RESOURCE_EXHAUSTED/i.test(msg)) return tr('Hết lượt Gemini, thử lại sau.', 'Gemini quota reached, try later.');
        return msg || tr('Có lỗi xảy ra.', 'Something went wrong.');
      }
    }
  };

  const loadingSources = sources.some((s) => s.status === 'loading');

  const send = async (preset?: string) => {
    const text = (preset ?? input).trim();
    if (!text || busy || loadingSources) return;
    const userMsg: ChatMessage = {
      id: newId(),
      role: 'user',
      text,
      sources: sources.filter((s) => s.status === 'ready').map((s) => s.name),
    };
    const aiMsg: ChatMessage = { id: newId(), role: 'assistant', text: '', model };
    const history = [...messages.filter((m) => !m.error && m.text.trim()), userMsg];
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!preset) setInput('');
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const ctx = buildContext(book, sources, { withChapters, lang });
    const turns: ChatTurn[] = history.slice(-MAX_TURNS_SENT).map((m) => ({ role: m.role, text: m.text }));
    if (turns[0]?.role === 'assistant') turns.shift();

    const patchAi = (patch: Partial<ChatMessage>) =>
      setMessages((prev) => prev.map((m) => (m.id === aiMsg.id ? { ...m, ...patch } : m)));
    try {
      const final = await streamChat({
        model,
        system: ctx.system,
        turns,
        images: ctx.images,
        signal: controller.signal,
        onText: (snapshot) => patchAi({ text: snapshot }),
      });
      if (final) patchAi({ text: final });
      else if (controller.signal.aborted) {
        setMessages((prev) => prev.filter((m) => m.id !== aiMsg.id || m.text.trim()));
      }
    } catch (err) {
      if (controller.signal.aborted) {
        setMessages((prev) => prev.filter((m) => m.id !== aiMsg.id || m.text.trim()));
      } else {
        patchAi({ text: errorText(err), error: true });
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const stop = () => abortRef.current?.abort();

  const newChat = () => {
    stop();
    setMessages([]);
  };

  const copy = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(splitReply(m.text).body);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId((id) => (id === m.id ? null : id)), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const setUpdateState = (id: string, update: ChatMessage['update']) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, update } : m)));

  const saveNote = (m: ChatMessage) => {
    onAddStoryNote(splitReply(m.text).body.trim());
    setSavedId(m.id);
    setTimeout(() => setSavedId((id) => (id === m.id ? null : id)), 2000);
  };

  const presets = [
    {
      label: tr('Tổng hợp tư liệu', 'Summarise material'),
      prompt: tr(
        'Tổng hợp toàn bộ tư liệu đính kèm thành ghi chú cho truyện: nhân vật, bối cảnh, hệ thống sức mạnh, địa danh, mốc thời gian, mâu thuẫn chính. Ghi rõ nguồn từng ý.',
        'Synthesise all attached material into story notes: characters, setting, power system, places, timeline, main conflicts. Cite the source of each point.'
      ),
    },
    {
      label: tr('Hồ sơ nhân vật', 'Character profiles'),
      prompt: tr(
        'Từ tư liệu và thiết lập truyện, lập hồ sơ ngắn cho từng nhân vật: ngoại hình, tính cách, động cơ, quan hệ, bí mật.',
        'From the material and story setup, write a short profile for each character: looks, personality, motive, relationships, secrets.'
      ),
    },
    {
      label: tr('Tìm mâu thuẫn', 'Find contradictions'),
      prompt: tr(
        'So sánh tư liệu với thiết lập truyện và các chương đã viết, liệt kê những chỗ mâu thuẫn hoặc thiếu nhất quán.',
        'Compare the material with the story setup and chapters, and list contradictions or inconsistencies.'
      ),
    },
  ];

  const totalChars = sources.reduce((n, s) => n + (s.status === 'ready' ? sourceChars(s) : 0), 0);

  return (
    <aside
      className={`dk-panel dk-panel-right dk-chat ${dragging ? 'is-drop' : ''}`}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void addFiles(Array.from(e.dataTransfer.files || []));
      }}
    >
      <section className="dk-card dk-chat-head">
        <div className="dk-card-title">
          <span>
            <span className="dk-chat-name-tt">{tr('Đàm đạo', 'Chat')}</span>
            <span className="dk-chat-name-xmas">{tr('Trò chuyện', 'Chat')}</span>
          </span>
        </div>
        <div className="dk-chat-head-row">
          <select
            className="dk-chat-select"
            value={model}
            onChange={(e) => setModel(resolveStep2Model(e.target.value))}
            disabled={busy}
            title={getModelInfo(model).note[vi ? 'vi' : 'en']}
          >
            {STEP2_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button type="button" className="dk-icon-btn is-small" onClick={newChat} title={tr('Cuộc trò chuyện mới', 'New chat')}>
            <SquarePen />
          </button>
          <button type="button" className="dk-icon-btn is-small" onClick={onClose} title={tr('Đóng (Ctrl+L)', 'Close (Ctrl+L)')}>
            <X />
          </button>
        </div>
      </section>

      <section className="dk-card dk-chat-sources">
        <div className="dk-card-title">
          <span>{tr('Tư liệu', 'Material')}</span>
        </div>
        {sources.length > 0 && (
          <div className="dk-chat-source-list">
            {sources.map((s) => (
              <div
                key={s.id}
                className={`dk-chat-source is-${s.status}`}
                title={s.path || s.name}
              >
                {s.kind === 'folder' ? <FolderOpen /> : s.images.length && !s.docs.length ? <ImageIcon /> : <FileText />}
                <span className="dk-chat-source-name">{s.name}</span>
                <span className="dk-chat-source-meta">
                  {s.status === 'loading'
                    ? '…'
                    : s.status === 'error'
                    ? s.error
                    : s.kind === 'folder'
                    ? `${s.docs.length + s.images.length} ${tr('tệp', 'files')}`
                    : s.docs.length
                    ? formatChars(sourceChars(s))
                    : tr('ảnh', 'image')}
                </span>
                {s.kind === 'folder' && s.status !== 'loading' && (
                  <button type="button" onClick={() => s.path && void loadFolder(s.path)} title={tr('Đọc lại', 'Read again')}>
                    <RefreshCw />
                  </button>
                )}
                <button type="button" onClick={() => removeSource(s.id)} title={tr('Bỏ', 'Remove')}>
                  <X />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="dk-chat-source-actions">
          <button type="button" className="dk-btn" onClick={() => fileRef.current?.click()}>
            <Paperclip />
            {tr('Gắn file', 'Attach')}
          </button>
          {canPickFolder() && (
            <button type="button" className="dk-btn" onClick={addFolder}>
              <FolderOpen />
              {tr('Thư mục', 'Folder')}
            </button>
          )}
        </div>
        {book && (
          <div className="dk-segment is-fill" title={tr('Gửi kèm cho AI', 'Sent to the AI')}>
            <button type="button" className={!withChapters ? 'is-on' : ''} onClick={() => setWithChapters(false)}>
              {tr('Thiết lập', 'Setup')}
            </button>
            <button type="button" className={withChapters ? 'is-on' : ''} onClick={() => setWithChapters(true)}>
              {tr('Cả nội dung chương', 'Full chapters')}
            </button>
          </div>
        )}
        {totalChars > 0 && (
          <p className="dk-note dk-chat-total">
            {formatChars(totalChars)} {tr('kí tự tư liệu', 'characters of material')}
          </p>
        )}
        <input
          ref={fileRef}
          type="file"
          multiple
          accept={ACCEPT_FILES}
          hidden
          onChange={(e) => {
            void addFiles(Array.from(e.target.files || []));
            e.target.value = '';
          }}
        />
      </section>

      <section className="dk-card dk-chat-log-card">
        <div className="dk-chat-log" ref={logRef}>
          {messages.length === 0 ? (
            <div className="dk-chat-empty">
              <div className="dk-chat-emblem" aria-hidden="true" />
              {presets.map((p) => (
                <button key={p.label} type="button" className="dk-btn" disabled={busy || loadingSources} onClick={() => void send(p.prompt)}>
                  <Sparkles />
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            messages.map((m) => {
              const isLast = m === messages[messages.length - 1];
              const reply = m.role === 'assistant' && !m.error ? splitReply(m.text) : null;
              const shown = reply ? reply.body : m.text;
              const lines = reply?.update && book ? describeUpdate(book, reply.update, vi) : [];
              const usable = lines.some((l) => l.kind !== 'skip');
              return (
                <div key={m.id} className={`dk-chat-msg is-${m.role} ${m.error ? 'is-error' : ''}`}>
                  {m.role === 'assistant' && <div className="dk-chat-avatar" aria-hidden="true" />}
                  <div className="dk-chat-bubble">
                    {m.role === 'assistant' ? (
                      shown || reply?.pending || reply?.update ? (
                        <div className="dk-chat-md">
                          <Markdown text={shown} />
                        </div>
                      ) : (
                        <span className="dk-chat-typing">
                          <i />
                          <i />
                          <i />
                        </span>
                      )
                    ) : (
                      <div className="dk-chat-plain">{m.text}</div>
                    )}
                    {reply?.pending && busy && isLast && (
                      <div className="dk-chat-update is-pending">{tr('Đang soạn thay đổi thiết lập…', 'Drafting setup changes…')}</div>
                    )}
                    {reply?.update && book && (
                      <div className={`dk-chat-update ${m.update ? `is-${m.update}` : ''}`}>
                        <div className="dk-chat-update-title">{tr('Cập nhật thiết lập truyện', 'Story setup changes')}</div>
                        <ul>
                          {lines.map((l, i) => (
                            <li key={i} className={`is-${l.kind}`}>
                              <span>{l.kind === 'add' ? '+' : l.kind === 'edit' ? '✎' : '–'}</span>
                              {l.text}
                            </li>
                          ))}
                        </ul>
                        {m.update === 'applied' ? (
                          <div className="dk-chat-update-state">
                            <Check />
                            {tr('Đã áp dụng', 'Applied')}
                          </div>
                        ) : m.update === 'dismissed' ? (
                          <div className="dk-chat-update-state">{tr('Đã bỏ qua', 'Dismissed')}</div>
                        ) : (
                          <div className="dk-chat-update-actions">
                            <button
                              type="button"
                              className="dk-btn is-primary"
                              disabled={!usable || busy}
                              onClick={() => {
                                onApplyStoryUpdate(reply.update!);
                                setUpdateState(m.id, 'applied');
                              }}
                            >
                              <Check />
                              {tr('Áp dụng', 'Apply')}
                            </button>
                            <button type="button" className="dk-btn" onClick={() => setUpdateState(m.id, 'dismissed')}>
                              <X />
                              {tr('Bỏ qua', 'Dismiss')}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {m.role === 'assistant' && m.text && !m.error && !(busy && isLast) && (
                      <div className="dk-chat-actions">
                        <span className="dk-chat-model">{m.model ? getModelInfo(m.model).short : ''}</span>
                        <button type="button" onClick={() => void copy(m)} title={tr('Sao chép', 'Copy')}>
                          {copiedId === m.id ? <Check /> : <Copy />}
                        </button>
                        {book && shown.trim() && (
                          <button type="button" onClick={() => saveNote(m)} title={tr('Thêm vào ghi chú truyện', 'Add to story notes')}>
                            {savedId === m.id ? <Check /> : <BookmarkPlus />}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="dk-card dk-chat-compose">
        <textarea
          ref={inputRef}
          className="dk-textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder={tr('Hỏi về truyện hoặc tư liệu…', 'Ask about the story or material…')}
        />
        {busy ? (
          <button type="button" className="dk-btn" onClick={stop}>
            <Square />
            {tr('Dừng', 'Stop')}
          </button>
        ) : (
          <button
            type="button"
            className="dk-btn is-primary"
            onClick={() => void send()}
            disabled={!input.trim() || loadingSources}
          >
            <Send />
            {tr('Gửi', 'Send')}
          </button>
        )}
      </section>
      {dragging && <div className="dk-chat-drop">{tr('Thả file vào đây', 'Drop files here')}</div>}
    </aside>
  );
};
