import { useState, useCallback, useRef } from 'react';

export type TimelineKind =
  | 'compress_hold'
  | 'compress_resume'
  | 'rhythm'
  | 'airway'
  | 'procedure'
  | 'team'
  | 'outcome';

export interface TimelineEvent {
  id: string;
  kind: TimelineKind;
  label: string;
  detail?: string;
  time: Date;
  totalTime: number;
  cycle: number;
}

// Linha do tempo do atendimento: eventos clinicos registrados no aparelho,
// com carimbo de tempo relativo (desde o inicio) e numero do ciclo.
export const useTimeline = () => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const seq = useRef(0);

  const addEvent = useCallback(
    (kind: TimelineKind, label: string, totalTime: number, cycle: number, detail?: string) => {
      seq.current += 1;
      const event: TimelineEvent = {
        id: `tl-${Date.now()}-${seq.current}`,
        kind,
        label,
        detail,
        time: new Date(),
        totalTime,
        cycle,
      };
      setEvents(prev => [...prev, event]);
      return event;
    },
    []
  );

  const clearEvents = useCallback(() => setEvents([]), []);

  return { events, addEvent, clearEvents };
};
