import React from 'react';
import { Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="rounded-xl border-slate-700 bg-[#191e26] text-[#f5f7fb]">
      <CardHeader className="space-y-1 p-4">
        <CardTitle className="text-xl font-semibold leading-tight">Checklist - 5 Hs e 5 Ts da PCR</CardTitle>
        <p className="text-sm leading-5 text-slate-300">
          → Avaliar e tratar durante RCP se PCR persistente sem causa óbvia
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <Accordion 
          type="multiple" 
          defaultValue={defaultOpenCategories}
          className="w-full space-y-3 motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none"
        >
          {CHECKLIST_ITEMS.map((category, catIndex) => {
            const checkedCount = getCheckedItemsForCategory(category.category);
            const totalCount = category.items.length;
            
            return (
              <AccordionItem key={catIndex} value={category.category} className="border-0">
                <AccordionTrigger className="rounded-sm py-2 text-slate-300 hover:no-underline focus-visible:ring-2 focus-visible:ring-cyan-300">
                  <div className="flex items-center justify-between w-full mr-3">
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      {category.category}
                    </span>
                    <div className={`rounded px-2 py-1 text-xs font-medium tabular-nums transition-colors duration-300 ${
                      checkedCount > 0 
                        ? 'bg-cyan-950 text-cyan-200' 
                        : 'bg-slate-700 text-slate-200'
                    }`}>
                      {checkedCount}/{totalCount}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-0">
                  <div className="space-y-1">
                    {category.items.map((item, itemIndex) => {
                      const itemKey = `${category.category}-${item.name}`;
                      const isChecked = checkedItems[itemKey];
                      
                      return (
                        <label key={itemIndex} className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-slate-700 bg-[#12171e] px-4 py-2">
                          <span className="min-w-0">
                            <span className="block text-base leading-6">{item.name}</span>
                            <span className="block text-xs leading-4 text-slate-300">→ {item.desc}</span>
                          </span>
                          <span className="relative shrink-0">
                            <input
                              type="checkbox"
                              checked={Boolean(isChecked)}
                              onChange={() => onToggleCheck(itemKey)}
                              className="peer sr-only"
                            />
                            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded border border-slate-500 bg-slate-800 text-cyan-100 peer-checked:border-cyan-400 peer-checked:bg-cyan-900 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-300 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-slate-900">
                              {isChecked && <Check className="h-4 w-4" />}
                            </span>
                          </span>
                        </label>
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