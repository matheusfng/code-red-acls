import { useState, useRef, useEffect, useCallback } from 'react';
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

export const useACLSTimer = () => {
  const audioHook = useAudio();
  console.log('audioHook:', audioHook);
  const { playAlert } = audioHook;
  console.log('playAlert:', playAlert);
  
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

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pulseCheckRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    setState(prev => ({
      ...prev,
      isRunning: true,
      startTime: prev.startTime || new Date(),
      endTime: null,
    }));
    playAlert('session-start');
  }, [playAlert]);

  const pauseTimer = useCallback(() => {
    setState(prev => {
      if (prev.isRunning) {
        playAlert('session-pause');
      } else {
        playAlert('session-resume');
      }
      return { ...prev, isRunning: !prev.isRunning };
    });
  }, [playAlert]);

  const stopTimer = useCallback((outcome?: PCROutcome) => {
    setState(prev => ({
      ...prev,
      isRunning: false,
      endTime: new Date(),
      showPulseCheck: false,
      outcome: outcome || 'EM_ANDAMENTO',
      outcomeTime: outcome ? new Date() : null,
    }));
    playAlert('session-end');
  }, [playAlert]);

  const resetTimer = useCallback(() => {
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
  }, []);

  const startPulseCheck = useCallback(() => {
    setState(prev => ({
      ...prev,
      showPulseCheck: true,
      pulseCheckSeconds: 5,
    }));
  }, []);

  // Main timer effect
  useEffect(() => {
    if (state.isRunning && !state.showPulseCheck) {
      intervalRef.current = setInterval(() => {
        setState(prev => {
          const newTotalSeconds = prev.totalSeconds + 1;
          const newCycleSeconds = prev.cycleSeconds + 1;

          // Alertas de fim de ciclo
          if (newCycleSeconds === 110) {
            playAlert('cycle-warning'); // 10s antes do fim do ciclo
          }

          if (newCycleSeconds >= 120) {
            playAlert('cycle-end'); // Fim do ciclo
            return {
              ...prev,
              totalSeconds: newTotalSeconds,
              cycleSeconds: 0,
              completedCycles: prev.completedCycles + 1,
              currentCycle: prev.currentCycle + 1,
              showPulseCheck: true,
              pulseCheckSeconds: 5,
            };
          }

          return {
            ...prev,
            totalSeconds: newTotalSeconds,
            cycleSeconds: newCycleSeconds,
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.isRunning, state.showPulseCheck, playAlert]);

  // Pulse check timer effect
  useEffect(() => {
    if (state.showPulseCheck) {
      // Alerta início do pulse check
      if (state.pulseCheckSeconds === 5) {
        playAlert('pulse-start');
      }
      
      pulseCheckRef.current = setInterval(() => {
        setState(prev => {
          const newPulseCheckSeconds = prev.pulseCheckSeconds - 1;
          
          // Alertas de contagem regressiva
          if (newPulseCheckSeconds <= 3 && newPulseCheckSeconds > 0) {
            playAlert('pulse-countdown');
          }
          
          if (newPulseCheckSeconds <= 1) {
            playAlert('pulse-end');
            return {
              ...prev,
              showPulseCheck: false,
              pulseCheckSeconds: 5,
            };
          }
          return {
            ...prev,
            pulseCheckSeconds: newPulseCheckSeconds,
          };
        });
      }, 1000);
    } else {
      if (pulseCheckRef.current) {
        clearInterval(pulseCheckRef.current);
        pulseCheckRef.current = null;
      }
    }

    return () => {
      if (pulseCheckRef.current) {
        clearInterval(pulseCheckRef.current);
      }
    };
  }, [state.showPulseCheck, playAlert]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getRemainingCycleTime = useCallback(() => {
    return 120 - state.cycleSeconds;
  }, [state.cycleSeconds]);

  const isCycleEndingWarning = getRemainingCycleTime() <= 15 && getRemainingCycleTime() > 0;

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
  };
};