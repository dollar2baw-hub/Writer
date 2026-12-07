// Image skins ("chủ đề"). Each skin is the same set of slots (see docs/theme-tu-tien/KHUON-GIAO-DIEN.md)
// drawn in a different style. The default skin lives in tuTien.css; every other skin is generated
// from it (scripts/gen-skin.mjs) and switched on by a class on <html>.
export type SkinId = 'tutien' | 'xmas';

export const SKINS: { id: SkinId; vi: string; en: string; ready: boolean }[] = [
  { id: 'tutien', vi: 'Tu tiên', en: 'Xianxia', ready: true },
  // Flip to true once the Christmas image set is in public/assets/theme-xmas/.
  { id: 'xmas', vi: 'Giáng sinh', en: 'Christmas', ready: false },
];

const KEY = 'writree_skin_v1';

export function loadSkin(): SkinId {
  try {
    const v = localStorage.getItem(KEY) as SkinId | null;
    const s = SKINS.find((k) => k.id === v);
    return s && s.ready ? s.id : 'tutien';
  } catch {
    return 'tutien';
  }
}

export function applySkin(id: SkinId) {
  const el = document.documentElement;
  for (const s of SKINS) el.classList.toggle(`skin-${s.id}`, s.id === id && s.id !== 'tutien');
}

export function saveSkin(id: SkinId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  applySkin(id);
}
