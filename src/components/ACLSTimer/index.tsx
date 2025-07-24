import React, { useState, useEffect } from 'react';
import { useACLSTimer } from '@/hooks/useACLSTimer';
import { useMedications } from '@/hooks/useMedications';
import { useAudio } from '@/hooks/useAudio';
import { useWakeLock } from '@/hooks/useWakeLock';
import { TimerDisplay } from './TimerDisplay';
import { ControlButtons } from './ControlButtons';
import { PulseCheckAlert } from './PulseCheckAlert';
import { MedicationPanel } from './MedicationPanel';
import { ActionLog } from './ActionLog';
import { ChecklistPanel } from './ChecklistPanel';
import { ArrestTypeSelector } from './ArrestTypeSelector';
import { SessionSummary } from './SessionSummary';

export const ACLSTimer: React.FC = () => {
  const timer = useACLSTimer();
  const medications = useMedications();
  const { playAlert, playMetronome } = useAudio();
  const { toggleWakeLock, isActive: wakeLockActive } = useWakeLock();
  
  const [arrestType, setArrestType] = useState('');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [heartBeat, setHeartBeat] = useState(false);

  // Wake lock management
  useEffect(() => {
    toggleWakeLock(timer.isRunning);
  }, [timer.isRunning, toggleWakeLock]);

  // Metronome effect
  useEffect(() => {
    if (metronomeActive && timer.isRunning && !timer.showPulseCheck) {
      const interval = setInterval(() => {
        setHeartBeat(true);
        playMetronome();
        setTimeout(() => setHeartBeat(false), 300);
      }, Math.floor(60000 / 110));
      
      return () => clearInterval(interval);
    }
  }, [metronomeActive, timer.isRunning, timer.showPulseCheck, playMetronome]);

  // Audio alerts
  useEffect(() => {
    if (timer.isRunning && timer.totalSeconds > 0) {
      const epinephrineCountdown = medications.getEpinephrineCountdown(timer.totalSeconds);
      if (epinephrineCountdown <= 30 && epinephrineCountdown > 0) {
        playAlert('epinephrine');
      }
    }
  }, [timer.totalSeconds, timer.isRunning, medications, playAlert]);

  const handleAddMedication = (name: string) => {
    medications.addMedication(name, timer.totalSeconds);
  };

  const handleAddShock = (type: 'Desfibrilação' | 'Cardioversão') => {
    medications.addShock(type, timer.totalSeconds, timer.currentCycle);
  };

  const handleReset = () => {
    timer.resetTimer();
    medications.clearAll();
    setArrestType('');
    setCheckedItems({});
    setMetronomeActive(false);
  };

  const toggleCheck = (item: string) => {
    setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const epinephrineCountdown = medications.getEpinephrineCountdown(timer.totalSeconds);
  const isEpinephrineUrgent = medications.isEpinephrineUrgent(timer.totalSeconds);
  const medicationCounts = medications.getMedicationCounts();
  const { defibrillations, cardioversions } = medications.getShockCounts();

  return (
    <div className={`min-h-screen bg-background text-foreground p-4 transition-all duration-300 ${
      timer.isCycleEndingWarning ? 'animate-pulse' : ''
    }`}>
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-primary">ACLS Timer Pro</h1>
        <p className="text-sm text-muted-foreground">Dr. Matheus Fachini Nascimento</p>
        {wakeLockActive && <p className="text-xs text-success">🔒 Tela Bloqueada</p>}
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Arrest Type Selection */}
        {!arrestType && !timer.isRunning && (
          <ArrestTypeSelector onSelectArrestType={setArrestType} />
        )}

        {/* Arrest Type Display */}
        {arrestType && (
          <div className="text-center p-3 bg-warning/20 border border-warning/30 rounded-lg">
            <span className="text-warning font-bold">Parada: {arrestType}</span>
          </div>
        )}

        {/* Pulse Check Alert */}
        {timer.showPulseCheck && (
          <PulseCheckAlert pulseCheckSeconds={timer.pulseCheckSeconds} />
        )}

        {/* Timer Display */}
        <TimerDisplay
          totalSeconds={timer.totalSeconds}
          currentCycle={timer.currentCycle}
          completedCycles={timer.completedCycles}
          remainingCycleTime={timer.getRemainingCycleTime()}
          epinephrineCountdown={epinephrineCountdown}
          formatTime={timer.formatTime}
          isCycleEndingWarning={timer.isCycleEndingWarning}
          isEpinephrineUrgent={isEpinephrineUrgent}
          metronomeActive={metronomeActive}
          heartBeat={heartBeat}
        />

        {/* Control Buttons */}
        <ControlButtons
          isRunning={timer.isRunning}
          showPulseCheck={timer.showPulseCheck}
          metronomeActive={metronomeActive}
          epinephrineCount={medications.getEpinephrineCount()}
          defibrillationCount={defibrillations}
          cardioversionCount={cardioversions}
          isEpinephrineUrgent={isEpinephrineUrgent}
          onStart={timer.startTimer}
          onPause={timer.pauseTimer}
          onStop={timer.stopTimer}
          onReset={handleReset}
          onPulseCheck={timer.startPulseCheck}
          onEpinephrine={() => handleAddMedication('Epinefrina')}
          onDefibrillation={() => handleAddShock('Desfibrilação')}
          onCardioversion={() => handleAddShock('Cardioversão')}
          onToggleMetronome={() => setMetronomeActive(!metronomeActive)}
        />

        {/* Medication Panel */}
        <MedicationPanel
          isRunning={timer.isRunning}
          medicationCounts={medicationCounts}
          onAddMedication={handleAddMedication}
        />

        {/* Action Log */}
        {(medications.medications.length > 0 || medications.shockLog.length > 0) && (
          <ActionLog
            medications={medications.medications}
            shockLog={medications.shockLog}
            formatTime={timer.formatTime}
          />
        )}

        {/* Checklist */}
        <ChecklistPanel
          checkedItems={checkedItems}
          onToggleCheck={toggleCheck}
        />

        {/* Session Summary */}
        <SessionSummary
          arrestType={arrestType}
          startTime={timer.startTime}
          endTime={timer.endTime}
          totalSeconds={timer.totalSeconds}
          completedCycles={timer.completedCycles}
          epinephrineCount={medications.getEpinephrineCount()}
          totalShocks={defibrillations + cardioversions}
          formatTime={timer.formatTime}
        />
      </div>
    </div>
  );
};