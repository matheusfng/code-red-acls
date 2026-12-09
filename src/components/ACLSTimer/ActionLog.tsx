import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Medication, Shock } from '@/hooks/useMedications';
import type { TimelineEvent, TimelineKind } from '@/hooks/useTimeline';

interface ActionLogProps {
  medications: Medication[];
  shockLog: Shock[];
  events: TimelineEvent[];
  formatTime: (seconds: number) => string;
}

type Item = {
  id: string;
  time: Date;
  totalTime: number;
  cycle?: number;
  kind: 'medication' | 'shock' | TimelineKind;
  label: string;
  detail?: string;
};

const dotColor: Record<Item['kind'], string> = {
  medication: 'bg-[#80d6ee]',
  shock: 'bg-[#ff5b6e]',
  compress_hold: 'bg-[#f2b23e]',
  compress_resume: 'bg-[#f2b23e]',
  rhythm: 'bg-[#b48cff]',
  airway: 'bg-[#5ec9a7]',
  procedure: 'bg-[#5ec9a7]',
  team: 'bg-[#8fa3b8]',
  outcome: 'bg-[#7fd08a]',
};

// Linha do tempo do atendimento. Cada item: tempo desde o inicio, hora do
// relogio, ciclo e descricao. Registros locais, feitos pelo usuario ou
// carimbados pelo app (pausa/retomada de compressoes nas checagens).
export const ActionLog: React.FC<ActionLogProps> = ({
  medications,
  shockLog,
  events,
  formatTime,
}) => {
  const items: Item[] = [
    ...medications.map(med => ({
      id: med.id,
      time: med.time,
      totalTime: med.totalTime,
      kind: 'medication' as const,
      label: `Medicação: ${med.name}`,
    })),
    ...shockLog.map(shock => ({
      id: shock.id,
      time: shock.time,
      totalTime: shock.totalTime,
      cycle: shock.cycle,
      kind: 'shock' as const,
      label: shock.type,
    })),
    ...events.map(ev => ({
      id: ev.id,
      time: ev.time,
      totalTime: ev.totalTime,
      cycle: ev.cycle,
      kind: ev.kind,
      label: ev.label,
      detail: ev.detail,
    })),
  ].sort((a, b) => a.time.getTime() - b.time.getTime());

  if (items.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 bg-[#101318] text-[#f5f7fb] shadow-none">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight">Linha do Tempo</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <ScrollArea className="h-52">
          <ol className="relative space-y-2 pr-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-md border border-[#373e48] bg-[#191d23] p-3 motion-safe:animate-fade-in"
              >
                <div className="flex shrink-0 flex-col font-mono tabular-nums">
                  <span className="text-sm">{formatTime(item.totalTime)}</span>
                  <span className="text-xs text-[#bac2ce]">{item.time.toLocaleTimeString()}</span>
                  {item.cycle !== undefined && (
                    <span className="text-[10px] uppercase tracking-wide text-[#8fa3b8]">Ciclo {item.cycle}</span>
                  )}
                </div>
                <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor[item.kind]}`} />
                <span className="min-w-0 break-words text-sm font-medium leading-5">
                  {item.label}
                  {item.detail && <span className="block text-xs font-normal text-[#bac2ce]">{item.detail}</span>}
                </span>
              </li>
            ))}
          </ol>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
