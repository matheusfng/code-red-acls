/// <reference types="@capacitor/splash-screen" />
/// <reference types="@capacitor/keyboard" />
/// <reference types="@capacitor/status-bar" />

declare module '@capacitor/core' {
  interface PluginRegistry {
    SplashScreen: any;
    Keyboard: any;
    StatusBar: any;
  }
}