import React from 'react';
import { ArrowLeftRight, Check, Link2, Network, Plus, Trash2, X } from 'lucide-react';
import {
  AppLanguage,
  AppThemeMode,
  BookProject,
  CharacterRelationship,
  RelationshipMap,
  RelationshipNode,
  RelationshipTier,
} from '../types/story';
import {
  RELATIONSHIP_TIERS,
  UNSET_TIER_COLOR,
  cleanRelationshipMap,
  getTierInfo,
  splitRelationRoles,
  tierColor,
  tierLabel,
} from '../utils/relationships';
import { useBackHandler } from '../native/backButton';

interface RelationshipMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: BookProject;
  /** "Add to story": stores the map on the book so the AI and the story setup use it. */
  onSave: (map: RelationshipMap) => void;
  lang: AppLanguage;
  themeMode: AppThemeMode;
}

// The drawing surface is a fixed-size sheet the author can scroll around.
const SURFACE_W = 1600;
const SURFACE_H = 1000;
const NODE_MARGIN = 70;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const RelationshipMapModal: React.FC<RelationshipMapModalProps> = ({
  isOpen,
  onClose,
  book,
  onSave,
  lang,
  themeMode,
}) => {
  const vi = lang === 'vi';
  const tr = (viText: string, enText: string) => (vi ? viText : enText);
  const isLight = themeMode === 'light';
  const characters = book.characters || [];
  /** Phones and tablets: no right-click, so the wording talks about tapping. */
  const isTouch = React.useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches,
    []
  );

  const [nodes, setNodes] = React.useState<RelationshipNode[]>([]);
  const [links, setLinks] = React.useState<CharacterRelationship[]>([]);
  const [selectedLinkId, setSelectedLinkId] = React.useState<string | null>(null);
  /** Set while the author is drawing a line: the character the line starts from. */
  const [linkingFromId, setLinkingFromId] = React.useState<string | null>(null);
  const [pointer, setPointer] = React.useState<{ x: number; y: number } | null>(null);
  const [isDirty, setIsDirty] = React.useState(false);
  const [confirmClose, setConfirmClose] = React.useState(false);

  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{ id: string; startX: number; startY: number; nodeX: number; nodeY: number; moved: boolean } | null>(null);

  // Start every session from what is saved on the story.
  React.useEffect(() => {
    if (!isOpen) return;
    const clean = cleanRelationshipMap(book.relationshipMap, book.characters || []);
    setNodes(clean.nodes);
    setLinks(clean.links);
    setSelectedLinkId(null);
    setLinkingFromId(null);
    setPointer(null);
    setIsDirty(false);
    setConfirmClose(false);
    // Only when the dialog opens or another story is shown; saving must not reset the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, book.id]);

  const requestClose = () => {
    if (isDirty && !confirmClose) {
      setConfirmClose(true);
      return;
    }
    onClose();
  };
  useBackHandler(isOpen, requestClose);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (linkingFromId) setLinkingFromId(null);
      else if (selectedLinkId) setSelectedLinkId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, linkingFromId, selectedLinkId]);

  if (!isOpen) return null;

  const nameOf = (id: string) => characters.find((c) => c.id === id)?.name || '?';
  const nodeOf = (id: string) => nodes.find((n) => n.characterId === id);
  const markDirty = () => {
    setIsDirty(true);
    setConfirmClose(false);
  };

  /** Screen pixels per surface pixel (the app can be zoomed in Settings). */
  const surfaceScale = () => {
    const el = surfaceRef.current;
    if (!el || !el.offsetWidth) return 1;
    return el.getBoundingClientRect().width / el.offsetWidth || 1;
  };
  const toSurfacePoint = (clientX: number, clientY: number) => {
    const el = surfaceRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const scale = surfaceScale();
    return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
  };

  // --- Characters on the map ---
  const addCharacter = (characterId: string) => {
    setNodes((prev) => {
      if (prev.some((n) => n.characterId === characterId)) return prev;
      // Lay new cards out in rows that fit the visible width, so they start on screen (phones
      // included) and never on top of each other.
      const visibleWidth = (surfaceRef.current?.parentElement?.clientWidth || SURFACE_W) - 20;
      const columns = clamp(Math.floor(visibleWidth / 185), 2, 5);
      const index = prev.length;
      const x = 100 + (index % columns) * 185;
      const y = 80 + (Math.floor(index / columns) % 7) * 130;
      return [...prev, { characterId, x, y }];
    });
    markDirty();
  };

  const removeCharacter = (characterId: string) => {
    setNodes((prev) => prev.filter((n) => n.characterId !== characterId));
    setLinks((prev) => prev.filter((l) => l.fromId !== characterId && l.toId !== characterId));
    if (linkingFromId === characterId) setLinkingFromId(null);
    markDirty();
  };

  // --- Lines ---
  const connect = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const existing = links.find(
      (l) => (l.fromId === fromId && l.toId === toId) || (l.fromId === toId && l.toId === fromId)
    );
    if (existing) {
      setSelectedLinkId(existing.id);
      return;
    }
    const link: CharacterRelationship = { id: `rel-${Date.now()}-${links.length}`, fromId, toId };
    setLinks((prev) => [...prev, link]);
    setSelectedLinkId(link.id);
    markDirty();
  };

  const updateLink = (id: string, patch: Partial<CharacterRelationship>) => {
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    markDirty();
  };

  const deleteLink = (id: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
    setSelectedLinkId(null);
    markDirty();
  };

  // --- Dragging cards / picking the second character of a line ---
  const handleNodePointerDown = (e: React.PointerEvent, node: RelationshipNode) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: node.characterId, startX: e.clientX, startY: e.clientY, nodeX: node.x, nodeY: node.y, moved: false };
  };

  const handleNodePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const scale = surfaceScale();
    const dx = (e.clientX - drag.startX) / scale;
    const dy = (e.clientY - drag.startY) / scale;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    const x = clamp(drag.nodeX + dx, NODE_MARGIN, SURFACE_W - NODE_MARGIN);
    const y = clamp(drag.nodeY + dy, 40, SURFACE_H - 40);
    setNodes((prev) => prev.map((n) => (n.characterId === drag.id ? { ...n, x, y } : n)));
  };

  const handleNodePointerUp = (node: RelationshipNode) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    if (drag.moved) {
      markDirty();
      return;
    }
    // A plain click: finish the line that is being drawn.
    if (linkingFromId && linkingFromId !== node.characterId) {
      connect(linkingFromId, node.characterId);
      setLinkingFromId(null);
      setPointer(null);
    }
  };

  const handleSave = () => {
    const cleanLinks = links.map((l) => ({
      ...l,
      customTier: l.customTier?.trim() || undefined,
      relation: l.relation?.trim() || undefined,
      fromCallsTo: l.fromCallsTo?.trim() || undefined,
      toCallsFrom: l.toCallsFrom?.trim() || undefined,
      notes: (l.notes || []).map((n) => n.trim()).filter(Boolean),
    }));
    onSave({ nodes, links: cleanLinks });
    setIsDirty(false);
    setConfirmClose(false);
  };

  const selectedLink = links.find((l) => l.id === selectedLinkId);
  const linkingNode = linkingFromId ? nodeOf(linkingFromId) : undefined;

  const panelClass = isLight ? 'bg-white border-neutral-300 text-neutral-900' : 'bg-neutral-900 border-neutral-800 text-neutral-100';
  const inputClass = `w-full py-2 px-2.5 rounded-lg border text-xs outline-none transition-colors ${
    isLight
      ? 'bg-white border-neutral-300 text-neutral-900 focus:border-amber-500'
      : 'bg-neutral-950 border-neutral-800 text-neutral-100 focus:border-amber-500'
  }`;
  const labelClass = 'text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400';

  return (
    <div className="fixed inset-0 z-[55] flex items-stretch justify-center overlay-safe bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div className={`relative w-full min-w-0 sheet-safe rounded-t-3xl @min-[640px]:rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${panelClass}`}>
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Network className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate">
                {tr('Mối quan hệ', 'Relationships')} · {book.title}
              </h2>
              <p className="tt-rel-hint text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug line-clamp-2 @min-[640px]:line-clamp-1">
                {isTouch
                  ? tr(
                      'Chọn nhân vật, chạm biểu tượng nối rồi chạm nhân vật thứ hai. Chạm vào nhãn trên đường nối để thêm thông tin.',
                      'Pick characters, tap the link icon, then tap a second one. Tap a line label to add details.'
                    )
                  : tr(
                      'Chọn nhân vật, bấm biểu tượng nối trên một nhân vật rồi bấm nhân vật thứ hai. Chuột phải vào đường nối để thêm thông tin.',
                      'Pick characters, press the link icon on one, then click a second. Right-click a line to add details.'
                    )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-neutral-500/10 cursor-pointer shrink-0"
            title={tr('Đóng', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Characters of the story */}
        <div className="px-4 py-2.5 border-b border-neutral-200 dark:border-neutral-800 shrink-0 flex items-center gap-2 flex-wrap max-h-28 overflow-y-auto">
          <span className={labelClass}>{tr('Nhân vật của truyện', 'Story characters')}</span>
          {characters.length === 0 ? (
            <span className="text-[11px] text-neutral-500">
              {tr('Truyện chưa có nhân vật. Hãy thêm nhân vật trong Thiết lập truyện trước.', 'This story has no characters yet. Add them in Story setup first.')}
            </span>
          ) : (
            characters.map((character) => {
              const onMap = !!nodeOf(character.id);
              return (
                <button
                  key={character.id}
                  type="button"
                  onClick={() => (onMap ? removeCharacter(character.id) : addCharacter(character.id))}
                  title={onMap ? tr('Bấm để gỡ khỏi sơ đồ', 'Click to remove from the map') : tr('Bấm để thêm vào sơ đồ', 'Click to add to the map')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition-colors ${
                    onMap
                      ? 'bg-amber-500 border-amber-500 text-neutral-950'
                      : isLight
                      ? 'bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100'
                      : 'bg-neutral-950 border-neutral-700 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  {onMap ? <Check className="w-3 h-3 stroke-[3]" /> : <Plus className="w-3 h-3" />}
                  <span>{character.name}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Map */}
        <div className="relative flex-1 min-h-0">
          <div className={`absolute inset-0 overflow-auto ${isLight ? 'bg-neutral-100' : 'bg-neutral-950'}`}>
            <div
              ref={surfaceRef}
              className="relative select-none"
              style={{
                width: SURFACE_W,
                height: SURFACE_H,
                backgroundImage: `radial-gradient(${isLight ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.10)'} 1px, transparent 1px)`,
                backgroundSize: '24px 24px',
              }}
              onPointerMove={(e) => linkingFromId && setPointer(toSurfacePoint(e.clientX, e.clientY))}
              onClick={(e) => {
                // Click on empty paper: stop drawing / close the editor.
                if (e.target !== e.currentTarget) return;
                setLinkingFromId(null);
                setPointer(null);
                setSelectedLinkId(null);
              }}
            >
              <svg width={SURFACE_W} height={SURFACE_H} className="absolute inset-0" style={{ pointerEvents: 'none' }}>
                {links.map((link) => {
                  const a = nodeOf(link.fromId);
                  const b = nodeOf(link.toId);
                  if (!a || !b) return null;
                  const selected = link.id === selectedLinkId;
                  const open = (e: React.MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedLinkId(link.id);
                  };
                  return (
                    <g key={link.id}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={tierColor(link.tier)}
                        strokeWidth={selected ? 5 : 3}
                        strokeLinecap="round"
                        strokeDasharray={link.tier ? undefined : '7 6'}
                      />
                      {/* Wide invisible line so the thin one is easy to hit */}
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="transparent"
                        strokeWidth={20}
                        style={{ pointerEvents: 'stroke', cursor: 'context-menu' }}
                        onContextMenu={open}
                        onClick={open}
                      />
                    </g>
                  );
                })}
                {linkingNode && pointer && (
                  <line
                    x1={linkingNode.x}
                    y1={linkingNode.y}
                    x2={pointer.x}
                    y2={pointer.y}
                    stroke={UNSET_TIER_COLOR}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                )}
              </svg>

              {/* Label in the middle of every line */}
              {links.map((link) => {
                const a = nodeOf(link.fromId);
                const b = nodeOf(link.toId);
                if (!a || !b) return null;
                const color = tierColor(link.tier);
                const text = link.relation?.trim() || tierLabel(link, lang) || (isTouch ? tr('Chạm để thêm thông tin', 'Tap to add details') : tr('Chuột phải để thêm thông tin', 'Right-click to add details'));
                const open = (e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedLinkId(link.id);
                };
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={open}
                    onContextMenu={open}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap cursor-context-menu ${
                      isLight ? 'bg-white' : 'bg-neutral-900'
                    } ${link.id === selectedLinkId ? 'ring-2 ring-offset-0' : ''}`}
                    style={{ left: (a.x + b.x) / 2, top: (a.y + b.y) / 2, borderColor: color, color, ['--tw-ring-color' as any]: color }}
                  >
                    {text}
                  </button>
                );
              })}

              {/* Character cards */}
              {nodes.map((node) => {
                const isSource = linkingFromId === node.characterId;
                const isTarget = !!linkingFromId && !isSource;
                const name = nameOf(node.characterId);
                return (
                  <div
                    key={node.characterId}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onPointerMove={handleNodePointerMove}
                    onPointerUp={() => handleNodePointerUp(node)}
                    onPointerCancel={() => (dragRef.current = null)}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 pl-2 pr-1 py-1.5 rounded-xl border shadow-md ${
                      isLight ? 'bg-white border-neutral-300' : 'bg-neutral-900 border-neutral-700'
                    } ${isSource ? 'ring-2 ring-amber-500' : ''} ${isTarget ? 'cursor-crosshair hover:border-amber-500' : 'cursor-grab active:cursor-grabbing'}`}
                    style={{ left: node.x, top: node.y, touchAction: 'none' }}
                  >
                    <span className="w-7 h-7 rounded-full bg-amber-500 text-neutral-950 text-xs font-bold flex items-center justify-center shrink-0">
                      {name.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    <span className="text-xs font-bold max-w-[130px] truncate">{name}</span>
                    <span className="flex items-center" onPointerDown={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          setPointer(null);
                          setLinkingFromId(isSource ? null : node.characterId);
                        }}
                        title={tr('Nối với nhân vật khác', 'Link to another character')}
                        className={`p-2.5 @min-[640px]:p-1.5 rounded-lg cursor-pointer ${
                          isSource ? 'bg-amber-500 text-neutral-950' : 'text-neutral-400 hover:text-amber-500 hover:bg-amber-500/10'
                        }`}
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCharacter(node.characterId)}
                        title={tr('Gỡ khỏi sơ đồ', 'Remove from the map')}
                        className="p-2.5 @min-[640px]:p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {nodes.length === 0 && characters.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6">
              <p className="text-xs text-neutral-500 text-center max-w-xs leading-relaxed">
                {tr('Bấm vào tên nhân vật ở phía trên để đưa họ vào sơ đồ.', 'Click a character name above to place them on the map.')}
              </p>
            </div>
          )}

          {linkingFromId && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-amber-500 text-neutral-950 text-[11px] font-bold shadow-lg flex items-center gap-2">
              <span>
                {tr(`Bấm vào nhân vật để nối với ${nameOf(linkingFromId)}`, `Click a character to link with ${nameOf(linkingFromId)}`)}
              </span>
              <button type="button" onClick={() => setLinkingFromId(null)} className="cursor-pointer" title={tr('Hủy', 'Cancel')}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Editor for the selected line */}
          {selectedLink && (
            <LinkEditor
              key={selectedLink.id}
              link={selectedLink}
              fromName={nameOf(selectedLink.fromId)}
              toName={nameOf(selectedLink.toId)}
              lang={lang}
              panelClass={panelClass}
              inputClass={inputClass}
              labelClass={labelClass}
              isLight={isLight}
              onChange={(patch) => updateLink(selectedLink.id, patch)}
              onDelete={() => deleteLink(selectedLink.id)}
              onClose={() => setSelectedLinkId(null)}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-neutral-200 dark:border-neutral-800 shrink-0 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap text-[11px] text-neutral-500 dark:text-neutral-400">
            {RELATIONSHIP_TIERS.map((tier) => (
              <span key={tier.id} className="flex items-center gap-1.5">
                <span className="w-5 h-[3px] rounded-full" style={{ background: tier.color }} />
                {tier.label[vi ? 'vi' : 'en']}
              </span>
            ))}
            <span>
              · {nodes.length} {tr('nhân vật', 'characters')} · {links.length} {tr('mối quan hệ', 'relationships')}
            </span>
          </div>

          {confirmClose ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-rose-500">
                {tr('Có thay đổi chưa thêm vào truyện.', 'Changes have not been added to the story.')}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 cursor-pointer min-h-[38px]"
              >
                {tr('Bỏ thay đổi', 'Discard')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClose(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-neutral-300 dark:border-neutral-700 cursor-pointer min-h-[38px]"
              >
                {tr('Tiếp tục sửa', 'Keep editing')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={requestClose}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-300 dark:border-neutral-700 cursor-pointer min-h-[38px]"
              >
                {tr('Đóng', 'Close')}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!isDirty}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer min-h-[38px] disabled:opacity-60 disabled:cursor-default"
              >
                {isDirty ? <Plus className="w-3.5 h-3.5 stroke-[3]" /> : <Check className="w-3.5 h-3.5 stroke-[3]" />}
                <span>
                  {isDirty
                    ? tr('Thêm vào truyện', 'Add to story')
                    : book.relationshipMap?.links?.length
                    ? tr('Đã thêm vào truyện', 'Added to story')
                    : tr('Thêm vào truyện', 'Add to story')}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface LinkEditorProps {
  link: CharacterRelationship;
  fromName: string;
  toName: string;
  lang: AppLanguage;
  panelClass: string;
  inputClass: string;
  labelClass: string;
  isLight: boolean;
  onChange: (patch: Partial<CharacterRelationship>) => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Side panel opened by right-clicking a line: tier, relation, forms of address, extra notes. */
const LinkEditor: React.FC<LinkEditorProps> = ({
  link,
  fromName,
  toName,
  lang,
  panelClass,
  inputClass,
  labelClass,
  isLight,
  onChange,
  onDelete,
  onClose,
}) => {
  const vi = lang === 'vi';
  const tr = (viText: string, enText: string) => (vi ? viText : enText);
  const tier = getTierInfo(link.tier);
  const presets = tier ? tier.presets[vi ? 'vi' : 'en'] : [];
  const roles = splitRelationRoles(link.relation);
  const notes = link.notes && link.notes.length > 0 ? link.notes : [''];

  const setTier = (next: RelationshipTier) => {
    if (next === link.tier) return;
    // Presets differ per tier, so a relation picked for the old tier no longer applies.
    onChange({ tier: next, relation: undefined, customTier: next === 'other' ? link.customTier : undefined });
  };

  const swapDirection = () =>
    onChange({ fromId: link.toId, toId: link.fromId, fromCallsTo: link.toCallsFrom, toCallsFrom: link.fromCallsTo });

  const updateNote = (index: number, value: string) => {
    const next = [...notes];
    next[index] = value;
    onChange({ notes: next });
  };

  return (
    <div
      className={`absolute inset-x-0 bottom-0 max-h-[78%] rounded-t-2xl @min-[640px]:inset-x-auto @min-[640px]:top-3 @min-[640px]:right-3 @min-[640px]:bottom-3 @min-[640px]:max-h-none @min-[640px]:w-[330px] @min-[640px]:rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${panelClass}`}
      onContextMenu={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
        <span className="text-xs font-bold truncate">
          {fromName} ↔ {toName}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-neutral-500/10 cursor-pointer"
          title={tr('Đóng', 'Close')}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* 1. Tier */}
        <div className="space-y-1.5">
          <div className={labelClass}>{tr('Cấp bậc quan hệ', 'Relationship tier')}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {RELATIONSHIP_TIERS.map((item) => {
              const selected = item.id === link.tier;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTier(item.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer text-left ${
                    selected ? '' : isLight ? 'border-neutral-300 hover:bg-neutral-100' : 'border-neutral-800 hover:bg-neutral-800'
                  }`}
                  style={selected ? { borderColor: item.color, background: `${item.color}22`, color: item.color } : undefined}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                  {item.label[vi ? 'vi' : 'en']}
                </button>
              );
            })}
          </div>
          {link.tier === 'other' && (
            <input
              className={inputClass}
              value={link.customTier || ''}
              onChange={(e) => onChange({ customTier: e.target.value })}
              placeholder={tr('Nhập cấp bậc, vd: Sư môn, Tình cảm, Công việc…', 'Name the tier, e.g. Sect, Romance, Work…')}
            />
          )}
        </div>

        {/* 2. Relation (depends on the tier) */}
        <div className="space-y-1.5">
          <div className={labelClass}>{tr('Mối quan hệ', 'Relation')}</div>
          {!link.tier ? (
            <p className="text-[11px] text-neutral-500">{tr('Chọn cấp bậc trước để xem các mối quan hệ gợi ý.', 'Pick a tier first to see suggested relations.')}</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => {
                  const selected = link.relation === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChange({ relation: selected ? undefined : preset })}
                      className={`px-2 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
                        selected ? '' : isLight ? 'border-neutral-300 hover:bg-neutral-100' : 'border-neutral-700 hover:bg-neutral-800'
                      }`}
                      style={selected && tier ? { borderColor: tier.color, background: `${tier.color}22`, color: tier.color } : undefined}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                className={inputClass}
                value={link.relation || ''}
                onChange={(e) => onChange({ relation: e.target.value })}
                placeholder={tr('Hoặc tự nhập, vd: Mẹ kế – Con riêng', 'Or type your own, e.g. Stepmother – Stepchild')}
              />
              {roles && (
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="min-w-0">
                    <b>{fromName}</b> {tr('là', 'is')} {roles[0]} · <b>{toName}</b> {tr('là', 'is')} {roles[1]}
                  </span>
                  <button
                    type="button"
                    onClick={swapDirection}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 font-semibold cursor-pointer shrink-0 hover:bg-neutral-500/10"
                    title={tr('Đổi vai hai nhân vật', 'Swap the two roles')}
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    {tr('Đổi vai', 'Swap')}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* 3. Forms of address */}
        <div className="space-y-1.5">
          <div className={labelClass}>{tr('Xưng hô', 'Forms of address')}</div>
          <label className="block space-y-1">
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {tr(`${fromName} gọi ${toName} là`, `${fromName} calls ${toName}`)}
            </span>
            <input
              className={inputClass}
              value={link.fromCallsTo || ''}
              onChange={(e) => onChange({ fromCallsTo: e.target.value })}
              placeholder={tr('vd: con, em, cậu…', 'e.g. kid, darling…')}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {tr(`${toName} gọi ${fromName} là`, `${toName} calls ${fromName}`)}
            </span>
            <input
              className={inputClass}
              value={link.toCallsFrom || ''}
              onChange={(e) => onChange({ toCallsFrom: e.target.value })}
              placeholder={tr('vd: mẹ, anh, tớ…', 'e.g. mom, sir…')}
            />
          </label>
        </div>

        {/* 4. Extra facts */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className={labelClass}>{tr('Thêm', 'More')}</div>
            <button
              type="button"
              onClick={() => onChange({ notes: [...notes, ''] })}
              className="flex items-center gap-1 text-[11px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              {tr('Thêm thông tin', 'Add detail')}
            </button>
          </div>
          {notes.map((note, index) => (
            <div key={index} className="flex items-start gap-1.5">
              <textarea
                className={`${inputClass} resize-y min-h-[38px]`}
                rows={2}
                value={note}
                onChange={(e) => updateNote(index, e.target.value)}
                placeholder={tr('vd: đang giận nhau từ chương 3; giấu chuyện nhận nuôi…', 'e.g. not speaking since chapter 3; hiding the adoption…')}
              />
              {notes.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange({ notes: notes.filter((_, i) => i !== index) })}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title={tr('Xóa', 'Remove')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="px-3.5 py-2.5 border-t border-neutral-200 dark:border-neutral-800 shrink-0 flex items-center justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/10 px-2 py-1.5 rounded-lg cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          {tr('Xóa đường nối', 'Delete link')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
        >
          {tr('Xong', 'Done')}
        </button>
      </div>
    </div>
  );
};
