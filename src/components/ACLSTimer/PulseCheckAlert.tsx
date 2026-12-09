import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface PulseCheckAlertProps {
  pulseCheckSeconds: number;
}

export const PulseCheckAlert: React.FC<PulseCheckAlertProps> = ({
  pulseCheckSeconds,
}) => {
  return (
    <Card className="rounded-lg border border-[#FF5B6E] bg-[#191C22] text-[#F5F7FB] shadow-none motion-safe:animate-fade-in">
      <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
        <h2 className="text-2xl font-bold leading-tight text-[#FF5B6E] md:text-3xl">
          ⏸️ PARAR MASSAGEM
        </h2>
        <p className="text-base font-semibold leading-snug md:text-lg">
          CHECAR PULSO E TROCAR PESSOA
        </p>
        <div className="mt-2 font-mono text-5xl font-bold leading-none tabular-nums text-[#FF5B6E]">
          {pulseCheckSeconds}
        </div>
        <p className="text-sm text-[#C3C7D0]">
          segundos restantes
        </p>
      </CardContent>
    </Card>
  );
};