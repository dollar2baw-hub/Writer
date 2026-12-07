import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

/** Keep the status/navigation bar icons readable against the app's own theme. */
export function syncSystemBars(theme: 'light' | 'dark') {
  if (!Capacitor.isNativePlatform()) return;
  SystemBars.setStyle({
    style: theme === 'light' ? SystemBarsStyle.Light : SystemBarsStyle.Dark,
  }).catch(() => {
    /* older WebView / plugin unavailable: system default is fine */
  });
}
