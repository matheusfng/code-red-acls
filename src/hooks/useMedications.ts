import { useState, useCallback, useEffect } from 'react';
import { useAudio } from './useAudio';

export interface Medication {
  id: string;
  name: string;
  time: Date;
  totalTime: number;
}

export interface Shock {
  id: string;
  type: 'Desfibrilação' | 'Cardioversão';
  time: Date;
  totalTime: number;
  cycle: number;
}

export const useMedications = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [shockLog, setShockLog] = useState<Shock[]>([]);
  const [lastEpinephrine, setLastEpinephrine] = useState(0);
  const { playAlert } = useAudio();

  const addMedication = useCallback((name: string, totalTime: number) => {
    const medication: Medication = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      time: new Date(),
      totalTime,
    };

    setMedications(prev => [...prev, medication]);

    if (name === 'Epinefrina') {
      setLastEpinephrine(totalTime);
      playAlert('epi-exact');
    }
  }, [playAlert]);

  const addShock = useCallback((type: 'Desfibrilação' | 'Cardioversão', totalTime: number, cycle: number) => {
    const shock: Shock = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      time: new Date(),
      totalTime,
      cycle,
    };

    setShockLog(prev => [...prev, shock]);
  }, []);

  const getEpinephrineCountdown = useCallback((currentTime: number) => {
    const timeSinceLastEpi = currentTime - lastEpinephrine;
    const remaining = 180 - timeSinceLastEpi;
    return remaining > 0 ? remaining : 0;
  }, [lastEpinephrine]);

  const getEpinephrineCount = useCallback(() => {
    return medications.filter(med => med.name === 'Epinefrina').length;
  }, [medications]);

  const getMedicationCounts = useCallback(() => {
    return medications.reduce((counts, med) => {
      counts[med.name] = (counts[med.name] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
  }, [medications]);

  const getShockCounts = useCallback(() => {
    const defibrillations = shockLog.filter(shock => shock.type === 'Desfibrilação').length;
    const cardioversions = shockLog.filter(shock => shock.type === 'Cardioversão').length;
    return { defibrillations, cardioversions };
  }, [shockLog]);

  const clearAll = useCallback(() => {
    setMedications([]);
    setShockLog([]);
    setLastEpinephrine(0);
  }, []);

  const isEpinephrineUrgent = useCallback((currentTime: number) => {
    const countdown = getEpinephrineCountdown(currentTime);
    return countdown <= 30 && countdown > 0;
  }, [getEpinephrineCountdown]);

  // Alertas de epinefrina atrasada
  useEffect(() => {
    const checkOverdueEpinephrine = setInterval(() => {
      if (lastEpinephrine > 0) {
        const timeSinceLastEpi = Date.now() / 1000 - lastEpinephrine;
        if (timeSinceLastEpi > 180 && timeSinceLastEpi < 300) { // Entre 3-5 min
          playAlert('epi-overdue');
        }
      }
    }, 30000); // Verificar a cada 30s

    return () => clearInterval(checkOverdueEpinephrine);
  }, [lastEpinephrine, playAlert]);

  return {
    medications,
    shockLog,
    lastEpinephrine,
    addMedication,
    addShock,
    getEpinephrineCountdown,
    getEpinephrineCount,
    getMedicationCounts,
    getShockCounts,
    clearAll,
    isEpinephrineUrgent,
  };
};