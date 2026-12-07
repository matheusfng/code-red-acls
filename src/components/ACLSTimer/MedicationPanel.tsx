import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MEDICATIONS } from '@/utils/constants';

interface MedicationPanelProps {
  isRunning: boolean;
  medicationCounts: Record<string, number>;
  onAddMedication: (medication: string) => void;
}

type MedKey = keyof typeof MEDICATIONS;
interface QuickMed { label: string; key: MedKey; }

const ARREST_MEDICATIONS: QuickMed[] = [
  { label: 'Amiodarona', key: 'AMIODARONE' },
  { label: 'Lidocaína', key: 'LIDOCAINE' },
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
  onAddMedication,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-info">Medicações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        {[
          { title: 'Parada cardíaca', list: ARREST_MEDICATIONS },
          { title: 'Fora da parada (bradicardia/taquicardia com pulso)', list: OUTSIDE_ARREST_MEDICATIONS },
        ].map(group => (
          <div key={group.title} className="mb-4 last:mb-0">
            <div className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">{group.title}</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {group.list.map(({ label, key }) => (
                <Button
                  key={label}
                  onClick={() => onAddMedication(label)}
                  variant="outline"
                  disabled={!isRunning}
                  className="p-3 h-auto bg-info/20 border-info/30 text-info hover:bg-info/30 font-medium transition-all duration-200 hover:scale-105"
                >
                  <div className="text-center">
                    <div className="font-bold text-sm">{label}</div>
                    <div className="text-[11px] opacity-80 whitespace-normal">{MEDICATIONS[key].dose}</div>
                    {medicationCounts[label] && (
                      <div className="text-xs opacity-70">({medicationCounts[label]})</div>
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>
        ))}
        <p className="text-[11px] opacity-70 mt-3">
          Referência: AHA 2025 (Parte 9, ALS adulto). Confira doses e energia do desfibrilador antes de usar. Não é dispositivo médico.
        </p>
      </CardContent>
    </Card>
  );
};
