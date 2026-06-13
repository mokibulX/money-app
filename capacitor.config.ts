import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.prospera.offline',
  appName: 'Money Limiter',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
};

export default config;
