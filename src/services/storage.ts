import { capacitorService } from './capacitor';
import { parseSessionBackup } from './storageValidation';
import type { SessionData, AppSettings, Medication, Shock } from '@/types';

class StorageService {
  private readonly SESSIONS_KEY = 'acls_sessions';
  private readonly SETTINGS_KEY = 'acls_settings';
  private readonly CURRENT_SESSION_KEY = 'acls_current_session';

  // Default settings
  private defaultSettings: AppSettings = {
    soundProfile: 'normal',
    protocol: 'AHA_2025',
    userRole: 'medico',
    cycleLength: 120, // 2 minutes
    epinephrineInterval: 180, // 3 minutes
    pulseCheckDuration: 10, // 10 seconds
    enableHaptics: true,
    enableNotifications: true,
    darkMode: false,
    language: 'pt',
  };

  // Settings Management
  async getSettings(): Promise<AppSettings> {
    try {
      const settingsJson = await capacitorService.getItem(this.SETTINGS_KEY);
      if (settingsJson) {
        const settings = JSON.parse(settingsJson);
        return { ...this.defaultSettings, ...settings };
      }
      return this.defaultSettings;
    } catch (error) {
      console.warn('Failed to load settings:', error);
      return this.defaultSettings;
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await capacitorService.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw new Error('Falha ao salvar configurações');
    }
  }

  async updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    const newSettings = { ...currentSettings, ...updates };
    await this.saveSettings(newSettings);
    return newSettings;
  }

  // Session Management
  async getCurrentSession(): Promise<SessionData | null> {
    try {
      const sessionJson = await capacitorService.getItem(this.CURRENT_SESSION_KEY);
      if (sessionJson) {
        const session = JSON.parse(sessionJson);
        // Convert date strings back to Date objects
        return {
          ...session,
          startTime: new Date(session.startTime),
          endTime: session.endTime ? new Date(session.endTime) : undefined,
          medications: session.medications.map((med: Omit<Medication, 'time'> & { time: string }) => ({
            ...med,
            time: new Date(med.time),
          })),
          shocks: session.shocks.map((shock: Omit<Shock, 'time'> & { time: string }) => ({
            ...shock,
            time: new Date(shock.time),
          })),
        };
      }
      return null;
    } catch (error) {
      console.warn('Failed to load current session:', error);
      return null;
    }
  }

  async saveCurrentSession(session: SessionData): Promise<void> {
    try {
      await capacitorService.setItem(this.CURRENT_SESSION_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save current session:', error);
      throw new Error('Falha ao salvar sessão atual');
    }
  }

  async clearCurrentSession(): Promise<void> {
    try {
      await capacitorService.removeItem(this.CURRENT_SESSION_KEY);
    } catch (error) {
      console.warn('Failed to clear current session:', error);
    }
  }

  // Session History
  async getSessions(): Promise<SessionData[]> {
    try {
      const sessionsJson = await capacitorService.getItem(this.SESSIONS_KEY);
      if (sessionsJson) {
        const sessions = JSON.parse(sessionsJson);
        return sessions.map((session: Omit<SessionData, 'startTime' | 'endTime' | 'medications' | 'shocks'> & { startTime: string; endTime?: string; medications: Array<Omit<Medication, 'time'> & { time: string }>; shocks: Array<Omit<Shock, 'time'> & { time: string }> }) => ({
          ...session,
          startTime: new Date(session.startTime),
          endTime: session.endTime ? new Date(session.endTime) : undefined,
          medications: session.medications.map((med: Omit<Medication, 'time'> & { time: string }) => ({
            ...med,
            time: new Date(med.time),
          })),
          shocks: session.shocks.map((shock: Omit<Shock, 'time'> & { time: string }) => ({
            ...shock,
            time: new Date(shock.time),
          })),
        }));
      }
      return [];
    } catch (error) {
      console.warn('Failed to load sessions:', error);
      return [];
    }
  }

  async saveSession(session: SessionData): Promise<void> {
    try {
      const sessions = await this.getSessions();
      const existingIndex = sessions.findIndex(s => s.id === session.id);
      
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.push(session);
      }

      // Keep only last 100 sessions
      const limitedSessions = sessions
        .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
        .slice(0, 100);

      await capacitorService.setItem(this.SESSIONS_KEY, JSON.stringify(limitedSessions));
    } catch (error) {
      console.error('Failed to save session:', error);
      throw new Error('Falha ao salvar sessão');
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const sessions = await this.getSessions();
      const filteredSessions = sessions.filter(s => s.id !== sessionId);
      await capacitorService.setItem(this.SESSIONS_KEY, JSON.stringify(filteredSessions));
    } catch (error) {
      console.error('Failed to delete session:', error);
      throw new Error('Falha ao deletar sessão');
    }
  }

  // Backup and Restore
  async exportData(): Promise<string> {
    try {
      const sessions = await this.getSessions();
      const settings = await this.getSettings();
      const currentSession = await this.getCurrentSession();

      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        sessions,
        settings,
        currentSession,
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      throw new Error('Falha ao exportar dados');
    }
  }

  async importData(jsonData: string): Promise<void> {
    try {
      // Validate the entire backup before any writes; do not enable this legacy storage flow in the UI.
      const data = parseSessionBackup(jsonData);
      await capacitorService.setItem(this.SESSIONS_KEY, JSON.stringify(data.sessions));
      await this.saveSettings(data.settings);
      if (data.currentSession) {
        await capacitorService.setItem(this.CURRENT_SESSION_KEY, JSON.stringify(data.currentSession));
      } else {
        await capacitorService.removeItem(this.CURRENT_SESSION_KEY);
      }
    } catch (error) {
      console.error('Failed to import data');
      throw new Error('Falha ao importar dados');
    }
  }

  // Clear all data
  async clearAllData(): Promise<void> {
    try {
      await capacitorService.removeItem(this.SESSIONS_KEY);
      await capacitorService.removeItem(this.CURRENT_SESSION_KEY);
      // Keep settings unless specifically requested to clear
    } catch (error) {
      console.error('Failed to clear data:', error);
      throw new Error('Falha ao limpar dados');
    }
  }
}

export const storageService = new StorageService();
