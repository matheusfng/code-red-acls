import { useCallback, useRef, useEffect } from 'react';

interface AudioHookReturn {
  playAlert: (type: 'cycle' | 'epinephrine' | 'pulse-check' | 'metronome' | 'cycle-warning' | 'cycle-end' | 'pulse-start' | 'pulse-countdown' | 'pulse-end' | 'epi-exact' | 'epi-overdue' | 'session-start' | 'session-pause' | 'session-resume' | 'session-end') => void;
  playMetronome: () => void;
  cancelPendingDoseBeeps: () => void;
}

export const useAudio = (): AudioHookReturn => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const pendingDoseBeeps = useRef(new Set<number>());

  const cancelPendingDoseBeeps = useCallback(() => {
    for (const timeout of pendingDoseBeeps.current) {
      window.clearTimeout(timeout);
    }
    pendingDoseBeeps.current.clear();
  }, []);

  useEffect(() => {
    // Initialize audio context on first user interaction
    const initAudioContext = () => {
      if (!audioContextRef.current) {
        const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContextRef.current = new AudioContextCtor();
      }
    };

    document.addEventListener('click', initAudioContext, { once: true });
    document.addEventListener('touchstart', initAudioContext, { once: true });

    return () => {
      cancelPendingDoseBeeps();
      document.removeEventListener('click', initAudioContext);
      document.removeEventListener('touchstart', initAudioContext);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [cancelPendingDoseBeeps]);

  const createBeep = useCallback((frequency: number, duration: number, volume: number = 0.3) => {
    try {
      if (!audioContextRef.current) {
        const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContextRef.current = new AudioContextCtor();
      }

      const audioContext = audioContextRef.current;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Audio not available:', error);
    }
  }, []);

  const playAlert = useCallback((type: 'cycle' | 'epinephrine' | 'pulse-check' | 'metronome' | 'cycle-warning' | 'cycle-end' | 'pulse-start' | 'pulse-countdown' | 'pulse-end' | 'epi-exact' | 'epi-overdue' | 'session-start' | 'session-pause' | 'session-resume' | 'session-end') => {
    const frequencies = {
      cycle: 800,
      epinephrine: 1000,
      'pulse-check': 600,
      metronome: 1200,
      'cycle-warning': 750,
      'cycle-end': 900,
      'pulse-start': 650,
      'pulse-countdown': 700,
      'pulse-end': 850,
      'epi-exact': 1100,
      'epi-overdue': 1200,
      'session-start': 500,
      'session-pause': 400,
      'session-resume': 600,
      'session-end': 300,
    };

    const durations = {
      cycle: 0.5,
      epinephrine: 0.5,
      'pulse-check': 0.5,
      metronome: 0.1,
      'cycle-warning': 0.3,
      'cycle-end': 0.8,
      'pulse-start': 0.4,
      'pulse-countdown': 0.2,
      'pulse-end': 0.6,
      'epi-exact': 0.7,
      'epi-overdue': 0.3,
      'session-start': 0.8,
      'session-pause': 0.3,
      'session-resume': 0.4,
      'session-end': 1.0,
    };

    const volumes = {
      cycle: 0.3,
      epinephrine: 0.4,
      'pulse-check': 0.5,
      metronome: 0.1,
      'cycle-warning': 0.3,
      'cycle-end': 0.6,
      'pulse-start': 0.5,
      'pulse-countdown': 0.4,
      'pulse-end': 0.5,
      'epi-exact': 0.7,
      'epi-overdue': 0.8,
      'session-start': 0.4,
      'session-pause': 0.2,
      'session-resume': 0.3,
      'session-end': 0.5,
    };

    // Para alertas críticos, tocar múltiplos beeps
    if (type === 'epi-overdue') {
      createBeep(frequencies[type], 0.2, volumes[type]);
      setTimeout(() => createBeep(frequencies[type], 0.2, volumes[type]), 300);
      setTimeout(() => createBeep(frequencies[type], 0.2, volumes[type]), 600);
    } else if (type === 'cycle-end') {
      createBeep(frequencies[type], 0.3, volumes[type]);
      setTimeout(() => createBeep(frequencies[type], 0.3, volumes[type]), 400);
    } else if (type === 'epi-exact') {
      createBeep(frequencies[type], 0.2, volumes[type]);
      for (const [delay, duration] of [[250, 0.2], [500, 0.3]]) {
        const timeout = window.setTimeout(() => {
          pendingDoseBeeps.current.delete(timeout);
          createBeep(frequencies[type], duration, volumes[type]);
        }, delay);
        pendingDoseBeeps.current.add(timeout);
      }
    } else {
      createBeep(frequencies[type], durations[type], volumes[type]);
    }
  }, [createBeep]);

  const playMetronome = useCallback(() => {
    playAlert('metronome');
  }, [playAlert]);

  return {
    playAlert,
    playMetronome,
    cancelPendingDoseBeeps,
  };
};
