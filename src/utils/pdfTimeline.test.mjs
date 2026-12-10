import assert from 'node:assert/strict';
import { buildPdfTimeline } from './pdfTimeline.ts';

const laterClock = new Date('2026-01-10T10:00:00Z');
const earlierClock = new Date('2026-01-10T09:59:00Z');
const timeline = buildPdfTimeline(
  [{ name: 'A', time: earlierClock, totalTime: 2, sequence: 3 }],
  [{ type: 'B', time: laterClock, totalTime: 0, cycle: 1, sequence: 1 }],
  [{ label: 'C', time: earlierClock, totalTime: 1, cycle: 1, sequence: 2 }],
);
assert.deepEqual(timeline.map(event => event.sequence), [1, 2, 3]);
assert.deepEqual(timeline.map(event => event.label), ['B', 'C', 'Medicação: A']);
console.log('ok - PDF preserva a ordem dos registros quando o relógio recua');
