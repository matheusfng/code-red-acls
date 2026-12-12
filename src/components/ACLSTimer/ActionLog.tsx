import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Activity, Zap, Syringe, HeartPulse, Check, Wind, UserRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Medication, Shock } from '@/hooks/useMedications';
import type { TimelineEvent, TimelineKind } from '@/hooks/useTimeline';

interface ActionLogProps {
  medications: Medication[];
  shockLog: Shock[];
  events: TimelineEvent[];
  showEmpty?: boolean;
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
  sequence: number;
  medicationName?: string;
};

const compareItems = (a: Item, b: Item) =>
  a.sequence - b.sequence;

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
  showEmpty = false,
  formatTime,
}) => {
  const [endId, setEndId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const pageScroll = useRef<'top' | 'bottom' | null>(null);
  const cache = useRef<{ inputs: [Medication[], Shock[], TimelineEvent[]]; items: Item[]; byId: Map<string, Item> }>({
    inputs: [[], [], []], items: [], byId: new Map(),
  });
  const { items, byId } = useMemo(() => {
    const inputs: [Medication[], Shock[], TimelineEvent[]] = [medications, shockLog, events];
    let current = cache.current;
    // Os históricos são imutáveis e recebem itens no fim; uma limpeza reinicia o índice.
    if (inputs.some((input, i) => input.length < current.inputs[i].length ||
      (current.inputs[i].length > 0 && input[current.inputs[i].length - 1] !== current.inputs[i][current.inputs[i].length - 1]))) {
      current = { inputs: [[], [], []], items: [], byId: new Map() };
    }
    const insert = (item: Item) => {
      let low = 0;
      let high = current.items.length;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (compareItems(current.items[mid], item) <= 0) low = mid + 1;
        else high = mid;
      }
      current.items.splice(low, 0, item);
      current.byId.set(item.id, item);
    };
    medications.slice(current.inputs[0].length).forEach((med) => insert({
      id: med.id, time: med.time, totalTime: med.totalTime, kind: 'medication',
      label: `Medicação: ${med.name}`, sequence: med.sequence, medicationName: med.name,
    }));
    shockLog.slice(current.inputs[1].length).forEach((shock) => insert({
      id: shock.id, time: shock.time, totalTime: shock.totalTime, cycle: shock.cycle,
      kind: 'shock', label: shock.type, sequence: shock.sequence,
    }));
    events.slice(current.inputs[2].length).forEach((ev) => insert({
      id: ev.id, time: ev.time, totalTime: ev.totalTime, cycle: ev.cycle,
      kind: ev.kind, label: ev.label, detail: ev.detail, sequence: ev.sequence,
    }));
    current.inputs = inputs;
    cache.current = current;
    return current;
  }, [medications, shockLog, events]);
  const anchor = endId === null ? undefined : byId.get(endId);
  let low = 0;
  let high = items.length;
  if (anchor) {
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (compareItems(items[mid], anchor) < 0) low = mid + 1;
      else high = mid;
    }
  }
  const anchorIndex = anchor ? low : -1;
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
  }, [medications, shockLog, events, endId]);

  const hasItems = items.length > 0;
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (following.current && viewport.clientHeight > 0) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [hasItems, showEmpty]);

  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport || !viewport.clientHeight) return;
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

  if (!hasItems && !showEmpty) return null;

  return (
    <Card className="acls-glass text-[#f5f7fb]">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight">Linha do tempo <span className="code-red-log-caption">Registros</span></CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {start > 0 && <button type="button" onClick={showPrevious} className="mb-2 text-sm text-[#80d6ee] underline">Ver anteriores ({start})</button>}
        {!hasItems && <p className="text-sm text-muted-foreground">Nenhum evento registrado.</p>}
        <div hidden={!hasItems} ref={viewportRef} onScroll={handleScroll} tabIndex={hasItems ? 0 : -1} role="region" aria-label="Histórico de eventos registrados" className="code-red-event-viewport overflow-y-auto">
          <ol className="acls-event-track relative space-y-2 pl-5 pr-1">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                data-kind={item.kind}
                data-medication={item.medicationName}
                className="code-red-event relative flex items-center gap-2 rounded-md border border-[#373e48] bg-[#191d23] p-2.5 motion-safe:animate-fade-in"
              >
                <div className="code-red-event-time flex shrink-0 flex-col font-mono tabular-nums">
                  <span className="text-sm">{formatTime(item.totalTime)}</span>
                  <span className="text-xs text-[#bac2ce]">{item.time.toLocaleTimeString('pt-BR', { hour12: false })}</span>
                  {item.cycle !== undefined && (
                    <span className="text-xs uppercase tracking-wide text-[#8fa3b8]">Ciclo {item.cycle}</span>
                  )}
                </div>
                <span aria-hidden="true" className={`acls-event-marker absolute top-1/2 size-2 -translate-y-1/2 rounded-full ${dotColor[item.kind]}`} />
                <span className="code-red-event-icon" aria-hidden="true">{item.kind === "shock" ? <Zap/> : item.kind === "medication" ? <Syringe/> : item.kind === "airway" ? <Wind/> : item.kind === "outcome" ? <Check/> : item.kind === "team" ? <UserRound/> : item.kind === "rhythm" ? <HeartPulse/> : <Activity/>}</span>
                <span className="code-red-event-label min-w-0 break-words text-sm font-medium leading-5">
                  {item.medicationName === "Epinefrina" ? "Adrenalina" : item.medicationName ?? item.label}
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
