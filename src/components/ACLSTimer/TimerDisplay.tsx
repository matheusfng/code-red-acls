import React from 'react';
import { Heart } from 'lucide-react';

interface TimerDisplayProps {
  totalSeconds: number;
  currentCycle: number;
  completedCycles: number;
  remainingCycleTime: number;
  formatTime: (seconds: number) => string;
  isCycleEndingWarning: boolean;
  isCycleEndingCritical: boolean;
  metronomeActive: boolean;
  heartBeat: boolean;
  compressionGuide: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  totalSeconds,
  currentCycle,
  completedCycles,
  remainingCycleTime,
  formatTime,
  isCycleEndingWarning,
  isCycleEndingCritical,
  metronomeActive,
  heartBeat,
  compressionGuide,
}) => {
  // O pulso do contêiner da tela é substituído pelo pulso do contorno do cronômetro.
  return (
    <div className="code-red-timer-display flex flex-col gap-2 text-[#f5f7fb] [.motion-safe\:animate-pulse:has(&)]:!animate-none">
      <div className="code-red-clock-stats grid grid-cols-2 divide-x divide-[#36404c] rounded-lg acls-glass">
        <div className="px-3 py-2">
          <p className="text-xs font-medium uppercase tracking-wide text-[#b9c2cf]">Tempo Total</p>
          <div className={`font-mono text-2xl font-semibold leading-tight tabular-nums ${
            isCycleEndingCritical ? 'text-emergency' : 'text-foreground'
          }`}>
            {formatTime(totalSeconds)}
          </div>
        </div>
        <div className="flex flex-wrap items-baseline content-center justify-between gap-x-2 px-3 py-2">
          <span className="text-xl font-semibold text-[#2ccbff]">Ciclo {currentCycle}</span>
          <span className="text-xs text-[#b9c2cf]">{completedCycles} completos</span>
        </div>
      </div>

      <div className={`acls-dial relative flex aspect-square w-[208px] max-w-full items-center justify-center self-center rounded-full border transition-colors duration-300 md:w-[200px] ${
        isCycleEndingCritical ? 'border-[#ff5b6e] text-[#ff5b6e]'
          : isCycleEndingWarning ? 'border-warning text-warning' : 'border-[#36404c] text-[#2ccbff]'
      }`}>
        {(isCycleEndingWarning || isCycleEndingCritical) && (
          <span aria-hidden="true" className={`pointer-events-none absolute -inset-px rounded-[inherit] border-2 border-current shadow-[0_0_12px_currentColor] motion-reduce:opacity-60 ${
            isCycleEndingCritical ? 'motion-safe:animate-alert-blink' : 'motion-safe:animate-pulse'
          }`} />
        )}
        <svg className="size-[95%] -rotate-90" viewBox="0 0 192 192" fill="none" strokeWidth="8" aria-hidden="true">
          <circle cx="96" cy="96" r="84" stroke="#303945" />
          <circle cx="96" cy="96" r="73" className="acls-dial-inner" />
          <circle cx="96" cy="96" r="84" stroke="currentColor" strokeLinecap="round"
            className="acls-dial-progress motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear"
            pathLength="120" strokeDasharray="120" strokeDashoffset={120 - Math.min(120, Math.max(0, remainingCycleTime))} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <Heart aria-hidden="true" fill="currentColor" data-testid="cpr-heart" className={`h-6 w-6 ${
            compressionGuide ? 'cpr-heart text-[#ff5b6e]'
              : metronomeActive ? 'text-[#ff5b6e]/70' : 'text-[#677382]'
          }`} />
          <span className={`acls-dial-time font-semibold tracking-tight tabular-nums transition-colors duration-300 ${
            isCycleEndingCritical ? 'text-[#ff5b6e]' : isCycleEndingWarning ? 'text-warning' : 'text-[#f5f7fb]'
          }`}>{formatTime(remainingCycleTime)}</span>
          <p className="code-red-dial-caption text-xs font-medium uppercase tracking-wide text-[#b9c2cf]">Restante do Ciclo</p>
        </div>
      </div>
    </div>
  );
};
