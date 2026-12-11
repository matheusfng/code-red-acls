import { useState, useCallback, useRef } from 'react';
import type { RhythmChange } from '../utils/rhythm';

export type TimelineKind =
  | 'compress_hold'
  | 'compress_resume'
  | 'rhythm'
  | 'airway'
  | 'procedure'
  | 'team'
  | 'outcome'
  | 'suspension';

export interface TimelineEvent {
  id: string;
  sequence: number;
  kind: TimelineKind;
  label: string;
  detail?: string;
  rhythmChange?: RhythmChange;
  time: Date;
  totalTime: number;
  cycle?: number;
}

// Linha do tempo do atendimento: eventos clinicos registrados no aparelho,
// com carimbo de tempo relativo (desde o inicio) e numero do ciclo.
export const useTimeline = (nextSequence: () => number, restored?: TimelineEvent[]) => {
  const [events, setEvents] = useState<TimelineEvent[]>(() => restored ?? []);
  const seq = useRef(0);
  const lastActionAt = useRef(new Map<string, number>());

  const addEvent = useCallback(
    (kind: TimelineKind, label: string, totalTime: number, cycle: number | undefined, detail?: string, rhythmChange?: RhythmChange) => {
      if (kind === 'airway' || kind === 'procedure') {
        const key = `${kind}:${label}`;
        const now = performance.now();
        const lastRecorded = lastActionAt.current.get(key);
        if (lastRecorded !== undefined && now - lastRecorded < 800) return;
        lastActionAt.current.set(key, now);
      }
      seq.current += 1;
      const event: TimelineEvent = {
        id: `tl-${Date.now()}-${seq.current}`,
        sequence: nextSequence(),
        kind,
        label,
        detail,
        rhythmChange,
        time: new Date(),
        totalTime,
        cycle,
      };
      setEvents(prev => [...prev, event]);
      return event;
    },
    [nextSequence]
  );

  const clearEvents = useCallback(() => {
    lastActionAt.current.clear();
    setEvents([]);
  }, []);

  return { events, addEvent, clearEvents };
};
