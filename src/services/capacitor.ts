// @ts-ignore - Capacitor global is available
declare const Capacitor: any;
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Preferences } from '@capacitor/preferences';
import type { NotificationConfig } from '@/types';

class CapacitorService {
  private isNative = Capacitor?.isNativePlatform?.() || false;

  async initialize() {
    if (!this.isNative) return;

    try {
      // Configure Status Bar
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#000000' });

      // Hide Splash Screen
      await SplashScreen.hide();

      // Request notification permissions
      await this.requestNotificationPermissions();

      // Setup app state listeners
      this.setupAppListeners();

    } catch (error) {
      console.warn('Failed to initialize Capacitor services:', error);
    }
  }

  // Haptics
  async playHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') {
    if (!this.isNative) return;

    try {
      switch (type) {
        case 'light':
          await Haptics.impact({ style: ImpactStyle.Light });
          break;
        case 'medium':
          await Haptics.impact({ style: ImpactStyle.Medium });
          break;
        case 'heavy':
          await Haptics.impact({ style: ImpactStyle.Heavy });
          break;
        case 'success':
          await Haptics.notification({ type: NotificationType.Success });
          break;
        case 'warning':
          await Haptics.notification({ type: NotificationType.Warning });
          break;
        case 'error':
          await Haptics.notification({ type: NotificationType.Error });
          break;
      }
    } catch (error) {
      console.warn('Haptics failed:', error);
    }
  }

  // Local Notifications
  private async requestNotificationPermissions() {
    if (!this.isNative) return false;

    try {
      const permission = await LocalNotifications.requestPermissions();
      return permission.display === 'granted';
    } catch (error) {
      console.warn('Failed to request notification permissions:', error);
      return false;
    }
  }

  async scheduleNotification(config: NotificationConfig) {
    if (!this.isNative) return;

    try {
      await LocalNotifications.schedule({
        notifications: [{
          title: config.title,
          body: config.body,
          id: parseInt(config.id),
          schedule: config.schedule,
          sound: config.sound,
        }]
      });
    } catch (error) {
      console.warn('Failed to schedule notification:', error);
    }
  }

  async cancelNotification(id: string) {
    if (!this.isNative) return;

    try {
      await LocalNotifications.cancel({
        notifications: [{ id: parseInt(id) }]
      });
    } catch (error) {
      console.warn('Failed to cancel notification:', error);
    }
  }

  async cancelAllNotifications() {
    if (!this.isNative) return;

    try {
      await LocalNotifications.removeAllDeliveredNotifications();
    } catch (error) {
      console.warn('Failed to cancel all notifications:', error);
    }
  }

  // Preferences (Persistent Storage)
  async setItem(key: string, value: string) {
    try {
      await Preferences.set({ key, value });
    } catch (error) {
      console.warn(`Failed to set preference ${key}:`, error);
      // Fallback to localStorage
      localStorage.setItem(key, value);
    }
  }

  async getItem(key: string): Promise<string | null> {
    try {
      const { value } = await Preferences.get({ key });
      return value;
    } catch (error) {
      console.warn(`Failed to get preference ${key}:`, error);
      // Fallback to localStorage
      return localStorage.getItem(key);
    }
  }

  async removeItem(key: string) {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.warn(`Failed to remove preference ${key}:`, error);
      // Fallback to localStorage
      localStorage.removeItem(key);
    }
  }

  async clear() {
    try {
      await Preferences.clear();
    } catch (error) {
      console.warn('Failed to clear preferences:', error);
      // Fallback to localStorage
      localStorage.clear();
    }
  }

  // App State Management
  private setupAppListeners() {
    if (!this.isNative) return;

    App.addListener('appStateChange', ({ isActive }) => {
      // Emit custom event for app state changes
      window.dispatchEvent(new CustomEvent('appStateChange', { 
        detail: { isActive } 
      }));
    });

    App.addListener('backButton', () => {
      // Handle back button - emit custom event
      window.dispatchEvent(new CustomEvent('backButton'));
    });
  }

  // Status Bar Management
  async setStatusBarStyle(isDark: boolean) {
    if (!this.isNative) return;

    try {
      await StatusBar.setStyle({ 
        style: isDark ? Style.Dark : Style.Light 
      });
      await StatusBar.setBackgroundColor({ 
        color: isDark ? '#000000' : '#ffffff' 
      });
    } catch (error) {
      console.warn('Failed to set status bar style:', error);
    }
  }

  // Keep Screen Awake (legacy - using wake lock in web)
  async keepAwake(keep: boolean) {
    // This is handled by useWakeLock hook for web
    // On native, we could use a plugin like @capacitor-community/keep-awake
    console.log(`Keep awake: ${keep}`);
  }

  // Device Info
  getDeviceInfo() {
    const platform = Capacitor?.getPlatform?.() || 'web';
    return {
      isNative: this.isNative,
      platform,
      isAndroid: platform === 'android',
      isIOS: platform === 'ios',
    };
  }
}

export const capacitorService = new CapacitorService();
