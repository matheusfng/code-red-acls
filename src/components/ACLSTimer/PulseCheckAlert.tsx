import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface PulseCheckAlertProps {
  pulseCheckSeconds: number;
}

export const PulseCheckAlert: React.FC<PulseCheckAlertProps> = ({
  pulseCheckSeconds,
}) => {
  return (
    <Card className="border-emergency bg-emergency/20 animate-pulse-emergency">
      <CardContent className="p-6 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-emergency-foreground mb-2">
          ⏸️ PARAR MASSAGEM
        </h2>
        <p className="text-lg md:text-xl text-emergency-foreground mb-4">
          CHECAR PULSO E TROCAR PESSOA
        </p>
        <div className="text-4xl md:text-5xl font-mono font-bold text-emergency-foreground">
          {pulseCheckSeconds}
        </div>
        <p className="text-sm text-emergency-foreground/80">
          segundos restantes
        </p>
      </CardContent>
    </Card>
  );
};