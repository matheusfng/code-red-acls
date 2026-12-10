import React from 'react';
import { Heart } from 'lucide-react';

interface TimerDisplayProps {
  totalSeconds: number;
  currentCycle: number;
  completedCycles: number;
  remainingCycleTime: number;
  epinephrineCountdown: number;
  formatTime: (seconds: number) => string;
  isCycleEndingWarning: boolean;
  isCycleEndingCritical: boolean;
  isEpinephrineUrgent: boolean;
  metronomeActive: boolean;
  heartBeat: boolean;
  compressionGuide: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  totalSeconds,
  currentCycle,
  completedCycles,
  remainingCycleTime,
  epinephrineCountdown,
  formatTime,
  isCycleEndingWarning,
  isCycleEndingCritical,
  isEpinephrineUrgent,
  metronomeActive,
  heartBeat,
  compressionGuide,
}) => {
  // O pulso do contêiner da tela é substituído pelo pulso do contorno do cronômetro.
  return (
    <div className="flex flex-col gap-3 text-[#f5f7fb] [.motion-safe\:animate-pulse:has(&)]:!animate-none">
      <div className="grid grid-cols-2 divide-x divide-[#36404c] rounded-lg border border-[#36404c] bg-[#141a22]">
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#b9c2cf]">Tempo Total</p>
          <div className={`mt-1 font-mono text-3xl font-semibold leading-tight tabular-nums ${
            isCycleEndingCritical ? 'text-emergency' : 'text-foreground'
          }`}>
            {formatTime(totalSeconds)}
          </div>
        </div>
        <div className="flex flex-wrap items-baseline content-center justify-between gap-x-2 p-4">
          <span className="text-xl font-semibold text-[#2ccbff]">Ciclo {currentCycle}</span>
          <span className="text-xs text-[#b9c2cf]">{completedCycles} completos</span>
        </div>
      </div>

      <div className={`relative my-1 flex h-[200px] w-[200px] items-center justify-center self-center rounded-full border bg-[#141a22] transition-colors duration-300 md:h-[216px] md:w-[216px] lg:h-[240px] lg:w-[240px] ${
        isCycleEndingCritical ? 'border-[#ff5b6e] text-[#ff5b6e]'
          : isCycleEndingWarning ? 'border-warning text-warning' : 'border-[#36404c] text-[#2ccbff]'
      }`}>
        {(isCycleEndingWarning || isCycleEndingCritical) && (
          <span aria-hidden="true" className={`pointer-events-none absolute -inset-px rounded-[inherit] border-2 border-current shadow-[0_0_12px_currentColor] motion-reduce:opacity-60 ${
            isCycleEndingCritical ? 'motion-safe:animate-alert-blink' : 'motion-safe:animate-pulse'
          }`} />
        )}
        <svg className="h-48 w-48 -rotate-90 md:h-[204px] md:w-[204px] lg:h-[228px] lg:w-[228px]" viewBox="0 0 192 192" fill="none" strokeWidth="8" aria-hidden="true">
          <circle cx="96" cy="96" r="84" stroke="#303945" />
          <circle cx="96" cy="96" r="84" stroke="currentColor" strokeLinecap="round"
            className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear"
            pathLength="120" strokeDasharray="120" strokeDashoffset={120 - Math.min(120, Math.max(0, remainingCycleTime))} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <Heart aria-hidden="true" fill="currentColor" data-testid="cpr-heart" className={`h-6 w-6 ${
            compressionGuide ? 'cpr-heart text-[#ff5b6e]'
              : metronomeActive ? 'text-[#ff5b6e]/70' : 'text-[#677382]'
          }`} />
          <span className={`text-5xl font-semibold leading-tight tracking-tight tabular-nums transition-colors duration-300 ${
            isCycleEndingCritical ? 'text-[#ff5b6e]' : isCycleEndingWarning ? 'text-warning' : 'text-[#f5f7fb]'
          }`}>{formatTime(remainingCycleTime)}</span>
          <p className="text-xs font-medium uppercase tracking-wide text-[#b9c2cf]">Restante do Ciclo</p>
        </div>
      </div>

      <div className={`flex min-h-16 items-center justify-between gap-3 rounded-md border p-4 transition-colors duration-300 ${
        isEpinephrineUrgent || isCycleEndingCritical ? 'border-[#ff5b6e] bg-[#311d25]' : 'border-[#36404c] bg-[#141a22]'
      }`}>
        <div>
          <p className="text-base font-semibold">Próxima Adrenalina</p>
          <p className="text-xs text-[#b9c2cf]">repetir a cada 3 a 5 min</p>
        </div>
        <span className={`relative rounded px-2 py-1 font-mono text-sm font-semibold tabular-nums ${
          isEpinephrineUrgent || isCycleEndingCritical ? 'bg-[#ff5b6e] text-[#210b10]' : 'bg-[#39341c] text-[#fde047]'
        }`}>
          {formatTime(epinephrineCountdown)}
          {isCycleEndingCritical && (
            <span aria-hidden="true" className="pointer-events-none absolute -inset-0.5 rounded-[inherit] ring-1 ring-emergency motion-safe:animate-alert-blink motion-reduce:opacity-60" />
          )}
        </span>
      </div>
    </div>
  );
};
