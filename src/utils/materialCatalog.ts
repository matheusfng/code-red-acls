export const fluidBagPresentations: readonly string[] = [
  'Soro fisiológico 50 mL', 'Soro fisiológico 100 mL', 'Soro fisiológico 250 mL',
  'Soro fisiológico 500 mL', 'Soro fisiológico 1000 mL',
  'Ringer lactato 500 mL', 'Soro glicosado 5% 250 mL',
];

export type MaterialUnit = 'ampola' | 'kit' | 'bolsa' | 'unidade';
export type MaterialItem = { id: string; name: string; unit: MaterialUnit };

const medicationNames = ['Epinefrina (adrenalina)', 'Amiodarona', 'Lidocaína', 'Bicarbonato', 'Cálcio', 'Atropina', 'Adenosina'];

const entries = (names: readonly string[], unit: MaterialUnit): MaterialItem[] =>
  names.map(name => ({ id: `${unit}:${name}`, name, unit }));

export const materialsCatalog = {
  drugs: medicationNames.flatMap(name => [...entries([name], 'ampola'), ...entries([name], 'kit')]),
  fluids: entries(fluidBagPresentations, 'bolsa'),
  airway: entries(['Bolsa-válvula-máscara', 'Máscara laríngea', 'TOT 7,5 mm com cuff'], 'unidade'),
  access: entries(['Acesso venoso periférico', 'Acesso venoso central', 'Acesso intraósseo'], 'unidade'),
  other: entries(['Seringa 20 mL'], 'unidade'),
};

export function formatMaterialQuantity(count: number, unit: MaterialUnit): string {
  return `${count} ${count === 1 ? unit : unit === 'unidade' ? 'unidades' : `${unit}s`}`;
}
