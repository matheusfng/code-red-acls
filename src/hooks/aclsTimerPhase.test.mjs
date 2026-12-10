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
