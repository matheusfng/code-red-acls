import React from 'react';
import { Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface TimerDisplayProps {
  totalSeconds: number;
  currentCycle: number;
  completedCycles: number;
  remainingCycleTime: number;
  epinephrineCountdown: number;
  formatTime: (seconds: number) => string;
  isCycleEndingWarning: boolean;
  isEpinephrineUrgent: boolean;
  metronomeActive: boolean;
  heartBeat: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  totalSeconds,
  currentCycle,
  completedCycles,
  remainingCycleTime,
  epinephrineCountdown,
  formatTime,
  isCycleEndingWarning,
  isEpinephrineUrgent,
  metronomeActive,
  heartBeat,
}) => {
  return (
    <Card className={`transition-all duration-300 ${
      isCycleEndingWarning 
        ? 'border-warning bg-warning/10 animate-pulse-emergency' 
        : 'border-border'
    }`}>
      <CardContent className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3">
            <div className="text-6xl md:text-8xl font-mono font-bold text-primary">
              {formatTime(totalSeconds)}
            </div>
              <div className={`transition-all duration-150 ${
                metronomeActive && heartBeat 
                  ? 'scale-125 text-emergency animate-heartbeat' 
                  : metronomeActive 
                    ? 'scale-100 text-emergency/70' 
                    : 'scale-100 text-muted-foreground/30'
              }`}>
                <Heart className="w-8 h-8 md:w-12 md:h-12" fill="currentColor" />
              </div>
            </div>
            <p className="text-base font-medium text-muted-foreground mt-3">Tempo Total</p>
          </div>
          
          <div className="text-center">
            <div className="text-4xl md:text-5xl font-mono text-info">
              Ciclo {currentCycle}
            </div>
            <p className="text-base font-medium text-muted-foreground mt-3">
              {completedCycles} completos
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="text-center">
            <div className={`text-3xl md:text-4xl font-mono transition-all duration-300 ${
              isCycleEndingWarning 
                ? 'text-warning font-bold scale-110' 
                : 'text-warning/70'
            }`}>
              {formatTime(remainingCycleTime)}
            </div>
            <p className="text-base font-medium text-muted-foreground">Restante do Ciclo</p>
          </div>
          
          <div className={`text-center transition-all duration-300 ${
            isEpinephrineUrgent 
              ? 'bg-emergency/20 rounded-lg p-3 border border-emergency/30' 
              : ''
          }`}>
            <div className={`text-3xl md:text-4xl font-mono transition-all duration-300 ${
              isEpinephrineUrgent 
                ? 'text-emergency font-bold scale-110 animate-pulse-emergency' 
                : 'text-accent'
            }`}>
              {formatTime(epinephrineCountdown)}
            </div>
            <p className="text-base font-medium text-muted-foreground">Próxima Adrenalina</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};