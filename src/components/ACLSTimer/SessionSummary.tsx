import React from 'react';
import { Clock, HeartPulse, Repeat, Syringe, Timer, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SessionSummaryProps {
  arrestType: string;
  outcome: 'RCE' | 'OBITO' | 'EM_ANDAMENTO';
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
  outcome,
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
    <Card className="code-red-summary-card acls-glass">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight tracking-tight">Resumo clínico</CardTitle>
        {endTime && <div className={`code-red-outcome ${outcome === "RCE" ? "is-rce" : ""}`}><HeartPulse aria-hidden="true" className="w-5 h-5"/>{outcome === "RCE" ? "RCE — Retorno da circulação espontânea" : outcome === "OBITO" ? "Óbito registrado" : "Desfecho não registrado"}</div>}
      </CardHeader>
      <CardContent className="code-red-session-summary px-4 pb-4">
        {arrestType && (
          <div className="text-sm">
            <span className="text-muted-foreground"><HeartPulse aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Ritmo registrado</span>{' '}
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
          <span className="text-muted-foreground"><Timer aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Tempo cronometrado</span>{' '}
          <span className="text-foreground font-mono">{formatTime(totalSeconds)}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Repeat aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Ciclos completos</span>{' '}
          <span className="text-foreground">{completedCycles}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Syringe aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Adrenalina:</span>{' '}
          <span className="text-foreground">{epinephrineCount} {epinephrineCount === 1 ? 'registro' : 'registros'}</span>
        </div>
        
        <div className="text-sm">
          <span className="text-muted-foreground"><Zap aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Total de choques:</span>{' '}
          <span className="text-foreground">{totalShocks}</span>
        </div>
      </CardContent>
    </Card>
  );
};
