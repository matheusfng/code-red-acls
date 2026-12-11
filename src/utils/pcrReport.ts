import { formatRhythmChange, type RhythmChange } from './rhythm.ts';
import { formatMaterialQuantity, type MaterialUnit } from './materialCatalog.ts';

// Monta o rascunho da evolução da PCR usando SOMENTE o que foi registrado no app.
// Nada é presumido: o que não foi registrado aparece como "não registrado".

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

export interface ReportData {
  arrestType: string;
  rhythmChanges?: ReadonlyArray<RhythmChange & { totalTime: number; cycle: number; time: Date }>;
  startTime: Date | null;
  endTime: Date | null;
  totalSeconds: number;
  completedCycles: number;
  outcome: PCROutcome;
  outcomeTime: Date | null;
  medications: Array<{
    name: string;
    time: Date;
    totalTime: number;
  }>;
  shockLog: Array<{
    type: 'Desfibrilação' | 'Cardioversão';
    time: Date;
    totalTime: number;
    cycle: number;
  }>;
  checkedItems: Record<string, boolean>;
  materials?: ReadonlyArray<{ name: string; count: number; unit: MaterialUnit }>;
}

const NAO_REGISTRADO = 'não registrado';

const withUnit = (amount: number, singular: string, plural: string) =>
  `${amount} ${amount === 1 ? singular : plural}`;

const formatDateTime = (date: Date) =>
  `${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR')}`;

export function buildPCRReport(
  data: ReportData,
  formatTime: (seconds: number) => string,
  now: Date = new Date()
): string {
  const lines: string[] = [];

  lines.push('RASCUNHO DE EVOLUÇÃO - PARADA CARDIORRESPIRATÓRIA');
  lines.push('Gerado a partir dos registros do app. Revisar e completar antes de usar em prontuário.');
  lines.push('');
  lines.push(`Gerado em: ${formatDateTime(now)}`);
  lines.push('');

  lines.push('INÍCIO');
  lines.push(`- Data/hora do início: ${data.startTime ? formatDateTime(data.startTime) : NAO_REGISTRADO}`);
  lines.push(`- Ritmo/tipo selecionado: ${data.arrestType || NAO_REGISTRADO}`);
  lines.push(`- Tempo total registrado: ${formatTime(data.totalSeconds)}`);
  lines.push(`- Ciclos de 2 minutos completos: ${data.completedCycles}`);
  lines.push('');

  if (data.rhythmChanges?.length) {
    lines.push('REGISTROS MANUAIS DE RITMO');
    for (const change of data.rhythmChanges) {
      const clock = change.time.toLocaleTimeString('pt-BR', { hour12: false });
      const context = change.pulseCheck === undefined ? '' :
        change.pulseCheck ? ' · durante a checagem de pulso' : ' · fora da checagem de pulso';
      lines.push(`- Ritmo: ${formatRhythmChange(change)} em ${formatTime(change.totalTime)} (${clock}, ciclo ${change.cycle})${context}`);
    }
    lines.push('');
  }

  lines.push('MEDICAÇÕES REGISTRADAS');
  if (data.medications.length === 0) {
    lines.push('- Nenhuma medicação registrada');
  } else {
    const counts = new Map<string, number>();
    for (const med of data.medications) counts.set(med.name, (counts.get(med.name) || 0) + 1);
    lines.push(
      `- Totais de registros: ${Array.from(counts.entries()).map(([name, n]) => `${name}: ${withUnit(n, 'registro', 'registros')}`).join('; ')}`
    );
    for (const med of data.medications) {
      lines.push(`- ${med.name} em ${formatTime(med.totalTime)}`);
    }
    lines.push('- Quantidades administradas, doses e vias não informadas nesses registros.');
  }
  lines.push('');

  lines.push('MATERIAIS ANOTADOS MANUALMENTE');
  const materials = (data.materials ?? []).filter(({ count }) => Number.isSafeInteger(count) && count > 0);
  if (materials.length === 0) {
    lines.push('- Nenhum material registrado manualmente.');
  } else {
    for (const { name, count, unit } of materials) {
      lines.push(`- ${name}: ${formatMaterialQuantity(count, unit)}`);
    }
    lines.push('- Contagem separada dos registros de medicação. A capacidade da embalagem não é o volume administrado.');
  }
  lines.push('');

  lines.push('TERAPIA ELÉTRICA REGISTRADA');
  if (data.shockLog.length === 0) {
    lines.push('- Nenhum choque registrado');
  } else {
    const desf = data.shockLog.filter(s => s.type === 'Desfibrilação').length;
    const card = data.shockLog.filter(s => s.type === 'Cardioversão').length;
    lines.push(`- Totais: desfibrilação ${desf}x, cardioversão ${card}x`);
    for (const shock of data.shockLog) {
      lines.push(`- ${shock.type} em ${formatTime(shock.totalTime)} (ciclo ${shock.cycle})`);
    }
    lines.push('- Energia (J): não registrada no app; completar.');
  }
  lines.push('');

  lines.push('CAUSAS REVERSÍVEIS (5Hs/5Ts) MARCADAS');
  const checked = Object.entries(data.checkedItems || {})
    .filter(([, v]) => v)
    .map(([item]) => item.replace(/^(5 Hs|5 Ts)-/, ''));
  lines.push(checked.length ? `- ${checked.join(', ')}` : '- Nenhum item marcado');
  lines.push('');

  lines.push('DESFECHO');
  switch (data.outcome) {
    case 'RCE':
      lines.push('- Retorno da circulação espontânea (RCE) registrado');
      lines.push(`- Data/hora: ${data.outcomeTime ? formatDateTime(data.outcomeTime) : NAO_REGISTRADO}`);
      break;
    case 'OBITO':
      lines.push('- Óbito registrado');
      lines.push(`- Data/hora: ${data.outcomeTime ? formatDateTime(data.outcomeTime) : NAO_REGISTRADO}`);
      break;
    default:
      lines.push('- Desfecho não registrado (atendimento em andamento ou não encerrado no app)');
  }
  lines.push('');

  lines.push('A COMPLETAR PELO MÉDICO');
  lines.push('- Via aérea, acesso venoso/IO, ritmos nas checagens, condutas pós-PCR, comunicação à família.');
  lines.push('');
  lines.push('Médico responsável: ____________________  CRM: __________');

  return lines.join('\n');
}
