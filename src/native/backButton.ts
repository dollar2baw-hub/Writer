import React from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';

/**
 * Android hardware/gesture "back" handling.
 *
 * Anything that can be dismissed (sheet, drawer, fullscreen mode) registers itself while it
 * is open. Back closes the most recently opened one; with nothing open it sends the app to
 * the background instead of killing it, like a normal Android app.
 */
type BackEntry = { onBack: () => void };

const stack: BackEntry[] = [];
let listening = false;

function ensureListener() {
  if (listening || !Capacitor.isNativePlatform()) return;
  listening = true;
  NativeApp.addListener('backButton', () => {
    const top = stack[stack.length - 1];
    if (top) {
      top.onBack();
    } else {
      NativeApp.minimizeApp();
    }
  });
}

export function useBackHandler(active: boolean, onBack: () => void) {
  const latest = React.useRef(onBack);
  latest.current = onBack;

  React.useEffect(() => {
    if (!active) return;
    ensureListener();
    const entry: BackEntry = { onBack: () => latest.current() };
    stack.push(entry);
    return () => {
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [active]);
}

/** Call once at startup so "back" on the home screen minimizes even before anything was opened. */
export function initBackButton() {
  ensureListener();
}
