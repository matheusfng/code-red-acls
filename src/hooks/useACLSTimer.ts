import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { useAudio } from './useAudio';

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

export interface ACLSTimerState {
  isRunning: boolean;
  totalSeconds: number;
  cycleSeconds: number;
  currentCycle: number;
  completedCycles: number;
  startTime: Date | null;
  endTime: Date | null;
  showPulseCheck: boolean;
  pulseCheckSeconds: number;
  outcome: PCROutcome;
  outcomeTime: Date | null;
}

const advancePhase = (prev: ACLSTimerState, elapsed: number, totalSeconds: number): ACLSTimerState => {
  let cycleElapsed = elapsed;
  if (prev.showPulseCheck) {
    const remaining = prev.pulseCheckSeconds - elapsed;
    if (remaining > 0) {
      return { ...prev, totalSeconds, pulseCheckSeconds: remaining };
    }
    cycleElapsed = -remaining;
  }

  // Each full cycle includes 120 seconds followed by the 5-second check.
  const position = prev.cycleSeconds + cycleElapsed;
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

export const useACLSTimer = () => {
  const { playAlert, cancelPendingBeeps } = useAudio();
  
  const [state, setState] = useState<ACLSTimerState>({
    isRunning: false,
    totalSeconds: 0,
    cycleSeconds: 0,
    currentCycle: 1,
    completedCycles: 0,
    startTime: null,
    endTime: null,
    showPulseCheck: false,
    pulseCheckSeconds: 5,
    outcome: 'EM_ANDAMENTO',
    outcomeTime: null,
  });

  const lastPhaseTick = useRef(0);
  const elapsedMs = useRef(0);
  const runningSince = useRef<number | null>(null);
  const sessionOpen = useRef(false);

  const elapsedNow = () => elapsedMs.current + (runningSince.current === null
    ? 0 : performance.now() - runningSince.current);

  const startTimer = useCallback(() => {
    sessionOpen.current = true;
    runningSince.current ??= performance.now();
    setState(prev => ({
      ...prev,
      isRunning: true,
      startTime: prev.startTime || new Date(),
      endTime: null,
    }));
    playAlert('session-start');
  }, [playAlert]);

  const pauseTimer = useCallback(() => {
    const running = runningSince.current !== null;
    elapsedMs.current = elapsedNow();
    runningSince.current = running ? null : performance.now();
    const totalSeconds = Math.floor(elapsedMs.current / 1000);
    const elapsed = running ? Math.floor((elapsedMs.current - lastPhaseTick.current) / 1000) : 0;
    lastPhaseTick.current += elapsed * 1000;
    setState(prev => ({ ...(running ? advancePhase(prev, elapsed, totalSeconds) : prev), isRunning: !running, totalSeconds }));
    playAlert(running ? 'session-pause' : 'session-resume');
  }, [playAlert]);

  const stopTimer = useCallback((outcome?: PCROutcome) => {
    if (!sessionOpen.current) return false;
    sessionOpen.current = false;
    cancelPendingBeeps();
    elapsedMs.current = elapsedNow();
    runningSince.current = null;
    const totalSeconds = Math.floor(elapsedMs.current / 1000);
    const elapsed = Math.floor((elapsedMs.current - lastPhaseTick.current) / 1000);
    lastPhaseTick.current += elapsed * 1000;
    setState(prev => ({
      ...advancePhase(prev, elapsed, totalSeconds),
      totalSeconds,
      isRunning: false,
      endTime: new Date(),
      showPulseCheck: false,
      outcome: outcome || 'EM_ANDAMENTO',
      outcomeTime: outcome ? new Date() : null,
    }));
    playAlert('session-end');
    return true;
  }, [cancelPendingBeeps, playAlert]);

  const resetTimer = useCallback(() => {
    sessionOpen.current = false;
    cancelPendingBeeps();
    lastPhaseTick.current = 0;
    elapsedMs.current = 0;
    runningSince.current = null;
    setState({
      isRunning: false,
      totalSeconds: 0,
      cycleSeconds: 0,
      currentCycle: 1,
      completedCycles: 0,
      startTime: null,
      endTime: null,
      showPulseCheck: false,
      pulseCheckSeconds: 5,
      outcome: 'EM_ANDAMENTO',
      outcomeTime: null,
    });
  }, [cancelPendingBeeps]);

  const startPulseCheck = useCallback(() => {
    const now = elapsedNow();
    const elapsed = Math.floor((now - lastPhaseTick.current) / 1000);
    lastPhaseTick.current = now;
    setState(prev => ({
      ...prev,
      cycleSeconds: prev.isRunning && !prev.showPulseCheck ? prev.cycleSeconds + elapsed : prev.cycleSeconds,
      showPulseCheck: true,
      pulseCheckSeconds: 5,
    }));
  }, []);

  useEffect(() => {
    if (!state.isRunning) return;
    const interval = setInterval(() => {
      const now = elapsedNow();
      const elapsed = Math.floor((now - lastPhaseTick.current) / 1000);
      lastPhaseTick.current += elapsed * 1000;
      const totalSeconds = Math.floor(now / 1000);
      setState(prev => {
        if (!prev.isRunning) return prev;
        return advancePhase(prev, elapsed, totalSeconds);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [state.isRunning, state.showPulseCheck]);

  const previousPhase = useRef(state);
  useLayoutEffect(() => {
    const prev = previousPhase.current;
    previousPhase.current = state;
    if (!state.isRunning) return;
    if (state.completedCycles > prev.completedCycles) playAlert('cycle-end');
    if (state.cycleSeconds >= 110 && (prev.cycleSeconds < 110 || prev.currentCycle !== state.currentCycle)) {
      playAlert('cycle-warning');
    }
    if (state.showPulseCheck) {
      if (!prev.showPulseCheck) playAlert('pulse-start');
      else if (state.pulseCheckSeconds <= 3 && state.pulseCheckSeconds !== prev.pulseCheckSeconds) {
        playAlert('pulse-countdown');
      }
    } else if (prev.showPulseCheck) {
      playAlert('pulse-end');
    }
  }, [state, playAlert]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getRemainingCycleTime = useCallback(() => {
    return 120 - state.cycleSeconds;
  }, [state.cycleSeconds]);

  const isCycleEndingWarning = getRemainingCycleTime() <= 15 && getRemainingCycleTime() > 0;
  const isCycleEndingCritical = getRemainingCycleTime() <= 10 && getRemainingCycleTime() > 0;

  return {
    ...state,
    startTimer,
    pauseTimer,
    stopTimer,
    resetTimer,
    startPulseCheck,
    formatTime,
    getRemainingCycleTime,
    isCycleEndingWarning,
    isCycleEndingCritical,
  };
};
