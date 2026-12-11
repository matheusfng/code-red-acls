import type { TimelineEvent } from '../hooks/useTimeline';

export const ARREST_TYPES = ['FV/TV sem pulso', 'Assistolia', 'AESP', 'Bradicardia severa'] as const;
export type Rhythm = typeof ARREST_TYPES[number];

export interface RhythmChange {
  previous: Rhythm | '';
  next: Rhythm;
  pulseCheck?: boolean;
}

export function createRhythmChange(previous: Rhythm | '', next: Rhythm, pulseCheck?: boolean): RhythmChange | null {
  return previous === next ? null : { previous, next, pulseCheck };
}

export function formatRhythmChange({ previous, next }: RhythmChange) {
  return `${previous || 'não registrado'} → ${next}`;
}

export function getRhythmHistory(initial: Rhythm | '', events: readonly TimelineEvent[]) {
  // Match the timeline's sequence, including multiple records within the same second.
  const changes = events.filter(event => event.kind === 'rhythm' && event.rhythmChange && event.cycle !== undefined)
    .sort((a, b) => a.sequence - b.sequence)
    .map(({ rhythmChange, totalTime, time, cycle }) => ({ ...rhythmChange, totalTime, time, cycle: cycle! }));
  return { initial, current: changes.at(-1)?.next ?? initial, changes };
}
