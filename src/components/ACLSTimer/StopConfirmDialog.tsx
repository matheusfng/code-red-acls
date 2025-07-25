import React from 'react';
import { Heart, X, CheckCircle2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

interface StopConfirmDialogProps {
  open: boolean;
  onOutcome: (outcome: PCROutcome) => void;
  onCancel: () => void;
}

export const StopConfirmDialog: React.FC<StopConfirmDialogProps> = ({
  open,
  onOutcome,
  onCancel,
}) => {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-md">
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
            onClick={() => onOutcome('RCE')}
            className="w-full p-4 bg-success/20 border border-success rounded-lg hover:bg-success/30 transition-all duration-200 hover:scale-[1.02] group"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 bg-success rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-6 h-6 text-success-foreground" />
              </div>
              <div className="text-left">
                <div className="font-bold text-success text-lg">
                  Retorno da Circulação Espontânea
                </div>
                <div className="text-sm text-success/80">
                  (RCE) - Paciente recuperou pulso
                </div>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => onOutcome('OBITO')}
            className="w-full p-4 bg-destructive/20 border border-destructive rounded-lg hover:bg-destructive/30 transition-all duration-200 hover:scale-[1.02] group"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 bg-destructive rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <X className="w-6 h-6 text-destructive-foreground" />
              </div>
              <div className="text-left">
                <div className="font-bold text-destructive text-lg">
                  Óbito
                </div>
                <div className="text-sm text-destructive/80">
                  Parada sem resposta às manobras
                </div>
              </div>
            </div>
          </button>
        </div>
        
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>
            Cancelar
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};