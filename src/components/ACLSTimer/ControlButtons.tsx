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

const actionStyle = 'shadow-none focus-visible:ring-[#2CCBFF] disabled:opacity-50';
const buttonLayout = 'inline-flex h-14 flex-row items-center justify-center gap-2 rounded-md px-2 !text-label-lg touch-manipulation';
const buttonMotion = 'transition-[color,background-color,border-color,box-shadow,scale] duration-state-change ease-state-change motion-safe:enabled:active:[scale:0.97] motion-reduce:transition-none motion-reduce:transform-none';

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
      <div className="grid grid-cols-2 gap-2 md:gap-3 mb-2 md:mb-3">
        {/* Botão principal grande - Play/Pause */}
        <Button
          ref={startButtonRef}
          onClick={withHapticFeedback(isRunning ? onPause : onStart)}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck}
          className={`${actionStyle} ${buttonLayout} ${buttonMotion} ${isRunning ? 'border border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541]' : 'bg-[#2CCBFF] text-[#071820] hover:bg-[#63D9FF]'}`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 md:w-6 md:h-6" />
              PAUSAR
            </>
          ) : (
            <>
              <Play className="w-5 h-5 md:w-6 md:h-6" />
              INICIAR
            </>
          )}
        </Button>
        
        <div className="flex min-w-0 flex-col gap-2">
          <Button
            onClick={withHapticFeedback(onEpinephrine)}
            variant="default"
            size="lg"
            aria-describedby="epinephrine-reminder-description"
            disabled={!isRunning}
            className={`${buttonLayout} ${buttonMotion} relative w-full bg-emergency text-emergency-foreground hover:bg-emergency/90 shadow-sm hover:shadow-md`}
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
          <div className={`rounded-md border p-2 text-center motion-safe:transition-colors ${
            isEpinephrineUrgent || isCycleEndingCritical ? 'border-[#ff5b6e] bg-[#311d25]' : 'border-[#36404c] bg-[#141a22]'
          }`}>
            <p className="text-xs font-semibold text-foreground">Próxima Adrenalina</p>
            <span role="timer" aria-label="Próxima Adrenalina" aria-live="off" className={`relative my-1 inline-block rounded px-2 py-1 font-mono text-sm font-semibold tabular-nums ${
              isEpinephrineUrgent || isCycleEndingCritical ? 'bg-[#ff5b6e] text-[#210b10]' : 'bg-[#39341c] text-[#fde047]'
            }`}>
              {epinephrineCountdownText}
              {isCycleEndingCritical && (
                <span aria-hidden="true" className="pointer-events-none absolute -inset-0.5 rounded-[inherit] ring-1 ring-emergency motion-safe:animate-alert-blink motion-reduce:opacity-60" />
              )}
            </span>
            <div id="epinephrine-reminder-description" className="text-xs leading-snug text-[#b9c2cf]">
              <p>repetir a cada 3 a 5 min</p>
              <p>Lembrete de apoio, não prescrição.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Segunda linha - Controles secundários */}
      <div className="grid grid-cols-2 gap-2 md:gap-3 mb-2 md:mb-3">
        <Button
          onClick={withHapticFeedback(handleStopClick)}
          variant="destructive"
          size="lg"
          disabled={!canStop}
          className={`${actionStyle} ${buttonLayout} ${buttonMotion} border border-[#703843] bg-[#311D24] text-[#FFABB5] hover:bg-[#48252E]`}
        >
          <Square className="w-4 h-4" />
          PARAR
        </Button>
        
        <Button
          onClick={withHapticFeedback(handleResetClick)}
          variant="outline"
          size="lg"
          className={`${actionStyle} ${buttonLayout} ${buttonMotion} border border-[#394451] bg-[#171D25] text-[#C2CAD4] hover:bg-[#222B35] hover:text-white`}
        >
          <RotateCcw aria-hidden="true" className="w-4 h-4" />
          RESET
        </Button>
        
        <Button
          onClick={withHapticFeedback(onPulseCheck)}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className={`${actionStyle} ${buttonLayout} ${buttonMotion} border border-[#394451] bg-[#171D25] text-[#F5F7FB] hover:bg-[#222B35] hover:text-white`}
        >
          <Activity aria-hidden="true" className="w-4 h-4" />
          PULSO
        </Button>
        
        <Button
          onClick={withHapticFeedback(onToggleMetronome)}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          aria-pressed={metronomeActive}
          className={`${actionStyle} ${buttonLayout} ${buttonMotion} border ${metronomeActive ? 'border-[#2CCBFF] bg-[#123441] text-[#2CCBFF] hover:bg-[#194554]' : 'border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541] hover:text-white'}`}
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
              className={`${actionStyle} ${buttonLayout} ${buttonMotion} col-span-2 border ${compressionsHeld ? 'border-[#f2b23e] bg-[#3a2c14] text-[#f2b23e] hover:bg-[#443518]' : 'border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541] hover:text-white'}`}
            >
              <Activity className="h-4 w-4" />
              {compressionsHeld ? 'Retomar compressões' : 'Pausar compressões'}
            </Button>
          )}
      </div>

      {/* Terceira linha - Choques */}
      <div className="grid grid-cols-2 gap-2 md:gap-3">
        <Button
          onClick={withHapticFeedback(onDefibrillation)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} ${buttonMotion} bg-warning text-warning-foreground hover:bg-warning/90 hover:text-warning-foreground shadow-sm hover:shadow-md`}
        >
          <Zap className="w-4 h-4 md:w-5 md:h-5" />
          DESFIB ({defibrillationCount})
        </Button>
        
        <Button
          onClick={withHapticFeedback(onCardioversion)}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className={`${buttonLayout} ${buttonMotion} bg-accent text-accent-foreground hover:bg-accent/90 hover:text-accent-foreground shadow-sm hover:shadow-md`}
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
