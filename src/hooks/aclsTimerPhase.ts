import type { ACLSTimerState } from './useACLSTimer';

export const beginPulseCheck = (prev: ACLSTimerState, elapsed: number): ACLSTimerState => ({
  ...prev,
  cycleSeconds: prev.isRunning && !prev.showPulseCheck ? prev.cycleSeconds + elapsed : prev.cycleSeconds,
  showPulseCheck: true,
  pulseCheckSeconds: 5,
});

export const advancePhase = (prev: ACLSTimerState, elapsed: number, totalSeconds: number): ACLSTimerState => {
  let cycleElapsed = elapsed;
  let cycleSeconds = prev.cycleSeconds;
  if (prev.showPulseCheck) {
    const remaining = prev.pulseCheckSeconds - elapsed;
    if (remaining > 0) {
      return { ...prev, totalSeconds, pulseCheckSeconds: remaining };
    }
    cycleElapsed = -remaining;
    cycleSeconds = 0;
  }

  // Each full cycle includes 120 seconds followed by the 5-second check.
  const position = cycleSeconds + cycleElapsed;
  const cyclesEnded = Math.floor((position + 5) / 125);
  const phase = position % 125;
  const showPulseCheck = phase >= 120;
  return {
    ...prev,
    totalSeconds,
    currentCycle: prev.currentCycle + cyclesEnded,
    completedCycles: prev.completedCycles + cyclesEnded,
    cycleSeconds: showPulseCheck ? 0 : phase,
    showPulseCheck,
    pulseCheckSeconds: showPulseCheck ? 125 - phase : 5,
  };
};
