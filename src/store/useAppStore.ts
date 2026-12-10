import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { AppSettings, SessionData, ArrestType, PCROutcome } from '@/types';
import { storageService } from '@/services/storage';
import { notificationService } from '@/services/notifications';
import { capacitorService } from '@/services/capacitor';

interface AppState {
  // Settings
  settings: AppSettings;
  isLoading: boolean;

  // Current Session
  currentSession: SessionData | null;
  isSessionActive: boolean;

  // UI State
  isDarkMode: boolean;
  showSettings: boolean;
  showHistory: boolean;
  showReports: boolean;

  // Notifications
  notificationPermissions: boolean;
}

interface AppActions {
  // Settings
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;

  // Session Management
  startSession: (arrestType: ArrestType) => Promise<void>;
  endSession: (outcome: PCROutcome) => Promise<void>;
  saveCurrentSession: () => Promise<void>;
  loadCurrentSession: () => Promise<void>;
  clearCurrentSession: () => Promise<void>;

  // UI State
  toggleDarkMode: () => void;
  setShowSettings: (show: boolean) => void;
  setShowHistory: (show: boolean) => void;
  setShowReports: (show: boolean) => void;

  // Notifications
  requestNotificationPermissions: () => Promise<boolean>;
  
  // App Lifecycle
  initializeApp: () => Promise<void>;
  resetApp: () => Promise<void>;
}

type AppStore = AppState & AppActions;

export const useAppStore = create<AppStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    settings: {
      soundProfile: 'normal',
      protocol: 'AHA_2025',
      userRole: 'medico',
      cycleLength: 120,
      epinephrineInterval: 180,
      pulseCheckDuration: 10,
      enableHaptics: true,
      enableNotifications: true,
      darkMode: false,
      language: 'pt',
    },
    isLoading: true,
    currentSession: null,
    isSessionActive: false,
    isDarkMode: false,
    showSettings: false,
    showHistory: false,
    showReports: false,
    notificationPermissions: false,

    // Settings Actions
    loadSettings: async () => {
      try {
        set({ isLoading: true });
        const settings = await storageService.getSettings();
        set({ 
          settings, 
          isDarkMode: settings.darkMode,
          isLoading: false 
        });
        
        // Apply theme
        await capacitorService.setStatusBarStyle(settings.darkMode);
      } catch (error) {
        console.error('Failed to load settings:', error);
        set({ isLoading: false });
      }
    },

    updateSettings: async (updates) => {
      try {
        const currentSettings = get().settings;
        const newSettings = { ...currentSettings, ...updates };
        
        await storageService.saveSettings(newSettings);
        set({ settings: newSettings });

        // Apply theme changes
        if ('darkMode' in updates) {
          set({ isDarkMode: updates.darkMode! });
          await capacitorService.setStatusBarStyle(updates.darkMode!);
        }

        // Apply haptic feedback if enabled
        if (newSettings.enableHaptics) {
          await capacitorService.playHaptic('light');
        }
      } catch (error) {
        console.error('Failed to update settings:', error);
      }
    },

    resetSettings: async () => {
      try {
        const defaultSettings: AppSettings = {
          soundProfile: 'normal',
          protocol: 'AHA_2025',
          userRole: 'medico',
          cycleLength: 120,
          epinephrineInterval: 180,
          pulseCheckDuration: 10,
          enableHaptics: true,
          enableNotifications: true,
          darkMode: false,
          language: 'pt',
        };
        
        await storageService.saveSettings(defaultSettings);
        set({ 
          settings: defaultSettings,
          isDarkMode: false
        });
        
        await capacitorService.setStatusBarStyle(false);
      } catch (error) {
        console.error('Failed to reset settings:', error);
      }
    },

    // Session Management
    startSession: async (arrestType) => {
      try {
        const settings = get().settings;
        const session: SessionData = {
          id: `session_${Date.now()}`,
          startTime: new Date(),
          arrestType,
          outcome: 'EM_ANDAMENTO',
          totalTime: 0,
          cycleCount: 0,
          medications: [],
          shocks: [],
          checklist: [
            { id: '1', text: 'Via aérea pérvia', checked: false },
            { id: '2', text: 'Ventilação assistida', checked: false },
            { id: '3', text: 'Acesso venoso', checked: false },
            { id: '4', text: 'Monitor/Desfibrilador', checked: false },
            { id: '5', text: 'RCP de alta qualidade', checked: false },
          ],
          settings,
        };

        set({ 
          currentSession: session,
          isSessionActive: true 
        });
        
        await storageService.saveCurrentSession(session);
        await notificationService.showSessionStarted(arrestType);
        
        if (settings.enableHaptics) {
          await capacitorService.playHaptic('success');
        }
      } catch (error) {
        console.error('Failed to start session:', error);
      }
    },

    endSession: async (outcome) => {
      try {
        const { currentSession, settings } = get();
        if (!currentSession) return;

        const endedSession: SessionData = {
          ...currentSession,
          endTime: new Date(),
          outcome,
        };

        // Save to history
        await storageService.saveSession(endedSession);
        
        // Clear current session
        await storageService.clearCurrentSession();
        
        set({ 
          currentSession: null,
          isSessionActive: false 
        });

        // Show completion notification
        const duration = endedSession.endTime 
          ? Math.floor((endedSession.endTime.getTime() - endedSession.startTime.getTime()) / 1000)
          : 0;
        
        const formatTime = (seconds: number) => {
          const mins = Math.floor(seconds / 60);
          const secs = seconds % 60;
          return `${mins}:${secs.toString().padStart(2, '0')}`;
        };

        await notificationService.showSessionEnded(
          outcome === 'RCE' ? 'Retorno da Circulação Espontânea' : 
          outcome === 'OBITO' ? 'Óbito' : 'Em Andamento',
          formatTime(duration)
        );

        if (settings.enableHaptics) {
          await capacitorService.playHaptic(outcome === 'RCE' ? 'success' : 'medium');
        }
      } catch (error) {
        console.error('Failed to end session:', error);
      }
    },

    saveCurrentSession: async () => {
      try {
        const { currentSession } = get();
        if (currentSession) {
          await storageService.saveCurrentSession(currentSession);
        }
      } catch (error) {
        console.error('Failed to save current session:', error);
      }
    },

    loadCurrentSession: async () => {
      try {
        const session = await storageService.getCurrentSession();
        if (session) {
          set({ 
            currentSession: session,
            isSessionActive: session.outcome === 'EM_ANDAMENTO'
          });
        }
      } catch (error) {
        console.error('Failed to load current session:', error);
      }
    },

    clearCurrentSession: async () => {
      try {
        await storageService.clearCurrentSession();
        set({ 
          currentSession: null,
          isSessionActive: false 
        });
      } catch (error) {
        console.error('Failed to clear current session:', error);
      }
    },

    // UI State
    toggleDarkMode: () => {
      const { settings } = get();
      get().updateSettings({ darkMode: !settings.darkMode });
    },

    setShowSettings: (show) => set({ showSettings: show }),
    setShowHistory: (show) => set({ showHistory: show }),
    setShowReports: (show) => set({ showReports: show }),

    // Notifications
    requestNotificationPermissions: async () => {
      try {
        const granted = await notificationService.requestPermissions();
        set({ notificationPermissions: granted });
        return granted;
      } catch (error) {
        console.error('Failed to request notification permissions:', error);
        return false;
      }
    },

    // App Lifecycle
    initializeApp: async () => {
      try {
        set({ isLoading: true });
        
        // Initialize Capacitor services
        await capacitorService.initialize();
        
        // Load settings and apply theme
        await get().loadSettings();
        
        // Load current session if exists
        await get().loadCurrentSession();
        
        // Request notification permissions
        await get().requestNotificationPermissions();
        
        set({ isLoading: false });
      } catch (error) {
        console.error('Failed to initialize app:', error);
        set({ isLoading: false });
      }
    },

    resetApp: async () => {
      try {
        // Cancel all notifications
        await notificationService.cancelAllNotifications();
        
        // Clear current session
        await get().clearCurrentSession();
        
        // Reset settings
        await get().resetSettings();
        
        // Clear all stored data
        await storageService.clearAllData();
        
        set({
          currentSession: null,
          isSessionActive: false,
          showSettings: false,
          showHistory: false,
          showReports: false,
        });
      } catch (error) {
        console.error('Failed to reset app:', error);
      }
    },
  }))
);

// Subscribe to settings changes to sync with storage
useAppStore.subscribe(
  (state) => state.settings,
  async (settings) => {
    try {
      await storageService.saveSettings(settings);
    } catch (error) {
      console.error('Failed to sync settings:', error);
    }
  }
);

// Subscribe to dark mode changes
useAppStore.subscribe(
  (state) => state.isDarkMode,
  (isDarkMode) => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }
);