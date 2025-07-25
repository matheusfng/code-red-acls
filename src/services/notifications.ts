import { capacitorService } from './capacitor';
import type { NotificationConfig } from '@/types';

class NotificationService {
  private activeNotifications = new Set<string>();
  private notificationCounter = 0;

  // Core notification methods
  async scheduleEpinephrineReminder(delaySeconds: number = 180): Promise<string> {
    const id = this.generateId('epinephrine');
    const scheduleTime = new Date(Date.now() + delaySeconds * 1000);

    const config: NotificationConfig = {
      id,
      title: '💉 Adrenalina',
      body: 'Hora de administrar adrenalina (3 minutos)',
      schedule: { at: scheduleTime },
      sound: 'default',
      vibration: true,
    };

    await this.scheduleNotification(config);
    await capacitorService.playHaptic('warning');
    
    return id;
  }

  async scheduleCycleEndReminder(delaySeconds: number = 110): Promise<string> {
    const id = this.generateId('cycle_end');
    const scheduleTime = new Date(Date.now() + delaySeconds * 1000);

    const config: NotificationConfig = {
      id,
      title: '🔄 Fim do Ciclo',
      body: 'Ciclo de RCP terminando em 10 segundos',
      schedule: { at: scheduleTime },
      sound: 'default',
      vibration: true,
    };

    await this.scheduleNotification(config);
    
    return id;
  }

  async schedulePulseCheckReminder(delaySeconds: number = 120): Promise<string> {
    const id = this.generateId('pulse_check');
    const scheduleTime = new Date(Date.now() + delaySeconds * 1000);

    const config: NotificationConfig = {
      id,
      title: '💓 Checar Pulso',
      body: 'Verificar ritmo e pulso',
      schedule: { at: scheduleTime },
      sound: 'default',
      vibration: true,
    };

    await this.scheduleNotification(config);
    
    return id;
  }

  // Immediate notifications
  async showSessionStarted(arrestType: string): Promise<void> {
    await this.showImmediate({
      id: this.generateId('session_start'),
      title: '🚨 RCP Iniciada',
      body: `Tipo: ${arrestType}`,
    });
    
    await capacitorService.playHaptic('success');
  }

  async showSessionEnded(outcome: string, duration: string): Promise<void> {
    await this.showImmediate({
      id: this.generateId('session_end'),
      title: '✅ RCP Finalizada',
      body: `${outcome} - Duração: ${duration}`,
    });
    
    await capacitorService.playHaptic(outcome === 'RCE' ? 'success' : 'medium');
  }

  async showMedicationAdministered(medication: string, count: number): Promise<void> {
    await this.showImmediate({
      id: this.generateId('medication'),
      title: '💉 Medicação',
      body: `${medication} administrada (${count}ª dose)`,
    });
    
    await capacitorService.playHaptic('light');
  }

  async showShockDelivered(type: string, count: number): Promise<void> {
    await this.showImmediate({
      id: this.generateId('shock'),
      title: '⚡ Choque',
      body: `${type} aplicada (${count}º choque)`,
    });
    
    await capacitorService.playHaptic('heavy');
  }

  async showCycleCompleted(cycleNumber: number): Promise<void> {
    await this.showImmediate({
      id: this.generateId('cycle_complete'),
      title: '🔄 Ciclo Completo',
      body: `Ciclo ${cycleNumber} finalizado`,
    });
    
    await capacitorService.playHaptic('medium');
  }

  // Core notification scheduling
  private async scheduleNotification(config: NotificationConfig): Promise<void> {
    try {
      await capacitorService.scheduleNotification(config);
      this.activeNotifications.add(config.id);
    } catch (error) {
      console.warn('Failed to schedule notification:', error);
    }
  }

  private async showImmediate(config: Omit<NotificationConfig, 'schedule'>): Promise<void> {
    try {
      // For immediate notifications, we can use the browser's Notification API as fallback
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(config.title, {
          body: config.body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: config.id,
        });
      }
      
      // Also try Capacitor notification
      await capacitorService.scheduleNotification({
        ...config,
        schedule: { at: new Date(Date.now() + 100) }, // Schedule immediately
      });
      
    } catch (error) {
      console.warn('Failed to show immediate notification:', error);
    }
  }

  // Notification management
  async cancelNotification(id: string): Promise<void> {
    try {
      await capacitorService.cancelNotification(id);
      this.activeNotifications.delete(id);
    } catch (error) {
      console.warn('Failed to cancel notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await capacitorService.cancelAllNotifications();
      this.activeNotifications.clear();
    } catch (error) {
      console.warn('Failed to cancel all notifications:', error);
    }
  }

  async requestPermissions(): Promise<boolean> {
    try {
      // Request browser notification permission
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          console.warn('Notification permission denied');
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.warn('Failed to request notification permissions:', error);
      return false;
    }
  }

  // Utility methods
  private generateId(type: string): string {
    return `${type}_${++this.notificationCounter}_${Date.now()}`;
  }

  getActiveNotifications(): string[] {
    return Array.from(this.activeNotifications);
  }

  isNotificationActive(id: string): boolean {
    return this.activeNotifications.has(id);
  }
}

export const notificationService = new NotificationService();