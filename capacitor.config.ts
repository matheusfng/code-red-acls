import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.1fa1e9ee989343e8a6e8edf2eff5115d',
  appName: 'code-red-companion',
  webDir: 'dist',
  server: {
    url: 'https://1fa1e9ee-9893-43e8-a6e8-edf2eff5115d.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#000000',
      showSpinner: false
    }
  }
};

export default config;