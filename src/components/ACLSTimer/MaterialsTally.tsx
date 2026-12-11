import { useState } from 'react';
import { Droplet, Minus, Package, Pill, Plus, Syringe, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { materialsCatalog, formatMaterialQuantity } from '@/utils/materialCatalog';

const categories = [
  { label: 'Drogas', Icon: Pill, items: materialsCatalog.drugs },
  { label: 'Soros', Icon: Droplet, items: materialsCatalog.fluids },
  { label: 'Via aérea', Icon: Wind, items: materialsCatalog.airway },
  { label: 'Acessos', Icon: Syringe, items: materialsCatalog.access },
  { label: 'Outros', Icon: Package, items: materialsCatalog.other },
];

interface MaterialsTallyProps {
  editable: boolean;
  counts: Record<string, number>;
  onAdjust: (item: string, change: 1 | -1) => void;
}

export function MaterialsTally({ editable, counts, onAdjust }: MaterialsTallyProps) {
  const [category, setCategory] = useState(categories[0]);
  const selected = categories.flatMap(({ items }) => items.filter(item => counts[item.id] > 0));
  const total = selected.reduce((sum, item) => sum + counts[item.id], 0);

  return (
    <section className="code-red-materials" aria-label="Contagem do kit">
      <p className="text-sm text-muted-foreground">
        {editable ? 'Conte os materiais usados no atendimento. Se contar um kit, não conte de novo as ampolas do kit.' : 'Encerre o atendimento para registrar os materiais usados.'}
      </p>
      <div className="code-red-categories" role="group" aria-label="Categorias de materiais">
        {categories.map(option => (
          <button
            key={option.label}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
          >
            <option.Icon size={20} aria-hidden="true" />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
      <ul className="code-red-items" aria-label={category.label}>
        {category.items.map(item => {
          const count = counts[item.id] ?? 0;
          const label = item.unit === 'ampola' || item.unit === 'kit' ? `${item.name} (${item.unit})` : item.name;
          const volume = item.name.match(/^(.*) (\d+ mL)$/);
          return (
            <li key={item.id} data-counted={count > 0 || undefined} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
              <span className="min-w-0 break-words text-sm font-semibold">
                {volume ? <>{volume[1]}{' '}<span className="block whitespace-nowrap text-xs text-muted-foreground">{volume[2]}</span></> : item.name}
                {item.unit !== 'unidade' && <span className="block text-xs text-muted-foreground">{item.unit === 'ampola' ? 'Ampola' : item.unit === 'kit' ? 'Kit' : 'Bolsa'}</span>}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <Button type="button" variant="outline" size="icon" className="code-red-key h-11 w-11" aria-label={`Diminuir ${label}`} disabled={!editable || count === 0} onClick={() => onAdjust(item.id, -1)}>
                  <Minus size={16} aria-hidden="true" />
                </Button>
                <span className="min-w-6 text-center font-mono text-lg font-semibold tabular-nums" aria-live="polite">{count}</span>
                <Button type="button" variant="outline" size="icon" className="code-red-key h-11 w-11" aria-label={`Aumentar ${label}`} disabled={!editable} onClick={() => onAdjust(item.id, 1)}>
                  <Plus size={16} aria-hidden="true" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <details className="acls-glass rounded-lg">
        <summary className="cursor-pointer px-4 py-4 text-sm font-semibold">
          Revisar contagem · <span aria-live="polite">{total} {total === 1 ? 'item' : 'itens'}</span>
        </summary>
        {selected.length ? (
          <ul className="space-y-2 border-t border-border px-3 py-3 text-sm">
            {selected.map(item => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>{item.name}</span>
                <span className="font-mono tabular-nums">{formatMaterialQuantity(counts[item.id], item.unit)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-border px-3 py-3 text-sm text-muted-foreground">Nenhum material selecionado.</p>
        )}
      </details>
    </section>
  );
}
