// Revisao pos-atendimento por regras LOCAIS (sem servidor, sem IA).
// So aponta o que os registros mostram; nao decide conduta.
// Referencias dos limites: AHA 2025, Parte 9 (adrenalina a cada 3 a 5 min).

export interface DebriefInput {
  arrestType: string;
  totalSeconds: number;
  medications: Array<{ name: string; totalTime: number }>;
  shockLog: Array<{ type: string; totalTime: number }>;
  events: Array<{ kind: string; totalTime: number }>;
}

export type DebriefSeverity = 'atencao' | 'observacao';

export interface DebriefFinding {
  severity: DebriefSeverity;
  title: string;
  detail: string;
}

const mmss = (s: number) => `${Math.floor(s / 60)} min ${s % 60} s`;
const t = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function reviewSession(input: DebriefInput): DebriefFinding[] {
  const findings: DebriefFinding[] = [];
  const { totalSeconds } = input;

  const airwayCount = input.events.filter(e => e.kind === 'airway').length;
  if (totalSeconds >= 120 && airwayCount === 0) {
    findings.push({
      severity: 'atencao',
      title: 'Nenhuma via aérea registrada',
      detail: `${mmss(totalSeconds)} de atendimento sem registro de ventilação ou via aérea. Se foi feita, registre; se não foi, discuta com a equipe.`,
    });
  }

  const epi = input.medications
    .filter(m => m.name === 'Epinefrina')
    .map(m => m.totalTime)
    .sort((a, b) => a - b);
  if (epi.length === 0 && totalSeconds >= 300) {
    findings.push({
      severity: 'atencao',
      title: 'Nenhuma adrenalina registrada',
      detail: `${mmss(totalSeconds)} sem dose registrada. AHA 2025: ritmo não chocável, o quanto antes; chocável, após os primeiros choques.`,
    });
  }
  for (let i = 1; i < epi.length; i++) {
    const dt = epi[i] - epi[i - 1];
    if (dt < 180 || dt > 300) {
      findings.push({
        severity: 'observacao',
        title: `Intervalo da ${i + 1}ª adrenalina fora de 3 a 5 min`,
        detail: `${i}ª para ${i + 1}ª dose: ${t(dt)} (padrão 3 a 5 min, AHA 2025).`,
      });
    }
  }

  const defib = input.shockLog.filter(s => s.type === 'Desfibrilação').length;
  if (/FV|TV/i.test(input.arrestType) && totalSeconds >= 120 && defib === 0) {
    findings.push({
      severity: 'atencao',
      title: 'Ritmo chocável sem desfibrilação registrada',
      detail: 'FV/TV selecionado sem choque registrado. Se houve choque, registre; se não houve, revise com a equipe.',
    });
  }

  return findings;
}
