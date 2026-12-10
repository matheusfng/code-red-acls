import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import {
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { TimerConfirmDialog } from './ResetConfirmDialog';

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

interface StopConfirmDialogProps {
  open: boolean;
  confirmFocusRef: React.RefObject<HTMLButtonElement>;
  onOutcome: (outcome: PCROutcome) => void;
  onCancel: () => void;
}

const outcomeButtonClass = 'group flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-all duration-200 motion-safe:hover:scale-[1.02] disabled:pointer-events-none disabled:opacity-50';
const outcomeIconClass = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform motion-safe:group-hover:scale-110';

export const StopConfirmDialog: React.FC<StopConfirmDialogProps> = ({
  open,
  confirmFocusRef,
  onOutcome,
  onCancel,
}) => {
  return (
    <TimerConfirmDialog open={open} confirmFocusRef={confirmFocusRef} onCancel={onCancel} className="max-w-md">
      {({ disabled, confirm }) => (
        <>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-emergency">
              Finalizar Parada Cardiorrespiratória
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Selecione o desfecho da PCR para finalizar o atendimento:
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3">
            <button
              type="button"
              disabled={disabled}
              onClick={() => confirm(() => onOutcome('RCE'))}
              className={`${outcomeButtonClass} border-success bg-success/20 hover:bg-success/30`}
            >
              <span className={`${outcomeIconClass} bg-success`}>
                <CheckCircle2 className="w-6 h-6 text-success-foreground" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-success text-lg">
                  Retorno da Circulação Espontânea
                </span>
                <span className="block text-sm text-dark-on-tertiary-container">
                  (RCE) - Paciente recuperou pulso
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => confirm(() => onOutcome('OBITO'))}
              className={`${outcomeButtonClass} border-destructive bg-destructive/20 hover:bg-destructive/25`}
            >
              <span className={`${outcomeIconClass} bg-destructive`}>
                <X className="w-6 h-6 text-destructive-foreground" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-destructive text-lg">
                  Óbito
                </span>
                <span className="block text-sm text-dark-on-error-container">
                  Parada sem resposta às manobras
                </span>
              </span>
            </button>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={disabled}>
              Cancelar
            </AlertDialogCancel>
          </AlertDialogFooter>
        </>
      )}
    </TimerConfirmDialog>
  );
};
