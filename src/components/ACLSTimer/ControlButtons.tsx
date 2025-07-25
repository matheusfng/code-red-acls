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
      {/* Controles principais - Otimizados para uma mão */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        {/* Botão principal grande - Play/Pause */}
        <Button
          onClick={isRunning ? onPause : onStart}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck}
          className="h-16 text-base font-bold col-span-2 touch-manipulation"
        >
          {isRunning ? (
            <>
              <Pause className="w-6 h-6 mr-2" />
              PAUSAR
            </>
          ) : (
            <>
              <Play className="w-6 h-6 mr-2" />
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
          className={`h-16 flex flex-col items-center justify-center bg-emergency hover:bg-emergency/90 transition-all duration-200 touch-manipulation text-xs font-bold ${
            isEpinephrineUrgent ? 'animate-pulse-emergency' : ''
          }`}
        >
          <div className="text-lg mb-1">💉</div>
          <div>
            ADRENALINA {epinephrineCount > 0 && `(${epinephrineCount})`}
          </div>
        </Button>
      </div>

      {/* Segunda linha - Controles secundários */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <Button
          onClick={handleStopClick}
          variant="destructive"
          size="lg"
          className="h-14 text-xs font-bold touch-manipulation"
        >
          <Square className="w-4 h-4 mb-1" />
          PARAR
        </Button>
        
        <Button
          onClick={handleResetClick}
          variant="outline"
          size="lg"
          className="h-14 text-xs font-bold touch-manipulation"
        >
          RESET
        </Button>
        
        <Button
          onClick={onPulseCheck}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className="h-14 text-xs font-bold bg-purple-600/20 border-purple-600 text-purple-300 hover:bg-purple-600/30 touch-manipulation"
        >
          PULSO
        </Button>
        
        <Button
          onClick={onToggleMetronome}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          className="h-14 text-xs font-bold touch-manipulation"
        >
          <Heart className={`w-4 h-4 mb-1 ${
            metronomeActive ? 'animate-heartbeat' : ''
          }`} />
          BPM
        </Button>
      </div>

      {/* Terceira linha - Choques */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={onDefibrillation}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-14 bg-warning text-warning-foreground hover:bg-warning/90 font-bold touch-manipulation text-sm"
        >
          <Zap className="w-4 h-4 mr-1" />
          DESFIB ({defibrillationCount})
        </Button>
        
        <Button
          onClick={onCardioversion}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-14 bg-accent text-accent-foreground hover:bg-accent/90 font-bold touch-manipulation text-sm"
        >
          <Activity className="w-4 h-4 mr-1" />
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