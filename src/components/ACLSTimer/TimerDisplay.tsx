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
    <Card className={`transition-all duration-300 shadow-md ${
      isCycleEndingWarning 
        ? 'border-warning bg-gradient-to-br from-warning/20 to-warning/10 animate-pulse-emergency' 
        : 'border-border bg-card'
    }`}>
      <CardContent className="p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
          <div className="text-center p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-center justify-center gap-2 md:gap-3">
            <div className="text-5xl md:text-7xl lg:text-8xl font-mono tabular-nums font-semibold text-primary tracking-tight">
              {formatTime(totalSeconds)}
            </div>
              <div className={`transition-all duration-150 ${
                metronomeActive && heartBeat 
                  ? 'scale-125 text-emergency animate-heartbeat drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' 
                  : metronomeActive 
                    ? 'scale-100 text-emergency/70' 
                    : 'scale-100 text-muted-foreground/30'
              }`}>
                <Heart className="w-7 h-7 md:w-10 md:h-10 lg:w-12 lg:h-12" fill="currentColor" />
              </div>
            </div>
            <p className="text-xs md:text-sm font-semibold text-muted-foreground mt-2 uppercase tracking-wide">Tempo Total</p>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-info/5 border border-info/20">
            <div className="text-3xl md:text-4xl lg:text-5xl font-mono tabular-nums font-semibold text-info">
              Ciclo {currentCycle}
            </div>
            <p className="text-xs md:text-sm font-semibold text-muted-foreground mt-2 uppercase tracking-wide">
              {completedCycles} completos
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className={`text-center p-4 rounded-xl transition-all duration-300 ${
            isCycleEndingWarning 
              ? 'bg-warning/20 border-2 border-warning shadow-[0_0_20px_rgba(251,191,36,0.3)]' 
              : 'bg-warning/5 border border-warning/20'
          }`}>
            <div className={`text-2xl md:text-3xl lg:text-4xl font-mono tabular-nums font-semibold transition-all duration-300 ${
              isCycleEndingWarning 
                ? 'text-warning scale-110' 
                : 'text-warning/80'
            }`}>
              {formatTime(remainingCycleTime)}
            </div>
            <p className="text-xs md:text-sm font-semibold text-muted-foreground mt-1 uppercase tracking-wide">Restante do Ciclo</p>
          </div>
          
          <div className={`text-center p-4 rounded-xl transition-all duration-300 ${
            isEpinephrineUrgent 
              ? 'bg-emergency/20 border-2 border-emergency shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
              : 'bg-accent/5 border border-accent/20'
          }`}>
            <div className={`text-2xl md:text-3xl lg:text-4xl font-mono tabular-nums font-semibold transition-all duration-300 ${
              isEpinephrineUrgent 
                ? 'text-emergency scale-110 animate-pulse-emergency' 
                : 'text-accent/80'
            }`}>
              {formatTime(epinephrineCountdown)}
            </div>
            <p className="text-xs md:text-sm font-semibold text-muted-foreground mt-1 uppercase tracking-wide">Próxima Adrenalina</p>
            <p className="text-xs text-muted-foreground mt-0.5">repetir a cada 3 a 5 min</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
