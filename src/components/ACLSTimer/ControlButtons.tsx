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
      {/* Controles principais - Profissional e mobile-first */}
      <div className="grid grid-cols-2 gap-2 mb-2">
        {/* Botão principal grande - Play/Pause */}
        <Button
          ref={startButtonRef}
          onClick={withHapticFeedback(isRunning ? onPause : onStart)}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck && isRunning}
          className={`${buttonLayout} ${isRunning ? 'acls-control--pause' : 'acls-control--primary'}`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 md:w-6 md:h-6" />
              PAUSAR
            </>
          ) : (
            <>
              <Play className="w-5 h-5 md:w-6 md:h-6" />
              {canStop ? 'RETOMAR' : 'INICIAR'}
            </>
          )}
        </Button>
        
        <div className="flex min-w-0 flex-col gap-2">
          <Button
            onClick={withHapticFeedback(onEpinephrine)}
            variant="default"
            size="lg"
            disabled={!isRunning}
            className={`${buttonLayout} acls-control--adrenaline relative w-full`}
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
          <div className={`code-red-epi-reminder flex min-h-10 flex-wrap items-center justify-between gap-1 rounded-md border px-2 py-1 text-center motion-safe:transition-colors ${
            isEpinephrineUrgent || isCycleEndingCritical ? 'border-[#ff5b6e] bg-[#311d25]' : 'border-[#36404c] bg-[#141a22]'
          }`}>
            <p className="text-xs font-semibold text-foreground">Lembrete</p>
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
      <div className="grid grid-cols-2 gap-2 mb-2">
        <Button
          onClick={withHapticFeedback(handleStopClick)}
          variant="destructive"
          size="lg"
          disabled={!canStop}
          className={`${buttonLayout} acls-control--shock`}
        >
          <Square className="w-4 h-4" />
          PARAR
        </Button>
        
        <Button
          onClick={withHapticFeedback(handleResetClick)}
          variant="outline"
          size="lg"
          className={buttonLayout}
        >
          <RotateCcw aria-hidden="true" className="w-4 h-4" />
          RESET
        </Button>
        
        <Button
          onClick={withHapticFeedback(onPulseCheck)}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className={buttonLayout}
        >
          <Activity aria-hidden="true" className="w-4 h-4" />
          PULSO
        </Button>
        
        <Button
          onClick={withHapticFeedback(onToggleMetronome)}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          aria-pressed={metronomeActive}
          className={`${buttonLayout} ${metronomeActive ? 'acls-control--primary' : ''}`}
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
              className={`${buttonLayout} col-span-2 ${compressionsHeld ? 'acls-control--adrenaline' : ''}`}
            >
              <Activity className="h-4 w-4" />
              {compressionsHeld ? 'Retomar compressões' : 'Pausar compressões'}
            </Button>
          )}
      </div>

      {/* Terceira linha - Choques */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={withHapticFeedback(onDefibrillation)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} acls-control--shock`}
        >
          <Zap className="w-4 h-4 md:w-5 md:h-5" />
          DESFIB ({defibrillationCount})
        </Button>
        
        <Button
          onClick={withHapticFeedback(onCardioversion)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} acls-control--cardioversion`}
        >
          <Activity className="w-4 h-4 md:w-5 md:h-5" />
          CARDIO ({cardioversionCount})
        </Button>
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
