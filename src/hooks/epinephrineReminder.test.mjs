// Drive the real hook's existing event clock without sleeping four minutes.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const source = (await readFile(new URL('./useMedications.ts', import.meta.url), 'utf8'))
  .replace(/^import .*;\n/gm, '')
  .replace('export const useMedications', 'globalThis.useMedications');
const state = [];
const refs = [];
const alerts = [];
let stateIndex = 0, refIndex = 0, sequence = 0, clockMs = 0;
const app = {
  useState(initial) {
    const i = stateIndex++;
    if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial;
    return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }];
  },
  useRef(initial) { return refs[refIndex++] ?? (refs[refIndex - 1] = { current: initial }); },
  useCallback: (fn) => fn,
  useLayoutEffect: (fn) => fn(),
  useAudio: () => ({ playAlert: (kind) => alerts.push(kind), cancelPendingBeeps() {} }),
  performance: { now: () => clockMs },
};
vm.runInNewContext(stripTypeScriptTypes(source, { mode: 'strip' }), app);
const render = (seconds, running = true) => {
  stateIndex = 0; refIndex = 0; clockMs = seconds * 1000;
  return app.useMedications(seconds, running, () => ++sequence);
};

let hook = render(0);
assert.equal(hook.getEpinephrineCountdown(0), 240);
assert.equal(hook.getEpinephrineCountdown(180), 60);
assert.equal(hook.isEpinephrineUrgent(209), false);
assert.equal(hook.isEpinephrineUrgent(210), true);
assert.equal(hook.isEpinephrineUrgent(225), true);
assert.equal(hook.isEpinephrineUrgent(230), true);
assert.equal(hook.getEpinephrineCountdown(240), 0);
assert.equal(hook.isEpinephrineUrgent(240), false);
render(241);
assert.deepEqual(alerts, [], 'sem alerta de atraso antes do primeiro registro');

hook = render(300);
hook.addMedication('Epinefrina', 300);
hook = render(300);
assert.equal(hook.getEpinephrineCountdown(300), 240);
assert.deepEqual(alerts, ['epi-exact']);
render(539);
render(540);
render(541, false);
assert.deepEqual(alerts, ['epi-exact'], 'zero e pausa não disparam alerta de atraso');
render(541);
assert.deepEqual(alerts, ['epi-exact', 'epi-overdue']);
render(570);
assert.equal(alerts.length, 2);
render(571);
assert.equal(alerts.length, 3);
render(600);
assert.equal(alerts.length, 3, 'limite de 5 min permanece exclusivo');
hook = render(610);
hook.addMedication('Epinefrina', 610);
assert.equal(render(610).getEpinephrineCountdown(610), 240);
assert.equal(alerts.at(-1), 'epi-exact');
console.log('ok - lembrete 04:00, urgência visual a 30s, alerta pós-zero em execução e reinício no registro');
