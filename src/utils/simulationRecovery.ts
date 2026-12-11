import type { ACLSTimerState } from '../hooks/useACLSTimer';
import type { Medication, Shock } from '../hooks/useMedications';
import type { TimelineEvent } from '../hooks/useTimeline';
import { ARREST_TYPES, type Rhythm } from './rhythm';

const KEY = 'code-red:simulation-recovery:v1';
const MAX_AGE = 60 * 60 * 1000;

export interface SimulationSnapshot {
  timer: ACLSTimerState;
  medications: Medication[];
  shockLog: Shock[];
  events: TimelineEvent[];
  initialRhythm: Rhythm | '';
  checkedItems: Record<string, boolean>;
  compressionsHeld: boolean;
  savedAt: Date;
}

export const recoveryEnabled = import.meta.env.MODE === 'simulacao';

export function clearSimulationSnapshot() {
  try { sessionStorage.removeItem(KEY); } catch { /* Storage may be unavailable. */ }
}

const validDate = (v: unknown): v is Date => v instanceof Date && Number.isFinite(v.getTime());
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
const timelineKinds = ['compress_hold', 'compress_resume', 'rhythm', 'airway', 'procedure', 'outcome', 'suspension'];
const commonRecord = (r: Medication | Shock | TimelineEvent) => record(r) && typeof r.id === 'string' &&
  natural(r.sequence) && validDate(r.time) && natural(r.totalTime);

export function readSimulationSnapshot(): SimulationSnapshot | null {
  if (!recoveryEnabled) return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data: SimulationSnapshot = JSON.parse(raw, (key, value: unknown) => {
      if (['time', 'savedAt', 'startTime'].includes(key) && typeof value === 'string') return new Date(value);
      return value;
    });
    const { savedAt, timer, events, medications, shockLog, checkedItems } = data;
    if (!validDate(savedAt) || Date.now() - savedAt.getTime() > MAX_AGE || savedAt.getTime() > Date.now() ||
      !record(timer) || !validDate(timer.startTime) || timer.endTime !== null || timer.outcome !== 'EM_ANDAMENTO' ||
      timer.outcomeTime !== null || ![timer.totalSeconds, timer.cycleSeconds, timer.currentCycle, timer.completedCycles, timer.pulseCheckSeconds].every(natural) ||
      timer.currentCycle < 1 || timer.cycleSeconds > 120 || timer.pulseCheckSeconds > 5 ||
      typeof timer.showPulseCheck !== 'boolean' || typeof timer.isRunning !== 'boolean' ||
      typeof data.compressionsHeld !== 'boolean' ||
      (data.initialRhythm !== '' && !ARREST_TYPES.includes(data.initialRhythm)) ||
      !Array.isArray(events) || !events.every(event => commonRecord(event) && timelineKinds.includes(event.kind) &&
        typeof event.label === 'string' && (event.kind === 'suspension' ? event.cycle === undefined : natural(event.cycle)) && (event.detail === undefined || typeof event.detail === 'string') &&
        (event.kind !== 'rhythm' || (event.rhythmChange && (event.rhythmChange.previous === '' || ARREST_TYPES.includes(event.rhythmChange.previous)) && ARREST_TYPES.includes(event.rhythmChange.next)))) ||
      !Array.isArray(medications) || !medications.every(med => commonRecord(med) && typeof med.name === 'string') ||
      !Array.isArray(shockLog) || !shockLog.every(shock => commonRecord(shock) && ['Desfibrilação', 'Cardioversão'].includes(shock.type) && natural(shock.cycle)) ||
      !record(checkedItems) || !Object.values(checkedItems).every(value => typeof value === 'boolean')) {
      clearSimulationSnapshot();
      return null;
    }
    return data;
  } catch { clearSimulationSnapshot(); return null; }
}

export function saveSimulationSnapshot(snapshot: SimulationSnapshot): boolean {
  if (!recoveryEnabled) return false;
  try {
    // Keep the session history in this tab only; never store the free-text team name.
    sessionStorage.setItem(KEY, JSON.stringify({ ...snapshot, events: snapshot.events.filter(event => event.kind !== 'team') }));
    return true;
  } catch {
    clearSimulationSnapshot();
    return false;
  }
}
