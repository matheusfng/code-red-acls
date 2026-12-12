import assert from 'node:assert/strict';
import { advancePhase, beginPulseCheck } from './aclsTimerPhase.ts';

const initial = {
  isRunning: true, totalSeconds: 119, cycleSeconds: 119, currentCycle: 1,
  completedCycles: 0, startTime: null, endTime: null, showPulseCheck: false,
  pulseCheckSeconds: 5, outcome: 'EM_ANDAMENTO', outcomeTime: null,
};
const checking = beginPulseCheck(initial, 0);
assert.equal(checking.cycleSeconds, 119);
assert.equal(checking.showPulseCheck, true);
const resumed = advancePhase(checking, 5, 124);
assert.deepEqual(resumed, { ...initial, totalSeconds: 124, cycleSeconds: 0 });
assert.equal(120 - resumed.cycleSeconds, 120);
const delayed = advancePhase(checking, 7, 126);
assert.deepEqual(delayed, { ...initial, totalSeconds: 126, cycleSeconds: 2 });
console.log('ok - retomada apos checagem manual de pulso');

// A delayed click at the automatic boundary must not extend a pulse check.
const boundary = beginPulseCheck(initial, 2);
assert.equal(boundary.completedCycles, 1);
assert.equal(boundary.currentCycle, 2);
assert.equal(boundary.pulseCheckSeconds, 4);
assert.deepEqual(beginPulseCheck(boundary, 0), boundary);
const paused = {...initial, isRunning:false};
assert.deepEqual(beginPulseCheck(paused, 0), paused);
for (let n = 0; n <= 1250; n++) {
  const start = {...initial, totalSeconds:0, cycleSeconds:0};
  let step = start;
  for (let j = 1; j <= n; j++) step = advancePhase(step, 1, j);
  assert.deepEqual(advancePhase(start, n, n), step, `elapsed ${n}`);
}
console.log('ok - 1251 cenários temporais, limite e checagem repetida');
