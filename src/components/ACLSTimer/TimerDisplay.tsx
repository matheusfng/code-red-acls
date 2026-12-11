import React from 'react';
import { Heart } from 'lucide-react';

interface TimerDisplayProps {
  totalSeconds: number;
  currentCycle: number;
  completedCycles: number;
  remainingCycleTime: number;
  cycleDuration: number;
  epinephrineCountdown: number;
  epinephrineReminderSeconds: number;
  isEpinephrineUrgent: boolean;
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
  cycleDuration,
  epinephrineCountdown,
  epinephrineReminderSeconds,
  isEpinephrineUrgent,
  formatTime,
  isCycleEndingWarning,
  isCycleEndingCritical,
  metronomeActive,
  heartBeat,
  compressionGuide,
}) => {
  const rings = [
    {
      label: 'Ciclo de compressões', position: 'Externo', radius: 89,
      remaining: remainingCycleTime, duration: cycleDuration,
      color: isCycleEndingCritical ? 'text-[#ff5b6e]' : isCycleEndingWarning ? 'text-warning' : 'text-[#3cd9ff]',
      signal: isCycleEndingCritical ? 'crítico' : isCycleEndingWarning ? 'atenção' : '',
    },
    {
      label: 'Lembrete de adrenalina', position: 'Interno', radius: 78,
      remaining: epinephrineCountdown, duration: epinephrineReminderSeconds,
      color: isEpinephrineUrgent ? 'text-[#ff5b6e]' : 'text-[#c4a3ff]',
      signal: isEpinephrineUrgent ? 'urgente' : '',
    },
  ];
  return (
    <div className="code-red-timer-display flex flex-col gap-1 text-[#f5f7fb] [.motion-safe\:animate-pulse:has(&)]:!animate-none">
      <div className="code-red-clock-stats grid grid-cols-2 divide-x divide-[#334259] acls-glass">
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-2.5 py-1.5 md:px-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#bfccdd]">Tempo Total</p>
          <div className={`font-mono text-xl md:text-2xl font-semibold leading-tight tabular-nums ${
            isCycleEndingCritical ? 'text-emergency' : 'text-foreground'
          }`}>
            {formatTime(totalSeconds)}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-2.5 py-1.5 md:px-4">
          <span className="text-lg md:text-xl font-semibold text-[#58dbff]">Ciclo {currentCycle}</span>
          <span className="text-xs text-[#bfccdd]">{completedCycles} completos</span>
        </div>
      </div>

      <div className={`acls-dial relative flex aspect-square max-w-full items-center justify-center self-center rounded-full border transition-colors duration-150 ${
        isCycleEndingCritical ? 'border-[#ff5b6e] text-[#ff5b6e]'
          : isCycleEndingWarning ? 'border-warning text-warning' : 'border-[#39738c] text-[#3cd9ff]'
      }`}>
        {(isCycleEndingWarning || isCycleEndingCritical) && (
          <span aria-hidden="true" className={`pointer-events-none absolute -inset-px rounded-[inherit] border-2 border-current shadow-[0_0_12px_currentColor] motion-reduce:opacity-60 ${
            isCycleEndingCritical ? 'motion-safe:animate-alert-blink' : 'motion-safe:animate-pulse'
          }`} />
        )}
        <svg className="size-[95%] -rotate-90" viewBox="0 0 192 192" fill="none" strokeWidth="8" aria-hidden="true">
          {rings.map(({ label, radius, remaining, duration, color }) => (
            <g key={label} className={color}>
              <circle cx="96" cy="96" r={radius} stroke="#243449" />
              <circle cx="96" cy="96" r={radius} stroke="currentColor" strokeLinecap="round"
                className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear"
                pathLength={duration} strokeDasharray={duration}
                strokeDashoffset={duration - Math.max(0, Math.min(duration, remaining))} />
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <Heart aria-hidden="true" fill="currentColor" data-testid="cpr-heart" className={`h-6 w-6 ${
            compressionGuide ? 'cpr-heart text-[#ff5b6e]'
              : metronomeActive ? 'text-[#ff5b6e]/70' : 'text-[#677382]'
          }`} />
          <span className={`acls-dial-time transition-colors duration-150 ${
            isCycleEndingCritical ? 'text-[#ff5b6e]' : isCycleEndingWarning ? 'text-warning' : 'acls-dial-time--normal'
          }`}>{formatTime(remainingCycleTime)}</span>
          <p className="code-red-dial-caption text-xs font-medium uppercase tracking-wide text-[#bfccdd]">Restante do Ciclo</p>
        </div>
      </div>
      <div className="code-red-ring-tags grid grid-cols-2 gap-1 text-xs leading-tight">
        {rings.map(({ label, position, remaining, duration, signal, color }) => (
          <div key={label} role="progressbar" aria-label={label} aria-valuemin={0}
            aria-valuemax={duration} aria-valuenow={Math.max(0, Math.min(duration, remaining))}
            aria-valuetext={[formatTime(remaining), signal].filter(Boolean).join(' · ')}
            className={`border-l-2 border-current pl-1.5 font-medium ${color}`}>
            {label}
            <span className="block tabular-nums">{position} · {formatTime(remaining)}{signal && ` · ${signal}`}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
