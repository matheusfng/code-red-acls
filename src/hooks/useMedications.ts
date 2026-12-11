import { useState, useCallback, useLayoutEffect, useRef } from 'react';
import { useAudio } from './useAudio';

// Temporizador de lembrete do app, separado da faixa clínica usada na revisão.
const EPINEPHRINE_REMINDER_SECONDS = 4 * 60;
const EPINEPHRINE_LATE_ALERT_LIMIT_SECONDS = 5 * 60;

export interface Medication {
  id: string;
  sequence: number;
  name: string;
  time: Date;
  totalTime: number;
}

export interface Shock {
  id: string;
  sequence: number;
  type: 'Desfibrilação' | 'Cardioversão';
  time: Date;
  totalTime: number;
  cycle: number;
}

export const useMedications = (currentTime: number, isRunning: boolean, nextSequence: () => number, restored?: { medications: Medication[]; shockLog: Shock[] }) => {
  const [medications, setMedications] = useState<Medication[]>(() => restored?.medications ?? []);
  const [shockLog, setShockLog] = useState<Shock[]>(() => restored?.shockLog ?? []);
  const [lastEpinephrine, setLastEpinephrine] = useState<number | null>(() => restored?.medications.filter(med => med.name === 'Epinefrina').at(-1)?.totalTime ?? null);
  const lastOverdueAlert = useRef<number | null>(null);
  const lastMedicationAt = useRef(new Map<string, number>());
  const lastShockAt = useRef(new Map<Shock['type'], number>());
  const { playAlert, cancelPendingBeeps } = useAudio();

  const addMedication = useCallback((name: string, totalTime: number) => {
    const now = performance.now();
    const lastRecorded = lastMedicationAt.current.get(name);
    if (lastRecorded !== undefined && now - lastRecorded < 800) return;
    lastMedicationAt.current.set(name, now);

    const medication: Medication = {
      id: Math.random().toString(36).substr(2, 9),
      sequence: nextSequence(),
      name,
      time: new Date(),
      totalTime,
    };

    setMedications(prev => [...prev, medication]);

    if (name === 'Epinefrina') {
      setLastEpinephrine(totalTime);
      lastOverdueAlert.current = null;
      playAlert('epi-exact');
    }
  }, [playAlert, nextSequence]);

  const addShock = useCallback((type: 'Desfibrilação' | 'Cardioversão', totalTime: number, cycle: number) => {
    const now = performance.now();
    const lastRecorded = lastShockAt.current.get(type);
    if (lastRecorded !== undefined && now - lastRecorded < 800) return;
    lastShockAt.current.set(type, now);

    const shock: Shock = {
      id: Math.random().toString(36).substr(2, 9),
      sequence: nextSequence(),
      type,
      time: new Date(),
      totalTime,
      cycle,
    };

    setShockLog(prev => [...prev, shock]);
  }, [nextSequence]);

  const getEpinephrineCountdown = useCallback((currentTime: number) => {
    const timeSinceLastEpi = currentTime - (lastEpinephrine ?? 0);
    const remaining = EPINEPHRINE_REMINDER_SECONDS - timeSinceLastEpi;
    return remaining > 0 ? remaining : 0;
  }, [lastEpinephrine]);

  const getEpinephrineCount = useCallback(() => {
    return medications.filter(med => med.name === 'Epinefrina').length;
  }, [medications]);

  const getMedicationCounts = useCallback(() => {
    return medications.reduce((counts, med) => {
      counts[med.name] = (counts[med.name] || 0) + 1;
      return counts;
    }, Object.create(null) as Record<string, number>);
  }, [medications]);

  const getShockCounts = useCallback(() => {
    const defibrillations = shockLog.filter(shock => shock.type === 'Desfibrilação').length;
    const cardioversions = shockLog.filter(shock => shock.type === 'Cardioversão').length;
    return { defibrillations, cardioversions };
  }, [shockLog]);

  const clearAll = useCallback(() => {
    cancelPendingBeeps();
    setMedications([]);
    setShockLog([]);
    setLastEpinephrine(null);
    lastOverdueAlert.current = null;
    lastMedicationAt.current.clear();
    lastShockAt.current.clear();
  }, [cancelPendingBeeps]);

  const isEpinephrineUrgent = useCallback((currentTime: number) => {
    const countdown = getEpinephrineCountdown(currentTime);
    return countdown <= 30 && countdown > 0;
  }, [getEpinephrineCountdown]);

  // Alertas de epinefrina atrasada
  useLayoutEffect(() => {
    if (!isRunning || lastEpinephrine === null) return;
    const elapsed = currentTime - lastEpinephrine;
    if (elapsed > EPINEPHRINE_REMINDER_SECONDS && elapsed < EPINEPHRINE_LATE_ALERT_LIMIT_SECONDS &&
        (lastOverdueAlert.current === null || currentTime - lastOverdueAlert.current >= 30)) {
      lastOverdueAlert.current = currentTime;
      playAlert('epi-overdue');
    }
  }, [currentTime, isRunning, lastEpinephrine, playAlert]);

  return {
    medications,
    shockLog,
    lastEpinephrine,
    addMedication,
    addShock,
    epinephrineReminderSeconds: EPINEPHRINE_REMINDER_SECONDS,
    getEpinephrineCountdown,
    getEpinephrineCount,
    getMedicationCounts,
    getShockCounts,
    clearAll,
    cancelPendingBeeps,
    isEpinephrineUrgent,
  };
};
