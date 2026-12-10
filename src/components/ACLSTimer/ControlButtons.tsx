import React, { useState } from 'react';
import { Play, Pause, Square, Heart, Zap, Activity, RotateCcw, Syringe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StopConfirmDialog, PCROutcome } from './StopConfirmDialog';
import { ResetConfirmDialog } from './ResetConfirmDialog';

interface ControlButtonsProps {
  isRunning: boolean;
  showPulseCheck: boolean;
  metronomeActive: boolean;
  epinephrineCount: number;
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

const actionStyle = 'touch-manipulation shadow-none focus-visible:ring-[#2CCBFF] disabled:opacity-50 motion-safe:transition-transform motion-safe:active:scale-95 motion-reduce:transition-none';
const secondaryStyle = 'h-14 gap-2 rounded-md border px-2 text-sm font-semibold';

export const ControlButtons: React.FC<ControlButtonsProps> = ({
  isRunning,
  showPulseCheck,
  metronomeActive,
  epinephrineCount,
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
    setShowResetDialog(false);
  };
  return (
    <>
      {/* Controles principais - Profissional e mobile-first */}
      <div className="grid grid-cols-3 gap-2 md:gap-3 mb-2 md:mb-3">
        {/* Botão principal grande - Play/Pause */}
        <Button
          onClick={isRunning ? onPause : onStart}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck}
          className={`${actionStyle} col-span-2 h-14 rounded-md text-base font-semibold ${isRunning ? 'border border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541]' : 'bg-[#2CCBFF] text-[#071820] hover:bg-[#63D9FF]'}`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 md:w-6 md:h-6 mr-2" />
              PAUSAR
            </>
          ) : (
            <>
              <Play className="w-5 h-5 md:w-6 md:h-6 mr-2" />
              INICIAR
            </>
          )}
        </Button>
        
        {/* Adrenalina - Botão crítico sempre acessível */}
        <Button
          onClick={onEpinephrine}
          variant="default"
          size="lg"
          disabled={!isRunning}
          className={`h-14 md:h-16 flex flex-col items-center justify-center bg-emergency hover:bg-emergency/90 transition-all duration-200 touch-manipulation shadow-sm hover:shadow-md px-1 text-sm font-semibold motion-safe:active:scale-[0.98] motion-reduce:transition-none ${
            isCycleEndingCritical ? 'motion-safe:animate-alert-blink shadow-[0_0_24px_rgba(239,68,68,0.8)]'
              : isEpinephrineUrgent ? 'motion-safe:animate-pulse-emergency shadow-[0_0_20px_rgba(239,68,68,0.6)]' : ''
          }`}
        >
          <Syringe aria-hidden="true" className="h-5 w-5 shrink-0" />
          <div className="leading-tight">
            ADRENA {epinephrineCount > 0 && `(${epinephrineCount})`}
          </div>
        </Button>
      </div>

      {/* Segunda linha - Controles secundários */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 mb-2 md:mb-3">
        <Button
          onClick={handleStopClick}
          variant="destructive"
          size="lg"
          className={`${actionStyle} ${secondaryStyle} border-[#703843] bg-[#311D24] text-[#FFABB5] hover:bg-[#48252E]`}
        >
          <Square className="w-4 h-4" />
          PARAR
        </Button>
        
        <Button
          onClick={handleResetClick}
          variant="outline"
          size="lg"
          className={`${actionStyle} ${secondaryStyle} border-[#394451] bg-[#171D25] text-[#C2CAD4] hover:bg-[#222B35] hover:text-white`}
        >
          <RotateCcw aria-hidden="true" className="w-4 h-4" />
          RESET
        </Button>
        
        <Button
          onClick={onPulseCheck}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className={`${actionStyle} ${secondaryStyle} border-[#394451] bg-[#171D25] text-[#F5F7FB] hover:bg-[#222B35] hover:text-white`}
        >
          <Activity aria-hidden="true" className="w-4 h-4" />
          PULSO
        </Button>
        
        <Button
          onClick={onToggleMetronome}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          className={`${actionStyle} h-11 self-center rounded-full border px-2 text-sm font-semibold ${metronomeActive ? 'border-[#2CCBFF] bg-[#123441] text-[#2CCBFF] hover:bg-[#194554]' : 'border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541] hover:text-white'}`}
        >
          <Heart className={`w-4 h-4 ${
            metronomeActive ? 'motion-safe:animate-heartbeat' : ''
          }`} />
          BPM
        </Button>
          {onToggleCompressions && (
            <Button
              onClick={onToggleCompressions}
              disabled={!isRunning}
              variant="outline"
              aria-pressed={!!compressionsHeld}
              className={`${actionStyle} h-11 self-center rounded-full border px-2 text-sm font-semibold ${compressionsHeld ? 'border-[#f2b23e] bg-[#3a2c14] text-[#f2b23e] hover:bg-[#443518]' : 'border-[#394451] bg-[#202933] text-[#F5F7FB] hover:bg-[#2A3541] hover:text-white'}`}
            >
              <Activity className="h-4 w-4" />
              {compressionsHeld ? 'Retomar compressões' : 'Pausar compressões'}
            </Button>
          )}
      </div>

      {/* Terceira linha - Choques */}
      <div className="grid grid-cols-2 gap-2 md:gap-3">
        <Button
          onClick={onDefibrillation}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-12 md:h-14 bg-warning text-warning-foreground hover:bg-warning/90 hover:text-warning-foreground font-bold touch-manipulation text-xs md:text-sm shadow-sm hover:shadow-md motion-safe:active:scale-[0.98] motion-reduce:transition-none"
        >
          <Zap className="w-4 h-4 md:w-5 md:h-5 mr-1" />
          DESFIB ({defibrillationCount})
        </Button>
        
        <Button
          onClick={onCardioversion}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-12 md:h-14 bg-accent text-accent-foreground hover:bg-accent/90 hover:text-accent-foreground font-bold touch-manipulation text-xs md:text-sm shadow-sm hover:shadow-md motion-safe:active:scale-[0.98] motion-reduce:transition-none"
        >
          <Activity className="w-4 h-4 md:w-5 md:h-5 mr-1" />
          CARDIO ({cardioversionCount})
        </Button>
      </div>

      {/* Dialogs */}
      <StopConfirmDialog
        open={showStopDialog}
        onOutcome={handleStopConfirm}
        onCancel={() => setShowStopDialog(false)}
      />
      
      <ResetConfirmDialog
        open={showResetDialog}
        onConfirm={handleResetConfirm}
        onCancel={() => setShowResetDialog(false)}
      />
    </>
  );
};