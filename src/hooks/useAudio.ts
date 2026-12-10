import { useCallback, useRef, useLayoutEffect } from 'react';

interface AudioHookReturn {
  playAlert: (type: 'cycle' | 'epinephrine' | 'pulse-check' | 'metronome' | 'cycle-warning' | 'cycle-end' | 'pulse-start' | 'pulse-countdown' | 'pulse-end' | 'epi-exact' | 'epi-overdue' | 'session-start' | 'session-pause' | 'session-resume' | 'session-end') => void;
  playMetronome: () => void;
  cancelPendingBeeps: () => void;
}

export const useAudio = (): AudioHookReturn => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const pendingBeeps = useRef(new Set<number>());

  const cancelPendingBeeps = useCallback(() => {
    for (const timeout of pendingBeeps.current) {
      window.clearTimeout(timeout);
    }
    pendingBeeps.current.clear();
  }, []);

  useLayoutEffect(() => {
    // Initialize audio context on first user interaction
    const initAudioContext = () => {
      if (!audioContextRef.current) {
        try {
          const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioContextCtor) audioContextRef.current = new AudioContextCtor();
        } catch (error) {
          console.warn('Audio not available:', error);
        }
      }
    };

    document.addEventListener('click', initAudioContext, { once: true });
    document.addEventListener('touchstart', initAudioContext, { once: true });

    return () => {
      cancelPendingBeeps();
      document.removeEventListener('click', initAudioContext);
      document.removeEventListener('touchstart', initAudioContext);
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(error => {
          console.warn('Could not close audio context:', error);
        });
        audioContextRef.current = null;
      }
    };
  }, [cancelPendingBeeps]);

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

    const beep = (duration: number) => createBeep(frequencies[type], duration, volumes[type]);
    const scheduleBeep = (delay: number, duration: number) => {
      const timeout = window.setTimeout(() => {
        pendingBeeps.current.delete(timeout);
        beep(duration);
      }, delay);
      pendingBeeps.current.add(timeout);
    };

    // Para alertas críticos, tocar múltiplos beeps
    if (type === 'epi-overdue') {
      beep(0.2);
      scheduleBeep(300, 0.2);
      scheduleBeep(600, 0.2);
    } else if (type === 'cycle-end') {
      beep(0.3);
      scheduleBeep(400, 0.3);
    } else if (type === 'epi-exact') {
      beep(0.2);
      scheduleBeep(250, 0.2);
      scheduleBeep(500, 0.3);
    } else {
      beep(durations[type]);
    }
  }, [createBeep]);

  const playMetronome = useCallback(() => {
    playAlert('metronome');
  }, [playAlert]);

  return {
    playAlert,
    playMetronome,
    cancelPendingBeeps,
  };
};
