import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.inkbound.studio',
  appName: 'Writree',
  webDir: 'dist',
  backgroundColor: '#0f1319',
  android: {
    backgroundColor: '#0f1319',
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
