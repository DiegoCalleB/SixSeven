import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sixseven.game',
  appName: 'Six Seven',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
