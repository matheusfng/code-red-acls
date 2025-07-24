import React from 'react';
import { Play, Pause, Square, Heart, Zap, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  onStop: () => void;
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
  return (
    <div className="space-y-4">
      {/* Timer Controls */}
      <div className="grid grid-cols-5 gap-2">
        <Button
          onClick={isRunning ? onPause : onStart}
          variant={isRunning ? "secondary" : "default"}
          size="lg"
          disabled={showPulseCheck}
          className="h-14"
        >
          {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
        </Button>
        
        <Button
          onClick={onStop}
          variant="destructive"
          size="lg"
          className="h-14"
        >
          <Square className="w-6 h-6" />
        </Button>
        
        <Button
          onClick={onReset}
          variant="outline"
          size="lg"
          className="h-14 text-xs font-bold"
        >
          RESET
        </Button>
        
        <Button
          onClick={onPulseCheck}
          variant="outline"
          size="lg"
          disabled={!isRunning || showPulseCheck}
          className="h-14 text-xs font-bold bg-purple-600/20 border-purple-600 text-purple-300 hover:bg-purple-600/30"
        >
          PULSO
        </Button>
        
        <Button
          onClick={onEpinephrine}
          variant="default"
          size="lg"
          disabled={!isRunning}
          className={`h-14 flex flex-col items-center justify-center bg-emergency hover:bg-emergency/90 transition-all duration-200 hover:scale-105 ${
            isEpinephrineUrgent ? 'animate-pulse-emergency' : ''
          }`}
        >
          <div className="text-lg">💉</div>
          <div className="text-xs font-bold">
            ADRENALINA {epinephrineCount > 0 && `(${epinephrineCount})`}
          </div>
        </Button>
      </div>

      {/* Metronome Control */}
      <div className="text-center">
        <Button
          onClick={onToggleMetronome}
          variant={metronomeActive ? "default" : "outline"}
          disabled={!isRunning}
          className="px-6 py-3 font-bold"
        >
          <Heart className={`w-4 h-4 mr-2 ${
            metronomeActive ? 'animate-heartbeat' : ''
          }`} />
          Metrônomo 110 BPM {metronomeActive ? 'ON' : 'OFF'}
        </Button>
      </div>

      {/* Shock Controls */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={onDefibrillation}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-14 bg-warning text-warning-foreground hover:bg-warning/90 font-bold"
        >
          <Zap className="w-5 h-5 mr-2" />
          DESFIBRILAR ({defibrillationCount})
        </Button>
        
        <Button
          onClick={onCardioversion}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="h-14 bg-accent text-accent-foreground hover:bg-accent/90 font-bold"
        >
          <Activity className="w-5 h-5 mr-2" />
          CARDIOVERSÃO ({cardioversionCount})
        </Button>
      </div>
    </div>
  );
};