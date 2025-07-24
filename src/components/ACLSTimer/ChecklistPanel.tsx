import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChecklistItem {
  name: string;
  desc: string;
}

interface ChecklistCategory {
  category: string;
  items: ChecklistItem[];
}

interface ChecklistPanelProps {
  checkedItems: Record<string, boolean>;
  onToggleCheck: (item: string) => void;
}

const CHECKLIST_ITEMS: ChecklistCategory[] = [
  { 
    category: '5 Hs', 
    items: [
      { name: 'Hipóxia', desc: 'Ventilação eficaz / O₂ suplementar' },
      { name: 'Hipovolemia', desc: 'Volume IV rápido / considerar sangramento' },
      { name: 'Hidrogênio (acidose)', desc: 'Gasometria / bicarbonato se acidose grave' },
      { name: 'Hipo/hipercalemia', desc: 'ECG / reposição ou antagonismo' },
      { name: 'Hipotermia', desc: 'Reaquecimento ativo' }
    ]
  },
  { 
    category: '5 Ts', 
    items: [
      { name: 'Tensão no tórax', desc: 'Toracocentese imediata' },
      { name: 'Tamponamento cardíaco', desc: 'USG / pericardiocentese' },
      { name: 'Trombose pulmonar', desc: 'Trombolítico se alta suspeita' },
      { name: 'Trombose coronariana', desc: 'Avaliar contexto isquêmico' },
      { name: 'Toxinas', desc: 'Anamnese / antídotos específicos' }
    ]
  }
];

export const ChecklistPanel: React.FC<ChecklistPanelProps> = ({
  checkedItems,
  onToggleCheck,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-emergency">Checklist - 5 Hs e 5 Ts da PCR</CardTitle>
        <p className="text-xs text-muted-foreground">
          → Avaliar e tratar durante RCP se PCR persistente sem causa óbvia
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          {CHECKLIST_ITEMS.map((category, catIndex) => (
            <div key={catIndex} className="mb-6">
              <h4 className="font-bold text-warning mb-3 flex items-center gap-2">
                🔹 {category.category}
              </h4>
              {category.items.map((item, itemIndex) => {
                const itemKey = `${category.category}-${item.name}`;
                const isChecked = checkedItems[itemKey];
                
                return (
                  <div key={itemIndex} className="flex items-start mb-3 group">
                    <div
                      onClick={() => onToggleCheck(itemKey)}
                      className={`w-5 h-5 border-2 rounded mr-3 mt-1 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 ${
                        isChecked 
                          ? 'bg-success border-success' 
                          : 'border-muted-foreground/50 hover:border-success group-hover:border-success/70'
                      }`}
                    >
                      {isChecked && (
                        <CheckCircle2 className="w-4 h-4 text-success-foreground" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-foreground">
                        {item.name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        → {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};