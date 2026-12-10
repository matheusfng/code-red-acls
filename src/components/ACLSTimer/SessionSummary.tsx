import React from 'react';
import { Clock, HeartPulse, Repeat, Syringe, Timer, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SessionSummaryProps {
  arrestType: string;
  startTime: Date | null;
  endTime: Date | null;
  totalSeconds: number;
  completedCycles: number;
  epinephrineCount: number;
  totalShocks: number;
  formatTime: (seconds: number) => string;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({
  arrestType,
  startTime,
  endTime,
  totalSeconds,
  completedCycles,
  epinephrineCount,
  totalShocks,
  formatTime,
}) => {
  if (!startTime && !endTime && totalSeconds === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-purple-400">Histórico da PCR</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {arrestType && (
          <div className="text-sm">
            <span className="text-muted-foreground"><HeartPulse aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Tipo:</span>{' '}
            <span className="text-foreground font-medium">{arrestType}</span>
          </div>
        )}
        
        {startTime && (
          <div className="text-sm">
            <span className="text-muted-foreground"><Clock aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Início:</span>{' '}
            <span className="text-foreground">{startTime.toLocaleString('pt-BR')}</span>
          </div>
        )}
        
        {endTime && (
          <div className="text-sm">
            <span className="text-muted-foreground"><Clock aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Término:</span>{' '}
            <span className="text-foreground">{endTime.toLocaleString('pt-BR')}</span>
          </div>
        )}
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Timer aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Duração Total:</span>{' '}
          <span className="text-foreground font-mono">{formatTime(totalSeconds)}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Repeat aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Ciclos Realizados:</span>{' '}
          <span className="text-foreground">{completedCycles}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Syringe aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Adrenalina:</span>{' '}
          <span className="text-foreground">{epinephrineCount} doses</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Zap aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Choques:</span>{' '}
          <span className="text-foreground">{totalShocks} total</span>
        </div>
      </CardContent>
    </Card>
  );
};
