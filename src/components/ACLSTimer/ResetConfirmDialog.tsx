import React, { useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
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

interface ResetConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

interface TimerConfirmDialogProps {
  open: boolean;
  onCancel: () => void;
  className?: string;
  children: (controls: {
    disabled: boolean;
    finish: (action: () => void) => void;
  }) => React.ReactNode;
}

export function TimerConfirmDialog({ open, onCancel, className, children }: TimerConfirmDialogProps) {
  const openerRef = useRef<HTMLElement | null>(null);
  const clickedButtonRef = useRef<HTMLButtonElement | null>(null);
  const finishedRef = useRef(!open);
  const [finished, setFinished] = useState(false);

  useLayoutEffect(() => {
    finishedRef.current = !open;
    if (open) {
      const focused = document.activeElement;
      openerRef.current = clickedButtonRef.current ?? (focused instanceof HTMLElement ? focused : null);
      clickedButtonRef.current = null;
      setFinished(false);
      return;
    }

    // The control buttons are outside the Radix root, and a click may leave focus elsewhere.
    let clearClick: number | undefined;
    const rememberButton = (event: MouseEvent) => {
      clickedButtonRef.current = event.target instanceof Element ? event.target.closest('button') : null;
      window.clearTimeout(clearClick);
      clearClick = window.setTimeout(() => { clickedButtonRef.current = null; }, 0);
    };

    document.addEventListener('click', rememberButton, true);
    return () => {
      document.removeEventListener('click', rememberButton, true);
      window.clearTimeout(clearClick);
    };
  }, [open]);

  const finish = (action: () => void) => {
    if (!open || finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    action();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) finish(onCancel);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        className={className}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (!open) openerRef.current?.focus({ preventScroll: true });
        }}
      >
        {children({ disabled: !open || finished, finish })}
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const ResetConfirmDialog: React.FC<ResetConfirmDialogProps> = ({
  open,
  onConfirm,
  onCancel,
}) => {
  return (
    <TimerConfirmDialog open={open} onCancel={onCancel}>
      {({ disabled, finish }) => (
        <>
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-5 h-5" />
              Confirmar Reset
            </AlertDialogTitle>
            <AlertDialogDescription className="pl-7 sm:pl-0">
              Tem certeza que deseja resetar o timer? Todos os dados da sessão atual serão perdidos, incluindo:
              <br />
              <br />
              • Cronômetros e ciclos
              <br />
              • Medicações administradas
              <br />
              • Choques aplicados
              <br />
              • Checklist marcado
              <br />
              <br />
              <strong>Esta ação não pode ser desfeita.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disabled}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={disabled}
              onClick={() => finish(onConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Confirmar Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </>
      )}
    </TimerConfirmDialog>
  );
};
