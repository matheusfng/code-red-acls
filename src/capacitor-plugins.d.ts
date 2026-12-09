/// <reference types="@capacitor/splash-screen" />
/// <reference types="@capacitor/keyboard" />
/// <reference types="@capacitor/status-bar" />

import '@capacitor/core';

declare module '@capacitor/core' {
  interface PluginRegistry {
    SplashScreen: import('@capacitor/splash-screen').SplashScreenPlugin;
    Keyboard: import('@capacitor/keyboard').KeyboardPlugin;
    StatusBar: import('@capacitor/status-bar').StatusBarPlugin;
  }
}