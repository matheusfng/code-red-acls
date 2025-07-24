import { useCallback, useRef, useEffect } from 'react';

interface AudioHookReturn {
  playAlert: (type: 'cycle' | 'epinephrine' | 'pulse-check' | 'metronome') => void;
  playMetronome: () => void;
}

export const useAudio = (): AudioHookReturn => {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize audio context on first user interaction
    const initAudioContext = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };

    document.addEventListener('click', initAudioContext, { once: true });
    document.addEventListener('touchstart', initAudioContext, { once: true });

    return () => {
      document.removeEventListener('click', initAudioContext);
      document.removeEventListener('touchstart', initAudioContext);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const createBeep = useCallback((frequency: number, duration: number, volume: number = 0.3) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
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

  const playAlert = useCallback((type: 'cycle' | 'epinephrine' | 'pulse-check' | 'metronome') => {
    const frequencies = {
      cycle: 800,
      epinephrine: 1000,
      'pulse-check': 600,
      metronome: 1200,
    };

    const durations = {
      cycle: 0.5,
      epinephrine: 0.5,
      'pulse-check': 0.5,
      metronome: 0.1,
    };

    const volumes = {
      cycle: 0.3,
      epinephrine: 0.4,
      'pulse-check': 0.5,
      metronome: 0.1,
    };

    createBeep(frequencies[type], durations[type], volumes[type]);
  }, [createBeep]);

  const playMetronome = useCallback(() => {
    playAlert('metronome');
  }, [playAlert]);

  return {
    playAlert,
    playMetronome,
  };
};