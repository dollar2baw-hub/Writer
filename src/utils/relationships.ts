import {
  AppLanguage,
  Character,
  CharacterRelationship,
  RelationshipMap,
  RelationshipTier,
} from '../types/story';

interface TierInfo {
  id: RelationshipTier;
  color: string;
  label: { vi: string; en: string };
  /** Relation presets; "X – Y" means the first character is X and the second is Y. */
  presets: { vi: string[]; en: string[] };
}

export const RELATIONSHIP_TIERS: TierInfo[] = [
  {
    id: 'family',
    color: '#e5484d',
    label: { vi: 'Gia đình', en: 'Family' },
    presets: {
      vi: ['Cha – Con', 'Mẹ – Con', 'Vợ – Chồng', 'Anh – Em', 'Chị – Em', 'Ông – Cháu', 'Bà – Cháu', 'Anh chị em sinh đôi'],
      en: ['Father – Child', 'Mother – Child', 'Wife – Husband', 'Older brother – Younger sibling', 'Older sister – Younger sibling', 'Grandfather – Grandchild', 'Grandmother – Grandchild', 'Twins'],
    },
  },
  {
    id: 'relative',
    color: '#f08c00',
    label: { vi: 'Người thân', en: 'Relatives' },
    presets: {
      vi: ['Anh em họ', 'Chú – Cháu', 'Bác – Cháu', 'Cô – Cháu', 'Dì – Cháu', 'Cậu – Cháu', 'Thông gia', 'Họ hàng xa'],
      en: ['Cousins', 'Uncle – Nephew/Niece', 'Aunt – Nephew/Niece', 'In-laws', 'Distant relatives'],
    },
  },
  {
    id: 'friend',
    color: '#3b82f6',
    label: { vi: 'Bạn bè', en: 'Friends' },
    presets: {
      vi: ['Bạn thân', 'Bạn bè', 'Bạn học', 'Đồng nghiệp', 'Thanh mai trúc mã', 'Người quen'],
      en: ['Best friends', 'Friends', 'Classmates', 'Colleagues', 'Childhood friends', 'Acquaintances'],
    },
  },
  {
    id: 'other',
    color: '#a855f7',
    label: { vi: 'Khác', en: 'Other' },
    presets: {
      vi: ['Người yêu', 'Thầy – Trò', 'Chủ – Tớ', 'Cấp trên – Cấp dưới', 'Đối thủ', 'Kẻ thù'],
      en: ['Lovers', 'Teacher – Student', 'Master – Servant', 'Boss – Subordinate', 'Rivals', 'Enemies'],
    },
  },
];

/** Line colour before the author has picked a tier. */
export const UNSET_TIER_COLOR = '#8b93a1';

export function getTierInfo(tier?: RelationshipTier): TierInfo | undefined {
  return RELATIONSHIP_TIERS.find((t) => t.id === tier);
}

export function tierColor(tier?: RelationshipTier): string {
  return getTierInfo(tier)?.color || UNSET_TIER_COLOR;
}

export function tierLabel(link: CharacterRelationship, lang: AppLanguage): string {
  const info = getTierInfo(link.tier);
  if (!info) return '';
  if (link.tier === 'other' && link.customTier?.trim()) return link.customTier.trim();
  return info.label[lang === 'vi' ? 'vi' : 'en'];
}

/** Splits "Mẹ – Con" into each side's role; null for symmetric relations such as "Bạn thân". */
export function splitRelationRoles(relation?: string): [string, string] | null {
  if (!relation) return null;
  const parts = relation.split(/\s+[–—-]\s+/);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;
  return [parts[0].trim(), parts[1].trim()];
}

/** Drops nodes and links whose characters are no longer in the story. */
export function cleanRelationshipMap(map: RelationshipMap | undefined, characters: Character[]): RelationshipMap {
  const ids = new Set(characters.map((c) => c.id));
  const nodes = (map?.nodes || []).filter((n) => ids.has(n.characterId));
  const onMap = new Set(nodes.map((n) => n.characterId));
  const links = (map?.links || []).filter((l) => onMap.has(l.fromId) && onMap.has(l.toId) && l.fromId !== l.toId);
  return { nodes, links };
}

/** One line of plain text for a link, used in the story setup list. */
export function describeRelationship(
  link: CharacterRelationship,
  characters: Character[],
  lang: AppLanguage
): { names: string; details: string[] } {
  const vi = lang === 'vi';
  const from = characters.find((c) => c.id === link.fromId)?.name || '?';
  const to = characters.find((c) => c.id === link.toId)?.name || '?';
  const details: string[] = [];
  if (link.relation?.trim()) details.push(link.relation.trim());
  if (link.fromCallsTo?.trim()) details.push(vi ? `${from} gọi ${to} là "${link.fromCallsTo.trim()}"` : `${from} calls ${to} "${link.fromCallsTo.trim()}"`);
  if (link.toCallsFrom?.trim()) details.push(vi ? `${to} gọi ${from} là "${link.toCallsFrom.trim()}"` : `${to} calls ${from} "${link.toCallsFrom.trim()}"`);
  (link.notes || []).filter((n) => n.trim()).forEach((n) => details.push(n.trim()));
  return { names: `${from} ↔ ${to}`, details };
}

/**
 * The relationship map as a prompt block. Sent with scene / prose requests so the
 * model writes kinship, rank and forms of address from the author's facts instead of guessing.
 */
export function buildRelationshipsContext(map: RelationshipMap | undefined, characters: Character[]): string {
  const { links } = cleanRelationshipMap(map, characters || []);
  if (links.length === 0) return '';

  const nameOf = (id: string) => characters.find((c) => c.id === id)?.name || '';
  const entries = links.map((link) => {
    const from = nameOf(link.fromId);
    const to = nameOf(link.toId);
    const lines = [`• "${from}" ↔ "${to}"`];

    const tier = tierLabel(link, 'vi');
    if (tier) lines.push(`  - Cấp bậc quan hệ: ${tier}`);

    const relation = link.relation?.trim();
    if (relation) {
      const roles = splitRelationRoles(relation);
      lines.push(
        roles
          ? `  - Mối quan hệ: ${relation} ("${from}" là ${roles[0]}, "${to}" là ${roles[1]})`
          : `  - Mối quan hệ: ${relation}`
      );
    }

    const address: string[] = [];
    if (link.fromCallsTo?.trim()) address.push(`"${from}" gọi "${to}" là "${link.fromCallsTo.trim()}"`);
    if (link.toCallsFrom?.trim()) address.push(`"${to}" gọi "${from}" là "${link.toCallsFrom.trim()}"`);
    if (address.length > 0) lines.push(`  - Xưng hô: ${address.join('; ')}`);

    const notes = (link.notes || []).map((n) => n.trim()).filter(Boolean);
    notes.forEach((n) => lines.push(`  - Thông tin thêm: ${n}`));

    return lines.join('\n');
  });

  return `=== SƠ ĐỒ MỐI QUAN HỆ NHÂN VẬT / CHARACTER RELATIONSHIP MAP (CANON FACTS) ===
[CHỈ THỊ: Đây là dữ kiện do tác giả thiết lập. BẮT BUỘC viết đúng quan hệ, vai vế và cách xưng hô dưới đây, kể cả khi nhân vật chỉ được nhắc tới chứ không có mặt trong cảnh. KHÔNG tự bịa thêm quan hệ huyết thống, không đổi vai vế, không đổi cách xưng hô.]
${entries.join('\n')}
=== HẾT SƠ ĐỒ MỐI QUAN HỆ ===

`;
}
