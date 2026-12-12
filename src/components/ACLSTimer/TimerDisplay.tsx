import React from 'react';
import { Heart } from 'lucide-react';

interface TimerDisplayProps {
  arrestType: string;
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
  arrestType,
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
          <div data-testid="total-time" className={`code-red-total-time font-mono text-2xl font-semibold leading-tight tabular-nums ${
            isCycleEndingCritical ? 'text-emergency' : 'text-foreground'
          }`}>
            {formatTime(totalSeconds)}
          </div>
        </div>
        <div className="flex flex-wrap items-baseline content-center justify-between gap-x-2 px-3 py-2">
          <span className="text-xs uppercase tracking-wide text-[#b9c2cf]">Ritmo registrado</span>
          <span className="w-full text-sm font-semibold text-[#ffd9df]">{arrestType || "Não selecionado"}</span>
        </div>
      </div>

      <div data-testid="cycle-dial" className={`acls-dial code-red-precision-dial relative flex aspect-square max-w-full items-center justify-center self-center rounded-full border ${
        isCycleEndingCritical ? 'border-[#ff5b6e] text-[#ff5b6e]'
          : isCycleEndingWarning ? 'border-warning text-warning' : 'border-[#36404c] text-[#2ccbff]'
      }`}>
        {(isCycleEndingWarning || isCycleEndingCritical) && (
          <span aria-hidden="true" className={`pointer-events-none absolute -inset-px rounded-[inherit] border-2 border-current shadow-[0_0_12px_currentColor] motion-reduce:opacity-60 ${
            isCycleEndingCritical ? 'motion-safe:animate-alert-blink' : 'motion-safe:animate-pulse'
          }`} />
        )}
        <svg className="code-red-dial-rings size-[95%] -rotate-90" viewBox="0 0 192 192" fill="none" strokeWidth="8" aria-hidden="true">
          <circle cx="96" cy="96" r="84" stroke="#303945" />
          <circle cx="96" cy="96" r="72" stroke="#26313a" strokeWidth="7" />
          <circle cx="96" cy="96" r="72" stroke="#ff2d55" strokeWidth="7" strokeLinecap="round" className="code-red-inner-progress" pathLength="120" strokeDasharray="120" strokeDashoffset={Math.min(120, Math.max(0, remainingCycleTime))} />
          <circle cx="96" cy="96" r="84" stroke="currentColor" strokeLinecap="round"
            className="acls-dial-progress motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear"
            pathLength="120" strokeDasharray="120" strokeDashoffset={120 - Math.min(120, Math.max(0, remainingCycleTime))} />
        </svg>
        <div className="code-red-dial-center">
          <div className="code-red-dial-cycle-row">
          <Heart aria-hidden="true" fill="currentColor" data-testid="cpr-heart" className={`h-6 w-6 ${
            compressionGuide ? 'cpr-heart text-[#ff5b6e]'
              : metronomeActive ? 'text-[#ff5b6e]/70' : 'text-[#677382]'
          }`} />
          <span data-testid="cycle-number" className="code-red-cycle-label">Ciclo {currentCycle}</span>
          </div>
          <span data-testid="cycle-time" role="timer" aria-label="Tempo restante do ciclo" aria-live="off" className={`acls-dial-time font-semibold tabular-nums ${
            isCycleEndingCritical ? 'text-[#ff5b6e]' : isCycleEndingWarning ? 'text-warning' : 'text-[#f5f7fb]'
          }`}>{formatTime(remainingCycleTime)}</span>
          <p className="code-red-dial-caption text-[#b9c2cf]">Restante do ciclo</p>
          <span data-testid="completed-cycles" className="code-red-cycle-chip">{completedCycles} completos</span>
        </div>
      </div>
      <div className="code-red-dial-meta"><span>Metrônomo <strong>{metronomeActive ? "110 BPM" : "Desligado"}</strong></span><span>Tempo do ciclo <strong>2 min</strong></span><span className="code-red-percent">Restante <strong>{Math.round(Math.max(0, Math.min(120, remainingCycleTime)) / 120 * 100)}%</strong></span></div>
    </div>
  );
};
