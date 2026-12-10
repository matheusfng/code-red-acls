import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  const [endId, setEndId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const pageScroll = useRef<'top' | 'bottom' | null>(null);
  const items: Item[] = useMemo(() => [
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
  ].sort((a, b) => a.time.getTime() - b.time.getTime()), [medications, shockLog, events]);
  const anchorIndex = endId === null ? -1 : items.findIndex(item => item.id === endId);
  const end = anchorIndex < 0 ? items.length : anchorIndex + 1;
  const start = Math.max(0, end - 50);
  const visibleItems = items.slice(start, end);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (pageScroll.current === 'top') viewport.scrollTop = 0;
    else if (pageScroll.current === 'bottom' || (following.current && endId === null)) {
      viewport.scrollTop = viewport.scrollHeight;
    }
    pageScroll.current = null;
  }, [items, endId]);

  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const atBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= 2;
    if (atBottom && end === items.length) {
      following.current = true;
      setEndId(null);
    } else {
      following.current = false;
      if (endId === null && items.length) setEndId(items[items.length - 1].id);
    }
  };

  const showPrevious = () => {
    following.current = false;
    pageScroll.current = 'top';
    setEndId(items[start - 1].id);
  };

  const showNext = () => {
    const nextEnd = Math.min(items.length, end + 50);
    following.current = nextEnd === items.length;
    pageScroll.current = 'bottom';
    setEndId(nextEnd === items.length ? null : items[nextEnd - 1].id);
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 bg-[#101318] text-[#f5f7fb] shadow-none">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight">Linha do Tempo</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {start > 0 && <button type="button" onClick={showPrevious} className="mb-2 text-sm text-[#80d6ee] underline">Ver anteriores ({start})</button>}
        <div ref={viewportRef} onScroll={handleScroll} className="h-52 overflow-y-auto">
          <ol className="relative space-y-2 pr-2">
            {visibleItems.map((item) => (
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
        </div>
        {end < items.length && <button type="button" onClick={showNext} className="mt-2 text-sm text-[#80d6ee] underline">Ver mais recentes ({items.length - end})</button>}
      </CardContent>
    </Card>
  );
};
