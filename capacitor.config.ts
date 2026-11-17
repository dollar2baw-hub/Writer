import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.inkbound.studio',
  appName: 'InkBound',
  webDir: 'dist',
  backgroundColor: '#0a0a0a',
  android: {
    backgroundColor: '#0a0a0a',
  },
  plugins: {
    SystemBars: {
      // index.html declares viewport-fit=cover; telling the native side up front avoids a layout jump at launch.
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
    },
  },
};

export default config;
