// Medical Protocol Types
export type ArrestType = 'Assistolia' | 'TV_SP' | 'FV_TV' | 'AESP';

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

export interface Medication {
  id: string;
  name: string;
  time: Date;
  totalTime: number;
}

export interface Shock {
  id: string;
  type: 'Desfibrilação' | 'Cardioversão';
  time: Date;
  totalTime: number;
  cycle: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

// Timer State
export interface ACLSTimerState {
  isRunning: boolean;
  totalTime: number;
  currentCycleTime: number;
  cycleCount: number;
  completedCycles: number;
  isPulseCheck: boolean;
  pulseCheckStartTime: number;
  outcome: PCROutcome;
}

// Settings Types
export type SoundProfile = 'normal' | 'vibration' | 'silent';
export type Protocol = 'AHA_2020' | 'ERC_2021' | 'CUSTOM';
export type UserRole = 'medico' | 'enfermeiro' | 'tecnico' | 'estudante';

export interface AppSettings {
  soundProfile: SoundProfile;
  protocol: Protocol;
  userRole: UserRole;
  cycleLength: number; // seconds
  epinephrineInterval: number; // seconds
  pulseCheckDuration: number; // seconds
  enableHaptics: boolean;
  enableNotifications: boolean;
  darkMode: boolean;
  language: 'pt' | 'en';
}

// Session Data
export interface SessionData {
  id: string;
  startTime: Date;
  endTime?: Date;
  arrestType: ArrestType;
  outcome: PCROutcome;
  totalTime: number;
  cycleCount: number;
  medications: Medication[];
  shocks: Shock[];
  checklist: ChecklistItem[];
  settings: AppSettings;
}

// Notification Types
export interface NotificationConfig {
  id: string;
  title: string;
  body: string;
  schedule?: {
    at: Date;
  };
  sound?: string;
  vibration?: boolean;
}

// Report Types
export interface ReportData {
  session: SessionData;
  timeline: TimelineEvent[];
  statistics: SessionStatistics;
}

export interface TimelineEvent {
  time: number;
  type: 'medication' | 'shock' | 'cycle_start' | 'cycle_end' | 'pulse_check';
  description: string;
  cycle?: number;
}

export interface SessionStatistics {
  totalCycles: number;
  medicationCount: Record<string, number>;
  shockCount: { defibrillations: number; cardioversions: number };
  averageCycleTime: number;
  compressionRate: number;
}

// Export Types
export type ExportFormat = 'pdf' | 'json' | 'csv';

export interface ExportOptions {
  format: ExportFormat;
  includeTimeline: boolean;
  includeStatistics: boolean;
  includeChecklist: boolean;
}