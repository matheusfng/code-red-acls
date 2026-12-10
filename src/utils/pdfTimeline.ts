import type { Medication, Shock } from '../hooks/useMedications';
import type { TimelineEvent } from '../hooks/useTimeline';
import type { PdfEvent } from './pdfReport';

export function buildPdfTimeline(medications: Medication[], shockLog: Shock[], events: TimelineEvent[]): PdfEvent[] {
  return [
    ...medications.map(m => ({ time: m.time, totalTime: m.totalTime, label: `Medicação: ${m.name}`, sequence: m.sequence })),
    ...shockLog.map(sh => ({ time: sh.time, totalTime: sh.totalTime, cycle: sh.cycle, label: sh.type, sequence: sh.sequence })),
    ...events.map(ev => ({ time: ev.time, totalTime: ev.totalTime, cycle: ev.cycle, label: ev.label, detail: ev.detail, sequence: ev.sequence })),
  ].sort((a, b) => a.sequence - b.sequence);
}
