// Rodar: npm test  (node --experimental-strip-types)
import assert from 'node:assert/strict';
import { buildPCRReport } from './pcrReport.ts';

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const t0 = new Date('2026-01-10T10:00:00');
const at = sec => new Date(t0.getTime() + sec * 1000);
const base = {
  arrestType: 'FV/TV', startTime: t0, endTime: null, totalSeconds: 600, completedCycles: 5,
  outcome: 'EM_ANDAMENTO', outcomeTime: null, medications: [], shockLog: [], checkedItems: {},
};

const FORBIDDEN = [
  'estável', 'Família comunicada', 'bolsa-válvula-máscara', 'Acesso venoso periférico obtido',
  'ritmo não chocável', 'Especialista', 'Matheus', 'a cada 3-5 minutos', 'efetivas',
];
const noInvented = (txt, label) => {
  for (const f of FORBIDDEN) assert.ok(!txt.includes(f), `${label}: texto inventado "${f}"`);
};

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

test('FV sem choque registrado não diz "ritmo não chocável"', () => {
  const r = buildPCRReport(base, fmt, t0);
  noInvented(r, 'FV sem choque');
  assert.ok(r.includes('Nenhum choque registrado'));
  assert.ok(r.includes('Ritmo/tipo selecionado: FV/TV'));
});

test('FV com choques e drogas: contagens batem com o registro (inclui amiodarona)', () => {
  const r = buildPCRReport({
    ...base,
    medications: [
      { name: 'Epinefrina', time: at(240), totalTime: 240 },
      { name: 'Amiodarona', time: at(300), totalTime: 300 },
      { name: 'Epinefrina', time: at(480), totalTime: 480 },
    ],
    shockLog: [
      { type: 'Desfibrilação', time: at(120), totalTime: 120, cycle: 1 },
      { type: 'Desfibrilação', time: at(240), totalTime: 240, cycle: 2 },
    ],
  }, fmt, t0);
  noInvented(r, 'FV com choque');
  assert.ok(r.includes('Epinefrina 2x'));
  assert.ok(r.includes('Amiodarona 1x'));
  assert.ok(r.includes('Amiodarona em 05:00'));
  assert.ok(r.includes('desfibrilação 2x, cardioversão 0x'));
});

test('Assistolia sem nada registrado', () => {
  const r = buildPCRReport({ ...base, arrestType: 'Assistolia' }, fmt, t0);
  noInvented(r, 'assistolia');
  assert.ok(r.includes('Nenhuma medicação registrada'));
  assert.ok(r.includes('Desfecho não registrado'));
});

test('RCE: só afirma o RCE e o horário', () => {
  const r = buildPCRReport({ ...base, outcome: 'RCE', outcomeTime: at(600) }, fmt, t0);
  noInvented(r, 'RCE');
  assert.ok(r.includes('Retorno da circulação espontânea (RCE) registrado'));
});

test('Óbito: sem frases presumidas', () => {
  const r = buildPCRReport({ ...base, outcome: 'OBITO', outcomeTime: at(1800) }, fmt, t0);
  noInvented(r, 'óbito');
  assert.ok(r.includes('Óbito registrado'));
});

test('Sem início registrado aparece "não registrado"', () => {
  const r = buildPCRReport({ ...base, startTime: null, arrestType: '' }, fmt, t0);
  assert.ok(r.includes('Data/hora do início: não registrado'));
  assert.ok(r.includes('Ritmo/tipo selecionado: não registrado'));
});

test('Checklist marcado aparece sem prefixo', () => {
  const r = buildPCRReport({ ...base, checkedItems: { '5 Hs-Hipóxia': true, '5 Ts-Trombose': false } }, fmt, t0);
  assert.ok(r.includes('- Hipóxia'));
  assert.ok(!r.includes('Trombose'));
});

console.log(`\n${passed} testes passaram`);
