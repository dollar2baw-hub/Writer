import React from 'react';
import {
  X,
  BookOpen,
  Plus,
  Trash2,
  Users,
  Check,
  Flame,
  Shield,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  Edit2,
  Save,
  Network
} from 'lucide-react';
import { cleanRelationshipMap, describeRelationship, tierColor, tierLabel } from '../utils/relationships';
import { BookProject, Character, MaturityRating, AppLanguage, AppThemeMode } from '../types/story';
import { getTranslation } from '../i18n/translations';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { useBackHandler } from '../native/backButton';

interface StorySetupModalProps {
  isOpen: boolean;
  isNew: boolean;
  book?: BookProject | null;
  onSave: (data: Partial<BookProject>) => void;
  onDelete?: (bookId: string) => void;
  onClose: () => void;
  /** The story as currently saved (the `book` prop is a snapshot taken when the dialog opened). */
  savedBook?: BookProject;
  onOpenRelationships?: () => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

export const StorySetupModal: React.FC<StorySetupModalProps> = ({
  isOpen,
  isNew,
  book,
  onSave,
  onDelete,
  onClose,
  savedBook,
  onOpenRelationships,
  lang,
  themeMode,
}) => {
  const t = getTranslation(lang);
  const isLight = themeMode === 'light';

  // Core story fields
  const [title, setTitle] = React.useState('');
  const [synopsis, setSynopsis] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [customNotes, setCustomNotes] = React.useState<string[]>(['']);
  const [maturityRating, setMaturityRating] = React.useState<MaturityRating>('18+');
  const [characters, setCharacters] = React.useState<Character[]>([]);

  // Character editing state
  const [selectedCharId, setSelectedCharId] = React.useState<string | null>(null);
  const [charName, setCharName] = React.useState('');
  const [charRole, setCharRole] = React.useState<string>('Protagonist');
  const [charGender, setCharGender] = React.useState('');
  const [charAge, setCharAge] = React.useState('');
  const [charAppearance, setCharAppearance] = React.useState('');
  const [charTraits, setCharTraits] = React.useState('');
  const [charCustomNotes, setCharCustomNotes] = React.useState<string[]>(['']);
  const [showAddCharForm, setShowAddCharForm] = React.useState(false);

  // Delete confirm modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      if (isNew || !book) {
        setTitle('');
        setSynopsis('');
        setNotes('');
        setCustomNotes(['']);
        setMaturityRating('18+');
        setCharacters([]);
      } else {
        setTitle(book.title || '');
        setSynopsis(book.synopsis || '');
        setNotes(book.notes || '');
        setCustomNotes(
          book.customNotes && book.customNotes.length > 0 ? [...book.customNotes] : ['']
        );
        setMaturityRating(book.maturityRating || '18+');
        setCharacters(book.characters ? [...book.characters] : []);
      }
      setSelectedCharId(null);
      setShowAddCharForm(false);
      resetCharForm();
      setShowDeleteConfirm(false);
    }
  }, [isOpen, isNew, book]);

  const resetCharForm = () => {
    setCharName('');
    setCharRole('Protagonist');
    setCharGender('');
    setCharAge('');
    setCharAppearance('');
    setCharTraits('');
    setCharCustomNotes(['']);
  };

  // Relationships are read from the saved story, so the list updates as soon as the map is added to it.
  const savedRelationships = cleanRelationshipMap(savedBook?.relationshipMap, savedBook?.characters || []).links;

  useBackHandler(isOpen, onClose);
  useBackHandler(isOpen && showDeleteConfirm, () => setShowDeleteConfirm(false));

  if (!isOpen) return null;

  // Custom notes handlers for Story
  const handleAddCustomNote = () => {
    setCustomNotes((prev) => [...prev, '']);
  };

  const handleUpdateCustomNote = (idx: number, val: string) => {
    setCustomNotes((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleRemoveCustomNote = (idx: number) => {
    if (customNotes.length <= 1) {
      setCustomNotes(['']);
      return;
    }
    setCustomNotes((prev) => prev.filter((_, i) => i !== idx));
  };

  // Character editing selection handler
  const handleSelectCharacter = (char: Character) => {
    if (selectedCharId === char.id) {
      // Toggle off if clicked again
      setSelectedCharId(null);
      setShowAddCharForm(false);
      resetCharForm();
      return;
    }
    setSelectedCharId(char.id);
    setShowAddCharForm(true);
    setCharName(char.name || '');
    setCharRole(char.role || 'Protagonist');
    setCharGender(char.gender || '');
    setCharAge(char.age || '');
    setCharAppearance(char.appearance || '');
    setCharTraits(char.traits || '');
    setCharCustomNotes(
      char.customNotes && char.customNotes.length > 0 ? [...char.customNotes] : ['']
    );
  };

  const handleOpenNewCharForm = () => {
    setSelectedCharId(null);
    resetCharForm();
    setShowAddCharForm(true);
  };

  const handleSaveCharacter = () => {
    if (!charName.trim()) return;
    const cleanNotes = charCustomNotes.map((n) => n.trim()).filter(Boolean);

    if (selectedCharId) {
      // Update existing character
      setCharacters((prev) =>
        prev.map((c) => {
          if (c.id !== selectedCharId) return c;
          return {
            ...c,
            name: charName.trim(),
            role: charRole as any,
            gender: charGender.trim() || undefined,
            age: charAge.trim() || undefined,
            appearance: charAppearance.trim() || undefined,
            traits: charTraits.trim() || '',
            customNotes: cleanNotes.length > 0 ? cleanNotes : undefined,
          };
        })
      );
    } else {
      // Add new character
      const newChar: Character = {
        id: 'char-' + Date.now(),
        name: charName.trim(),
        role: charRole as any,
        gender: charGender.trim() || undefined,
        age: charAge.trim() || undefined,
        appearance: charAppearance.trim() || undefined,
        traits: charTraits.trim() || '',
        motivation: '',
        flawOrSecret: '',
        voiceTone: '',
        customNotes: cleanNotes.length > 0 ? cleanNotes : undefined,
        avatarColor: charRole === 'Love Interest' ? '#ec4899' : '#f59e0b',
      };
      setCharacters((prev) => [...prev, newChar]);
    }

    setSelectedCharId(null);
    setShowAddCharForm(false);
    resetCharForm();
  };

  const handleDeleteCharacter = (charId: string) => {
    setCharacters((prev) => prev.filter((c) => c.id !== charId));
    if (selectedCharId === charId) {
      setSelectedCharId(null);
      setShowAddCharForm(false);
      resetCharForm();
    }
  };

  // Submit whole story
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCustomNotes = customNotes.map((n) => n.trim()).filter(Boolean);

    onSave({
      title: title.trim() || (lang === 'vi' ? 'Truyện chưa đặt tên' : 'Untitled Story'),
      synopsis: synopsis.trim(),
      notes: notes.trim(),
      customNotes: cleanCustomNotes.length > 0 ? cleanCustomNotes : undefined,
      maturityRating,
      characters,
    });
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end @min-[640px]:items-center justify-center overlay-safe bg-black/75 backdrop-blur-xs animate-in fade-in select-none">
        <div
          className={`relative w-full @min-[640px]:max-w-2xl rounded-t-3xl @min-[640px]:rounded-2xl shadow-2xl border overflow-hidden flex flex-col sheet-safe transition-colors ${
            isLight
              ? 'bg-white text-neutral-900 border-neutral-300'
              : 'bg-neutral-900 text-neutral-100 border-neutral-800'
          }`}
        >
          {/* Mobile swipe handle */}
          <div className="@min-[640px]:hidden w-10 h-1 bg-neutral-400/40 rounded-full mx-auto my-2.5" />

          {/* Modal Header */}
          <div
            className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
              isLight ? 'border-neutral-200 bg-neutral-50/80' : 'border-neutral-800 bg-neutral-950/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold">
                  {isNew
                    ? (lang === 'vi' ? 'Tạo truyện mới' : 'Create New Story')
                    : (lang === 'vi' ? 'Thiết lập truyện' : 'Story Setup')}
                </h2>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {isNew
                    ? (lang === 'vi' ? 'Nhập thông tin tác phẩm mới' : 'Enter your new story information')
                    : (lang === 'vi' ? 'Chỉnh sửa thông tin tác phẩm' : 'Modify story information')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 @min-[640px]:p-5 space-y-4 text-xs">
            {/* 1. Tên truyện */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                {lang === 'vi' ? 'Tên truyện' : 'Story Title'} *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'vi' ? 'Nhập tên truyện...' : 'Enter story title...'}
                className={`w-full py-2.5 px-3 rounded-xl border text-sm font-semibold outline-none transition-colors ${
                  isLight
                    ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
                }`}
              />
            </div>

            {/* 2. Mô tả */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                {lang === 'vi' ? 'Mô tả' : 'Description'}
              </label>
              <textarea
                rows={3}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder={lang === 'vi' ? 'Nhập mô tả...' : 'Enter description...'}
                className={`w-full p-3 rounded-xl border text-xs outline-none leading-relaxed transition-colors ${
                  isLight
                    ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
                }`}
              />
            </div>

            {/* 3. Ghi chú */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                {lang === 'vi' ? 'Ghi chú' : 'Notes'}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === 'vi' ? 'Nhập ghi chú...' : 'Enter notes...'}
                className={`w-full p-3 rounded-xl border text-xs outline-none leading-relaxed transition-colors ${
                  isLight
                    ? 'bg-neutral-50 border-neutral-300 text-neutral-900 focus:border-amber-500'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
                }`}
              />
            </div>

            {/* 4. Khác - Có thể thêm vô số mục 'khác', khi viết xong ấn lưu sẽ tạo 1 mục khác, bấm '+' để thêm nữa */}
            <div
              className={`p-3.5 rounded-2xl border space-y-2.5 ${
                isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {lang === 'vi' ? 'Khác' : 'Other'}
                </span>
                <button
                  type="button"
                  onClick={handleAddCustomNote}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer min-h-[32px] px-2 py-1 rounded-lg hover:bg-amber-500/10 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Thêm mục khác (+)' : 'Add (+)'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {customNotes.map((note, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => handleUpdateCustomNote(idx, e.target.value)}
                      placeholder={lang === 'vi' ? `Nhập thông tin khác #${idx + 1}...` : `Enter other info #${idx + 1}...`}
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs outline-none transition-colors ${
                        isLight
                          ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-100 focus:border-amber-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomNote(idx)}
                      className="p-2 text-neutral-400 hover:text-rose-500 rounded-lg cursor-pointer transition-colors"
                      title={t.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Độ tuổi độc giả: PG / 13+ / 18+ / 21+ - chỉ hiện số độ tuổi, không chiếm diện tích */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 block">
                  {lang === 'vi' ? 'Độ tuổi độc giả' : 'Age Rating'}
                </span>
                <span className="text-[10px] text-neutral-400">
                  {maturityRating === '21+'
                    ? (lang === 'vi' ? 'Trần trụi, 21+' : '21+ Uncensored')
                    : maturityRating === '18+'
                    ? (lang === 'vi' ? 'Trưởng thành, 18+' : '18+ Mature')
                    : maturityRating === '13+'
                    ? (lang === 'vi' ? 'Thiếu niên, 13+' : '13+ Teen')
                    : (lang === 'vi' ? 'Đại chúng, PG' : 'PG General')}
                </span>
              </div>

              {/* Compact buttons: PG / 13+ / 18+ / 21+ */}
              <div className="grid grid-cols-4 gap-1 shrink-0">
                {(['PG', '13+', '18+', '21+'] as MaturityRating[]).map((r) => {
                  const isSelected = maturityRating === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMaturityRating(r)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[36px] ${
                        isSelected
                          ? r === '21+'
                            ? 'bg-purple-600 text-white border-purple-500 shadow-sm'
                            : r === '18+'
                            ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                            : r === '13+'
                            ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-sm'
                            : 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : isLight
                          ? 'bg-white border-neutral-300 text-neutral-600 hover:bg-neutral-100'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Tạo nhân vật trong thiết lập truyện (giữ nguyên, khi bấm vào nhân vật bất kỳ, toàn bộ thông tin đã nhập sẽ hiện ra, người dùng có thể thêm bớt, thay đổi) */}
            <div
              className={`p-3.5 rounded-2xl border space-y-3 ${
                isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-500" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    {lang === 'vi' ? 'Nhân vật' : 'Characters'} ({characters.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenNewCharForm}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer min-h-[32px] px-2 py-1 rounded-lg hover:bg-amber-500/10 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? '+ Thêm nhân vật' : '+ Add Character'}</span>
                </button>
              </div>

              {/* Characters list: click to expand / edit all info */}
              {characters.length === 0 ? (
                <p className="text-[11px] text-neutral-400 italic py-1">
                  {lang === 'vi' ? 'Chưa có nhân vật nào. Bấm "+ Thêm nhân vật" để tạo.' : 'No characters yet.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 @min-[640px]:grid-cols-2 gap-2">
                  {characters.map((c) => {
                    const isSelected = selectedCharId === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleSelectCharacter(c)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 text-amber-500 ring-1 ring-amber-500/30'
                            : isLight
                            ? 'bg-white border-neutral-200 text-neutral-800 hover:border-amber-400'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-amber-500/40'
                        }`}
                      >
                        <div className="truncate min-w-0 pr-2">
                          <div className="flex items-center gap-1.5 font-bold truncate">
                            <span>{c.name}</span>
                            {c.gender && (
                              <span className="text-[10px] text-neutral-400 font-normal">
                                ({c.gender})
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {c.role} {c.age ? `• ${c.age}` : ''} {c.traits ? `• ${c.traits}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectCharacter(c);
                            }}
                            className="p-1 text-neutral-400 hover:text-amber-500"
                            title={t.edit}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCharacter(c.id);
                            }}
                            className="p-1 text-neutral-400 hover:text-rose-500"
                            title={t.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Character Detail / Edit Form */}
              {showAddCharForm && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 mt-2 animate-in fade-in ${
                    isLight ? 'bg-white border-amber-300' : 'bg-neutral-900 border-amber-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between border-b pb-1.5 border-neutral-200 dark:border-neutral-800">
                    <span className="text-[11px] font-bold text-amber-500">
                      {selectedCharId
                        ? (lang === 'vi' ? 'Chỉnh sửa nhân vật' : 'Edit Character')
                        : (lang === 'vi' ? 'Tạo nhân vật mới' : 'Add Character')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddCharForm(false);
                        setSelectedCharId(null);
                        resetCharForm();
                      }}
                      className="text-[10px] text-neutral-400 hover:text-neutral-200"
                    >
                      {t.cancel}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 @min-[640px]:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                        {lang === 'vi' ? 'Tên nhân vật *' : 'Name *'}
                      </label>
                      <input
                        type="text"
                        value={charName}
                        onChange={(e) => setCharName(e.target.value)}
                        placeholder={lang === 'vi' ? 'Nhập tên...' : 'Enter name...'}
                        className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none ${
                          isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                        {lang === 'vi' ? 'Vai trò' : 'Role'}
                      </label>
                      <select
                        value={charRole}
                        onChange={(e) => setCharRole(e.target.value)}
                        className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none cursor-pointer ${
                          isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                        }`}
                      >
                        <option value="Protagonist">Protagonist</option>
                        <option value="Love Interest">Love Interest</option>
                        <option value="Antagonist">Antagonist</option>
                        <option value="Rival">Rival</option>
                        <option value="Deuteragonist">Deuteragonist</option>
                        <option value="Supporting">Supporting</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                        {lang === 'vi' ? 'Giới tính' : 'Gender'}
                      </label>
                      <input
                        type="text"
                        value={charGender}
                        onChange={(e) => setCharGender(e.target.value)}
                        placeholder={lang === 'vi' ? 'Nam / Nữ...' : 'Male / Female...'}
                        className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none ${
                          isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 @min-[640px]:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                        {lang === 'vi' ? 'Tuổi' : 'Age'}
                      </label>
                      <input
                        type="text"
                        value={charAge}
                        onChange={(e) => setCharAge(e.target.value)}
                        placeholder={lang === 'vi' ? 'Nhập tuổi...' : 'Enter age...'}
                        className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none ${
                          isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                        {lang === 'vi' ? 'Ngoại hình' : 'Appearance'}
                      </label>
                      <input
                        type="text"
                        value={charAppearance}
                        onChange={(e) => setCharAppearance(e.target.value)}
                        placeholder={lang === 'vi' ? 'Nhập ngoại hình...' : 'Enter appearance...'}
                        className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none ${
                          isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-neutral-400 mb-0.5">
                      {lang === 'vi' ? 'Tính cách / Khí chất' : 'Personality / Traits'}
                    </label>
                    <input
                      type="text"
                      value={charTraits}
                      onChange={(e) => setCharTraits(e.target.value)}
                      placeholder={lang === 'vi' ? 'Nhập tính cách...' : 'Enter personality...'}
                      className={`w-full py-1.5 px-2.5 rounded-lg border text-xs outline-none ${
                        isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                      }`}
                    />
                  </div>

                  {/* Character Custom Notes (Khác) */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-neutral-400">
                        {lang === 'vi' ? 'Thông tin khác của nhân vật' : 'Other Character Details'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCharCustomNotes((prev) => [...prev, ''])}
                        className="text-[10px] text-amber-500 hover:underline font-bold"
                      >
                        + {lang === 'vi' ? 'Thêm mục' : 'Add'}
                      </button>
                    </div>
                    {charCustomNotes.map((cn, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={cn}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCharCustomNotes((prev) => {
                              const copy = [...prev];
                              copy[i] = val;
                              return copy;
                            });
                          }}
                          placeholder={lang === 'vi' ? `Mục khác #${i + 1}...` : `Detail #${i + 1}...`}
                          className={`flex-1 py-1 px-2.5 rounded-lg border text-xs outline-none ${
                            isLight ? 'bg-neutral-50 border-neutral-300' : 'bg-neutral-950 border-neutral-800'
                          }`}
                        />
                        {charCustomNotes.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCharCustomNotes((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="p-1 text-neutral-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleSaveCharacter}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-neutral-950 font-bold text-xs cursor-pointer min-h-[34px]"
                    >
                      {selectedCharId
                        ? (lang === 'vi' ? 'Lưu thay đổi nhân vật' : 'Save Character')
                        : (lang === 'vi' ? 'Thêm nhân vật' : 'Add Character')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 7. Mối quan hệ: các đường nối đã thêm vào truyện từ sơ đồ quan hệ */}
            {!isNew && book && (
              <div
                className={`p-3.5 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-neutral-50/70 border-neutral-200' : 'bg-neutral-950/60 border-neutral-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-amber-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      {lang === 'vi' ? 'Mối quan hệ' : 'Relationships'} ({savedRelationships.length})
                    </span>
                  </div>
                  {onOpenRelationships && (
                    <button
                      type="button"
                      onClick={onOpenRelationships}
                      className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer min-h-[32px] px-2 py-1 rounded-lg hover:bg-amber-500/10 transition-colors"
                    >
                      <span>{lang === 'vi' ? 'Mở sơ đồ quan hệ' : 'Open relationship map'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {savedRelationships.length === 0 ? (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
                    {lang === 'vi'
                      ? 'Chưa có mối quan hệ nào. Mở sơ đồ, nối các nhân vật rồi bấm "Thêm vào truyện" để AI dùng làm dữ kiện khi tạo cảnh.'
                      : 'No relationships yet. Open the map, link characters, then press "Add to story" so the AI uses them as facts.'}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {savedRelationships.map((link) => {
                      const info = describeRelationship(link, savedBook?.characters || [], lang);
                      const color = tierColor(link.tier);
                      const tier = tierLabel(link, lang);
                      return (
                        <div
                          key={link.id}
                          className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${
                            isLight ? 'bg-white border-neutral-200' : 'bg-neutral-900 border-neutral-800'
                          }`}
                        >
                          <span className="w-1 self-stretch rounded-full shrink-0" style={{ background: color }} />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold">{info.names}</span>
                              {tier && (
                                <span
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full border"
                                  style={{ color, borderColor: color }}
                                >
                                  {tier}
                                </span>
                              )}
                            </div>
                            {info.details.length > 0 && (
                              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal">
                                {info.details.join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Bottom Form Actions: Lưu truyện & Xoá truyện */}
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
              {/* Nút xoá truyện: Chỉ hiện với truyện đã lưu, có pop up xác nhận */}
              {!isNew && book && onDelete ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 border border-rose-500/30 transition-colors cursor-pointer min-h-[44px]"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Xoá truyện' : 'Delete Story'}</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer min-h-[44px] ${
                    isLight
                      ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700'
                      : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300'
                  }`}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer min-h-[44px] active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Lưu truyện' : 'Save Story'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation pop-up for story deletion */}
      {showDeleteConfirm && book && onDelete && (
        <DeleteConfirmModal
          isOpen={showDeleteConfirm}
          storyTitle={book.title}
          onConfirm={() => {
            onDelete(book.id);
            setShowDeleteConfirm(false);
            onClose();
          }}
          onCancel={() => setShowDeleteConfirm(false)}
          lang={lang}
          themeMode={themeMode}
        />
      )}
    </>
  );
};
