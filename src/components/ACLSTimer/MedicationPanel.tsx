import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MEDICATIONS } from '@/utils/constants';

interface MedicationPanelProps {
  isRunning: boolean;
  medicationCounts: Record<string, number>;
  lastDoseTimes: Record<string, number>;
  totalSeconds: number;
  formatTime: (seconds: number) => string;
  onAddMedication: (medication: string) => void;
}

type MedKey = keyof typeof MEDICATIONS;
interface QuickMed { label: string; key: MedKey; }

const ARREST_MEDICATIONS: QuickMed[] = [
  { label: 'Amiodarona', key: 'AMIODARONE' },
  { label: 'Lidocaína', key: 'LIDOCAINE' },
 ];

const SPECIAL_CIRCUMSTANCES_MEDICATIONS: QuickMed[] = [
  { label: 'Bicarbonato', key: 'BICARBONATE' },
  { label: 'Cálcio', key: 'CALCIUM' },
];

// Fora da parada: bradicardia e taquicardia com pulso
const OUTSIDE_ARREST_MEDICATIONS: QuickMed[] = [
  { label: 'Atropina', key: 'ATROPINE' },
  { label: 'Adenosina', key: 'ADENOSINE' },
];

export const MedicationPanel: React.FC<MedicationPanelProps> = ({
  isRunning,
  medicationCounts,
  lastDoseTimes,
  totalSeconds,
  formatTime,
  onAddMedication,
}) => {
  return (
    <Card className="code-red-medication-card rounded-lg border-slate-700 bg-[#101419] text-slate-100 shadow-none">
      <CardHeader className="p-4 pb-3">
        <CardTitle className="text-lg font-semibold tracking-tight">Medicações Rápidas</CardTitle>
        <p className="text-xs text-slate-400">Toque para registrar uma administração já realizada, não para indicar tratamento.</p>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {[
          { title: 'FV/TV sem pulso refratária — alternativas', list: ARREST_MEDICATIONS },
          { title: 'Circunstâncias especiais — não usar de rotina na PCR', list: SPECIAL_CIRCUMSTANCES_MEDICATIONS },
          { title: 'Fora da parada (bradicardia/taquicardia com pulso)', list: OUTSIDE_ARREST_MEDICATIONS },
        ].map(group => (
          <div key={group.title} className="mb-4 last:mb-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">{group.title}</div>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-2">
              {group.list.map(({ label, key }) => (
                <Button
                  key={label}
                  data-medication={key}
                  onClick={() => onAddMedication(label)}
                  variant="outline"
                  disabled={!isRunning}
                  className="h-auto min-h-14 min-w-0 justify-start gap-2 rounded-md border-slate-700 bg-[#181d24] px-2.5 py-3 text-left text-slate-100 hover:bg-slate-800 hover:text-white motion-safe:transition-transform motion-safe:active:scale-95 motion-reduce:transition-none"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0 text-cyan-300">
                    <rect x="5" y="5" width="14" height="15" rx="3" />
                    <path d="M8 3h8M12 9v7m-3.5-3.5h7" />
                  </svg>
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <div data-testid="medication-name" className="font-semibold text-sm whitespace-normal">{label}</div>
                    <div className="mt-0.5 text-xs leading-snug text-slate-300 whitespace-normal">{MEDICATIONS[key].dose}</div>
                    {lastDoseTimes[label] !== undefined && (() => {
                      const since = Math.max(0, totalSeconds - lastDoseTimes[label]);
                      const interval = MEDICATIONS[key].interval;
                      const wait = interval !== null && interval !== undefined ? interval - since : 0;
                      return (
                        <div className="mt-1 text-[11px] leading-snug text-slate-400 whitespace-normal">
                          Última há {formatTime(since)}
                          {wait > 0 && <span className="text-[#f2b23e]"> · referência de intervalo: {formatTime(wait)}</span>}
                        </div>
                      );
                    })()}
                    {medicationCounts[label] && (
                      <div className="mt-1 inline-block rounded-sm bg-slate-700 px-1 font-mono text-xs tabular-nums text-slate-200">({medicationCounts[label]})</div>
                    )}
                  </div>
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3 w-3 shrink-0 text-slate-400">
                    <path d="m6 4 4 4-4 4" />
                  </svg>
                </Button>
              ))}
            </div>
          </div>
        ))}
        <footer aria-label="Sobre o Code Red" className="mt-2 border-t border-slate-700 text-xs leading-snug text-slate-400">
          <details className="group">
            <summary className="grid min-h-11 cursor-pointer list-none grid-cols-[1fr_auto] content-center items-center gap-x-2 gap-y-0.5 rounded-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 text-slate-200">Apoio educativo. Não é dispositivo médico.</span>
              <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary">
                Detalhes
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3 w-3 group-open:rotate-180">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </span>
              <span className="col-span-2">Dr. Matheus Fachini Nascimento · CRM-SP 195960</span>
            </summary>
            <div className="space-y-1 pb-1 pt-1">
              <p>Não substitui julgamento clínico nem protocolo local. Antes de usar, confira doses e energia do desfibrilador.</p>
              <p>AHA 2025, Parte 9 (ALS adulto). RCUK 2025, circunstâncias especiais (cálcio e bicarbonato).</p>
            </div>
          </details>
        </footer>
      </CardContent>
    </Card>
  );
};
