import React, { useState } from 'react';
import { Play, Pause, Square, Heart, Zap, Activity } from 'lucide-react';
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
  onStart: () => void;
  onPause: () => void;
  onStop: (outcome?: PCROutcome) => void;
  onReset: () => void;
  onPulseCheck: () => void;
  onEpinephrine: () => void;
  onDefibrillation: () => void;
  onCardioversion: () => void;
  onToggleMetronome: () => void;
}

export const ControlButtons: React.FC<ControlButtonsProps> = ({
  isRunning,
  showPulseCheck,
  metronomeActive,
  epinephrineCount,
  defibrillationCount,
  cardioversionCount,
  isEpinephrineUrgent,
  onStart,
  onPause,
  onStop,
  onReset,
  onPulseCheck,
  onEpinephrine,
  onDefibrillation,
  onCardioversion,
  onToggleMetronome,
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
          className="h-14 md:h-16 text-sm md:text-base font-bold col-span-2 touch-manipulation shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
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
          className={`h-14 md:h-16 flex flex-col items-center justify-center bg-emergency hover:bg-emergency/90 transition-all duration-200 touch-manipulation shadow-sm hover:shadow-md text-[10px] md:text-xs font-bold active:scale-[0.98] ${
            isEpinephrineUrgent ? 'animate-pulse-emergency shadow-[0_0_20px_rgba(239,68,68,0.6)]' : ''
          }`}
        >
          <div className="text-base md:text-lg mb-0.5 md:mb-1">💉</div>
          <div className="leading-tight">
            ADRENA {epinephrineCount > 0 && `(${epinephrineCount})`}
          </div>
        </Button>
      </div>

      {/* Segunda linha - Controles secundários */}
      <div className="grid grid-cols-4 gap-2 mb-2 md:mb-3">
        <Button
          onClick={handleStopClick}
          variant="destructive"
          size="lg"
          className="h-12 md:h-14 px-1 gap-1 text-[11px] md:text-xs font-bold touch-manipulation shadow-sm active:scale-[0.98]"
        >
          <Square className="w-3 h-3 md:w-4 md:h-4 mb-0.5 md:mb-1" />
          PARAR
        </Button>
        
        <Button
          onClick={handleResetClick}
          variant="outline"
          size="lg"
          className="h-12 md:h-14 px-1 gap-1 text-[11px] md:text-xs font-bold touch-manipulation shadow-sm active:scale-[0.98]"
        >
          RESET
        </Button>
        
        <Button
          onClick={onPulseCheck}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className="h-12 md:h-14 px-1 gap-1 text-[11px] md:text-xs font-bold bg-purple-600/20 border-purple-600 text-purple-300 hover:bg-purple-600/30 touch-manipulation shadow-sm active:scale-[0.98]"
        >
          PULSO
        </Button>
        
        <Button
          onClick={onToggleMetronome}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          className="h-12 md:h-14 px-1 gap-1 text-[11px] md:text-xs font-bold touch-manipulation shadow-sm active:scale-[0.98]"
        >
          <Heart className={`w-3 h-3 md:w-4 md:h-4 mb-0.5 md:mb-1 ${
            metronomeActive ? 'animate-heartbeat' : ''
          }`} />
          BPM
        </Button>
      </div>

      {/* Terceira linha - Choques */}
      <div className="grid grid-cols-2 gap-2 md:gap-3">
        <Button
          onClick={onDefibrillation}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-12 md:h-14 bg-warning text-warning-foreground hover:bg-warning/90 hover:text-warning-foreground font-bold touch-manipulation text-xs md:text-sm shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          <Zap className="w-4 h-4 md:w-5 md:h-5 mr-1" />
          DESFIB ({defibrillationCount})
        </Button>
        
        <Button
          onClick={onCardioversion}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-12 md:h-14 bg-accent text-accent-foreground hover:bg-accent/90 hover:text-accent-foreground font-bold touch-manipulation text-xs md:text-sm shadow-sm hover:shadow-md active:scale-[0.98]"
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