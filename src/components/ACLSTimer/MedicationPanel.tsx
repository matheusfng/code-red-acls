import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MedicationPanelProps {
  isRunning: boolean;
  medicationCounts: Record<string, number>;
  onAddMedication: (medication: string) => void;
}

const QUICK_MEDICATIONS = [
  'Atropina',
  'Amiodarona', 
  'Lidocaína',
  'Adenosina',
  'Bicarbonato',
  'Cálcio'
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_MEDICATIONS.map(medication => (
            <Button
              key={medication}
              onClick={() => onAddMedication(medication)}
              variant="outline"
              disabled={!isRunning}
              className="p-3 h-auto bg-info/20 border-info/30 text-info hover:bg-info/30 font-medium transition-all duration-200 hover:scale-105"
            >
              <div className="text-center">
                <div className="font-bold text-sm">{medication}</div>
                {medicationCounts[medication] && (
                  <div className="text-xs opacity-70">
                    ({medicationCounts[medication]})
                  </div>
                )}
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};