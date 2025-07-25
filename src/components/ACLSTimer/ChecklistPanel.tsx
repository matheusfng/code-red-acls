import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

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
  // Verificar quais categorias têm itens marcados para mantê-las expandidas
  const getCheckedItemsForCategory = (categoryName: string) => {
    return CHECKLIST_ITEMS.find(cat => cat.category === categoryName)?.items.filter(item => 
      checkedItems[`${categoryName}-${item.name}`]
    ).length || 0;
  };

  const defaultOpenCategories = CHECKLIST_ITEMS
    .filter(category => getCheckedItemsForCategory(category.category) > 0)
    .map(category => category.category);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-emergency text-lg">Checklist - 5 Hs e 5 Ts da PCR</CardTitle>
        <p className="text-sm text-muted-foreground">
          → Avaliar e tratar durante RCP se PCR persistente sem causa óbvia
        </p>
      </CardHeader>
      <CardContent>
        <Accordion 
          type="multiple" 
          defaultValue={defaultOpenCategories}
          className="w-full"
        >
          {CHECKLIST_ITEMS.map((category, catIndex) => {
            const checkedCount = getCheckedItemsForCategory(category.category);
            const totalCount = category.items.length;
            
            return (
              <AccordionItem key={catIndex} value={category.category} className="border-border/50">
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center justify-between w-full mr-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">🔹</span>
                      <span className="font-bold text-warning text-base">
                        {category.category}
                      </span>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full transition-all ${
                      checkedCount > 0 
                        ? 'bg-success/20 text-success border border-success/30' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {checkedCount}/{totalCount}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="space-y-3 pl-4">
                    {category.items.map((item, itemIndex) => {
                      const itemKey = `${category.category}-${item.name}`;
                      const isChecked = checkedItems[itemKey];
                      
                      return (
                        <div key={itemIndex} className="flex items-start group">
                          <div
                            onClick={() => onToggleCheck(itemKey)}
                            className={`w-6 h-6 border-2 rounded mr-3 mt-0.5 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-md ${
                              isChecked 
                                ? 'bg-success border-success animate-bounce-subtle' 
                                : 'border-muted-foreground/50 hover:border-success group-hover:border-success/70'
                            }`}
                          >
                            {isChecked && (
                              <CheckCircle2 className="w-4 h-4 text-success-foreground animate-fade-in" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className={`font-semibold text-sm transition-colors ${
                              isChecked ? 'text-success' : 'text-foreground'
                            }`}>
                              {item.name}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              → {item.desc}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
    </Card>
  );
};