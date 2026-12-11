import React, { useLayoutEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface PulseCheckAlertProps {
  open: boolean;
  pulseCheckSeconds: number;
}

const pulseCheckTitle = '⏸️ PARAR MASSAGEM';
const pulseCheckInstruction = 'CHECAR PULSO E TROCAR PESSOA';

export const PulseCheckAlert: React.FC<PulseCheckAlertProps> = ({
  open,
  pulseCheckSeconds,
}) => {
  const alertRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open) alertRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  return (
    <>
      <div className="sr-only" role="status">
        {open ? `${pulseCheckTitle} ${pulseCheckInstruction}` : null}
      </div>
      {open && (
        <div ref={alertRef} className="code-red-pulse-active">
          <Card className="rounded-lg border border-[#FF5B6E] bg-[#191C22] text-[#F5F7FB] shadow-none motion-safe:animate-fade-in">
            <CardContent className="code-red-pulse-content flex flex-col items-center gap-2 p-4 text-center">
              <h2 className="text-2xl font-bold leading-tight text-[#FF5B6E] md:text-3xl">
                {pulseCheckTitle}
              </h2>
              <p className="text-base font-semibold leading-snug md:text-lg">
                {pulseCheckInstruction}
              </p>
              <div className="code-red-pulse-seconds mt-2 font-mono text-5xl font-bold leading-none tabular-nums text-[#FF5B6E]">
                {pulseCheckSeconds}
              </div>
              <p className="text-sm text-[#C3C7D0]">
                segundos restantes
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};
