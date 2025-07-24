import React from 'react';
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
            <span className="text-muted-foreground">🚨 Tipo:</span>{' '}
            <span className="text-foreground font-medium">{arrestType}</span>
          </div>
        )}
        
        {startTime && (
          <div className="text-sm">
            <span className="text-muted-foreground">🕐 Início:</span>{' '}
            <span className="text-foreground">{startTime.toLocaleString()}</span>
          </div>
        )}
        
        {endTime && (
          <div className="text-sm">
            <span className="text-muted-foreground">🕐 Término:</span>{' '}
            <span className="text-foreground">{endTime.toLocaleString()}</span>
          </div>
        )}
        
        <div className="text-sm">
          <span className="text-muted-foreground">⏱️ Duração Total:</span>{' '}
          <span className="text-foreground font-mono">{formatTime(totalSeconds)}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground">🔄 Ciclos Realizados:</span>{' '}
          <span className="text-foreground">{completedCycles}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground">💊 Adrenalina:</span>{' '}
          <span className="text-foreground">{epinephrineCount} doses</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground">⚡ Choques:</span>{' '}
          <span className="text-foreground">{totalShocks} total</span>
        </div>
      </CardContent>
    </Card>
  );
};