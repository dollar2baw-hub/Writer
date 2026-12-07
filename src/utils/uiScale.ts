/**
 * Interface size. The whole UI is scaled by `--ui-zoom` (see index.css) so one layout fits
 * small phones, large phones, tablets, split-screen and the reader's own preference.
 */
const UI_SCALE_STORAGE_KEY = 'inkbound_studio_ui_scale_v1';

export const UI_SCALE_MIN = 0.8;
export const UI_SCALE_MAX = 1.4;
export const UI_SCALE_STEP = 0.05;

/** The layout is designed to work down to this many CSS pixels of width. */
const MIN_LAYOUT_WIDTH = 320;
/** Floor for the automatic shrink on very narrow windows. */
const AUTO_SHRINK_FLOOR = 0.7;

const round = (n: number) => Math.round(n * 100) / 100;

export function loadUiScale(): number {
  try {
    const saved = parseFloat(localStorage.getItem(UI_SCALE_STORAGE_KEY) || '');
    if (Number.isFinite(saved)) return round(Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, saved)));
  } catch {
    /* ignore */
  }
  return 1;
}

export function saveUiScale(scale: number): void {
  try {
    localStorage.setItem(UI_SCALE_STORAGE_KEY, String(round(scale)));
  } catch {
    /* ignore */
  }
}

/** Largest scale that still leaves the layout its minimum width in the current window. */
export function maxUiScaleForWindow(): number {
  const fit = Math.floor((window.innerWidth / MIN_LAYOUT_WIDTH) / UI_SCALE_STEP) * UI_SCALE_STEP;
  return round(Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, fit)));
}

/**
 * Scale actually used: the chosen size, reduced when the window is too narrow for it
 * (small phone, split-screen, folded display) so nothing is pushed off-screen.
 */
export function effectiveUiScale(chosen: number): number {
  const fit = window.innerWidth / MIN_LAYOUT_WIDTH;
  return round(Math.max(AUTO_SHRINK_FLOOR, Math.min(chosen, fit)));
}

export function applyUiScale(chosen: number): number {
  const scale = effectiveUiScale(chosen);
  document.documentElement.style.setProperty('--ui-zoom', String(scale));
  return scale;
}
