// Rodar: npm test
import assert from 'node:assert/strict';
import { createRhythmChange, getRhythmHistory } from './rhythm.ts';
import { reviewSession } from './debrief.ts';

const base = { arrestType: 'Assistolia', totalSeconds: 600, medications: [], shockLog: [], events: [] };

// 1. Sem via aerea registrada em 10 min -> atencao
{
  const f = reviewSession({ ...base, medications: [{ name: 'Epinefrina', totalTime: 60 }] });
  assert.ok(f.some(x => x.title.includes('via aérea')), 'via aerea ausente deve aparecer');
}
// 2. Com via aerea registrada -> sem esse achado
{
  const f = reviewSession({ ...base, medications: [{ name: 'Epinefrina', totalTime: 60 }], events: [{ kind: 'airway', totalTime: 30 }] });
  assert.ok(!f.some(x => x.title.includes('via aérea')), 'via aerea registrada nao gera achado');
}
// 3. Intervalo de adrenalina fora de 3-5 min
{
  const f = reviewSession({ ...base, events: [{ kind: 'airway', totalTime: 30 }],
    medications: [{ name: 'Epinefrina', totalTime: 60 }, { name: 'Epinefrina', totalTime: 500 }] });
  assert.ok(f.some(x => x.title.includes('fora de 3 a 5 min')), 'intervalo 7:20 deve aparecer');
}
// 4. Intervalo dentro de 3-5 min -> sem achado de intervalo
{
  const f = reviewSession({ ...base, events: [{ kind: 'airway', totalTime: 30 }],
    medications: [{ name: 'Epinefrina', totalTime: 60 }, { name: 'Epinefrina', totalTime: 300 }] });
  assert.ok(!f.some(x => x.title.includes('fora de 3 a 5 min')), 'intervalo 4:00 nao gera achado');
}
// 5. Sem adrenalina em 10 min -> atencao
{
  const f = reviewSession({ ...base, events: [{ kind: 'airway', totalTime: 30 }] });
  assert.ok(f.some(x => x.title.includes('Nenhuma adrenalina')), 'falta de adrenalina deve aparecer');
}
// 6. FV/TV sem choque -> atencao; com choque -> sem achado
{
  const f = reviewSession({ ...base, arrestType: 'FV/TV', events: [{ kind: 'airway', totalTime: 30 }], medications: [{ name: 'Epinefrina', totalTime: 60 }] });
  assert.ok(f.some(x => x.title.includes('sem desfibrilação')), 'FV/TV sem choque deve aparecer');
  const f2 = reviewSession({ ...base, arrestType: 'FV/TV', events: [{ kind: 'airway', totalTime: 30 }], medications: [{ name: 'Epinefrina', totalTime: 60 }], shockLog: [{ type: 'Desfibrilação', totalTime: 20 }] });
  assert.ok(!f2.some(x => x.title.includes('sem desfibrilação')), 'choque registrado nao gera achado');
}
// 7. Tudo em ordem -> lista vazia
{
  const f = reviewSession({ arrestType: 'Assistolia', totalSeconds: 100, medications: [], shockLog: [], events: [] });
  assert.equal(f.length, 0, 'sessao curta e completa nao gera achados');
}
// Alterações manuais não reclassificam o ritmo inicial na revisão.
for (const [initial, next] of [
  ['FV/TV sem pulso', 'AESP'],
  ['Assistolia', 'FV/TV sem pulso'],
  ['', 'FV/TV sem pulso'],
]) {
  const events = [{
    kind: 'rhythm', rhythmChange: createRhythmChange(initial, next),
    time: new Date(), totalTime: 120, cycle: 1, sequence: 1,
  }];
  const history = getRhythmHistory(initial, events);
  assert.equal(history.initial, initial);
  assert.equal(history.current, next);
  assert.deepEqual(
    reviewSession({ ...base, arrestType: history.initial, events }),
    reviewSession({ ...base, arrestType: initial })
  );
}
console.log('ok - revisao pos-atendimento (10 cenarios)');
