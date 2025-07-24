import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ArrestTypeSelectorProps {
  onSelectArrestType: (type: string) => void;
}

const ARREST_TYPES = [
  'FV/TV sem pulso',
  'Assistolia', 
  'AESP',
  'Bradicardia severa'
];

export const ArrestTypeSelector: React.FC<ArrestTypeSelectorProps> = ({
  onSelectArrestType,
}) => {
  return (
    <Card className="border-warning/30 bg-warning/5">
      <CardHeader>
        <CardTitle className="text-warning">Tipo de Parada Cardiorrespiratória</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ARREST_TYPES.map(type => (
            <Button
              key={type}
              onClick={() => onSelectArrestType(type)}
              variant="outline"
              size="lg"
              className="p-4 h-auto bg-info/20 border-info/30 text-info hover:bg-info/30 font-bold text-center"
            >
              {type}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};