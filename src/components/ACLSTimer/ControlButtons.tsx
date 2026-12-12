import React, { useRef, useState } from 'react';
import { Play, Pause, Square, Heart, Zap, Activity, RotateCcw, Syringe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StopConfirmDialog, PCROutcome } from './StopConfirmDialog';
import { ResetConfirmDialog } from './ResetConfirmDialog';

interface ControlButtonsProps {
  isRunning: boolean;
  canStop: boolean;
  showPulseCheck: boolean;
  metronomeActive: boolean;
  epinephrineCount: number;
  epinephrineCountdownText: string;
  epinephrineReminderLabel: string;
  defibrillationCount: number;
  cardioversionCount: number;
  isEpinephrineUrgent: boolean;
  isCycleEndingCritical: boolean;
  onStart: () => void;
  onPause: () => void;
  onStop: (outcome?: PCROutcome) => void;
  onReset: () => void;
  onPulseCheck: () => void;
  onEpinephrine: () => void;
  onAmiodarone: () => void;
  amiodaroneCount: number;
  onDefibrillation: () => void;
  onCardioversion: () => void;
  onToggleMetronome: () => void;
  compressionsHeld?: boolean;
  onToggleCompressions?: () => void;
}

const buttonLayout = 'acls-control inline-flex h-14 md:h-12 flex-row items-center justify-center gap-2 rounded-md px-2 !text-label-lg touch-manipulation';

const withHapticFeedback = (onClick: () => void): React.MouseEventHandler<HTMLButtonElement> => (event) => {
  if (event.currentTarget.disabled) return;

  try {
    navigator.vibrate?.(10);
  } catch {
    // A ação do botão continua se a vibração falhar.
  }

  onClick();
};

export const ControlButtons: React.FC<ControlButtonsProps> = ({
  isRunning,
  canStop,
  showPulseCheck,
  metronomeActive,
  epinephrineCount,
  epinephrineCountdownText,
  epinephrineReminderLabel,
  defibrillationCount,
  cardioversionCount,
  isEpinephrineUrgent,
  isCycleEndingCritical,
  onStart,
  onPause,
  onStop,
  onReset,
  onPulseCheck,
  onEpinephrine,
  onAmiodarone,
  amiodaroneCount,
  onDefibrillation,
  onCardioversion,
  onToggleMetronome,
  compressionsHeld,
  onToggleCompressions,
}) => {
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const lastCompressionsClick = useRef<number>();

  const handleToggleCompressions = () => {
    const now = performance.now();
    if (lastCompressionsClick.current !== undefined && now - lastCompressionsClick.current < 800) return;
    lastCompressionsClick.current = now;
    onToggleCompressions?.();
  };

  const handleStopClick = () => {
    setShowStopDialog(true);
  };

  const handleStopConfirm = (outcome: PCROutcome) => {
    onStop(outcome);
    setShowStopDialog(false);
  };

  const handleResetClick = () => {
    setShowResetDialog(true);
  };

  const handleResetConfirm = () => {
    onReset();
    setShowStopDialog(false);
    setShowResetDialog(false);
  };
  return (
    <>
      <div className="code-red-action-grid" data-running={isRunning}>
      <div className="contents">
        {/* Botão principal grande - Play/Pause */}
        <Button
          ref={startButtonRef}
          onClick={withHapticFeedback(isRunning ? onPause : onStart)}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck && isRunning}
          className={`${buttonLayout} code-red-start ${isRunning ? 'acls-control--pause' : 'acls-control--primary'}`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 md:w-6 md:h-6" />
              Pausar timer
            </>
          ) : (
            <>
              <Play className="w-5 h-5 md:w-6 md:h-6" />
              {canStop ? 'RETOMAR' : 'INICIAR'}
            </>
          )}
        </Button>
        
        <div className="contents">
          <Button
            onClick={withHapticFeedback(onEpinephrine)}
            variant="default"
            size="lg"
            disabled={!isRunning}
            className={`${buttonLayout} acls-control--adrenaline code-red-adrenaline relative w-full`}
          >
            {isRunning && (isCycleEndingCritical || isEpinephrineUrgent) && (
              <span aria-hidden="true" className={`pointer-events-none absolute -inset-0.5 rounded-[inherit] border border-emergency motion-reduce:opacity-60 ${
                isCycleEndingCritical ? 'shadow-[0_0_24px_rgba(239,68,68,0.8)] motion-safe:animate-alert-blink'
                  : 'shadow-[0_0_20px_rgba(239,68,68,0.6)] motion-safe:animate-pulse-emergency'
              }`} />
            )}
            <Syringe aria-hidden="true" className="h-5 w-5 shrink-0" />
            <div className="leading-tight">
              Adrenalina {epinephrineCount > 0 && `(${epinephrineCount})`}
            </div>
          </Button>
          <div className={`code-red-epi-reminder code-red-reminder-row flex min-h-10 flex-wrap items-center justify-between gap-1 rounded-md border px-2 py-1 text-center motion-safe:transition-colors ${
            isEpinephrineUrgent || isCycleEndingCritical ? 'border-[#ff5b6e] bg-[#311d25]' : 'border-[#36404c] bg-[#141a22]'
          }`}>
            <p className="text-xs font-semibold">{epinephrineReminderLabel}</p>
            <span role="timer" aria-label="Lembrete de adrenalina" aria-live="off" className={`relative shrink-0 rounded px-2 py-1 font-mono text-sm font-semibold tabular-nums ${
              isEpinephrineUrgent || isCycleEndingCritical ? 'bg-[#ff5b6e] text-[#210b10]' : 'bg-[#39341c] text-[#fde047]'
            }`}>
              {epinephrineCountdownText}
              {isCycleEndingCritical && (
                <span aria-hidden="true" className="pointer-events-none absolute -inset-0.5 rounded-[inherit] ring-1 ring-emergency motion-safe:animate-alert-blink motion-reduce:opacity-60" />
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Segunda linha - Controles secundários */}
      <div className="contents">
        <Button
          aria-label="Encerrar atendimento"
          onClick={withHapticFeedback(handleStopClick)}
          variant="destructive"
          size="lg"
          disabled={!canStop}
          className={`${buttonLayout} code-red-stop acls-control--shock`}
        >
          <Square className="w-4 h-4" />
          Encerrar
        </Button>
        
        <Button
          onClick={withHapticFeedback(handleResetClick)}
          variant="outline"
          size="lg"
          className={`${buttonLayout} code-red-reset`}
        >
          <RotateCcw aria-hidden="true" className="w-4 h-4" />
          Reiniciar
        </Button>
        
        <Button
          onClick={withHapticFeedback(onPulseCheck)}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className={`${buttonLayout} code-red-check acls-control--primary`}
        >
          <Activity aria-hidden="true" className="w-4 h-4" />
          Checar ritmo
        </Button>
        
        <Button
          onClick={withHapticFeedback(onToggleMetronome)}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          aria-pressed={metronomeActive}
          className={`${buttonLayout} code-red-bpm ${metronomeActive ? 'acls-control--primary' : ''}`}
        >
          <Heart className={`w-4 h-4 ${
            metronomeActive ? 'motion-safe:animate-heartbeat' : ''
          }`} />
          BPM
        </Button>
          {onToggleCompressions && (
            <Button
              onClick={withHapticFeedback(handleToggleCompressions)}
              disabled={!isRunning}
              variant="outline"
              aria-pressed={!!compressionsHeld}
              className={`${buttonLayout} code-red-compressions col-span-2 ${compressionsHeld ? 'acls-control--adrenaline' : ''}`}
            >
              <Activity className="h-4 w-4" />
              {compressionsHeld ? 'Retomar compressões' : 'Pausar compressões'}
            </Button>
          )}
      </div>

      {/* Terceira linha - Choques */}
      <div className="contents">
        <Button
          aria-label={`Choque — registrar desfibrilação (${defibrillationCount})`}
          onClick={withHapticFeedback(onDefibrillation)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} code-red-shock acls-control--shock`}
        >
          <Zap className="w-4 h-4 md:w-5 md:h-5" />
          Choque ({defibrillationCount})
        </Button>
        
        <Button
          onClick={withHapticFeedback(onCardioversion)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} code-red-cardio acls-control--cardioversion`}
        >
          <Activity className="w-4 h-4 md:w-5 md:h-5" />
          Cardioversão ({cardioversionCount})
        </Button>
      </div>

        <Button type="button" className={`${buttonLayout} code-red-amiodarone`} disabled={!isRunning} onClick={withHapticFeedback(onAmiodarone)} aria-label="Registrar amiodarona"><Syringe aria-hidden="true" className="w-5 h-5"/> Amiodarona{amiodaroneCount > 0 ? ` (${amiodaroneCount})` : ""}</Button>
        <Button type="button" className={`${buttonLayout} code-red-rce`} disabled={!canStop} onClick={withHapticFeedback(handleStopClick)}><Heart aria-hidden="true" className="w-5 h-5"/> RCE / desfecho</Button>
      </div>
      {/* Dialogs */}
      <StopConfirmDialog
        open={canStop && showStopDialog}
        confirmFocusRef={startButtonRef}
        onOutcome={handleStopConfirm}
        onCancel={() => setShowStopDialog(false)}
      />
      
      <ResetConfirmDialog
        open={showResetDialog}
        confirmFocusRef={startButtonRef}
        onConfirm={handleResetConfirm}
        onCancel={() => setShowResetDialog(false)}
      />
    </>
  );
};
