
import React, { useState, useEffect } from 'react';
import { useACLSTimer } from '@/hooks/useACLSTimer';
import { useMedications } from '@/hooks/useMedications';
import { useAudio } from '@/hooks/useAudio';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useAIReport } from '@/hooks/useAIReport';
import { TimerDisplay } from './TimerDisplay';
import { ControlButtons } from './ControlButtons';
import { PulseCheckAlert } from './PulseCheckAlert';
import { MedicationPanel } from './MedicationPanel';
import { ActionLog } from './ActionLog';
import { ChecklistPanel } from './ChecklistPanel';
import { ArrestTypeSelector } from './ArrestTypeSelector';
import { SessionSummary } from './SessionSummary';
import { ReportActions } from './ReportActions';
import { ReportPanel } from './ReportPanel';

export const ACLSTimer: React.FC = () => {
  const timer = useACLSTimer();
  const medications = useMedications();
  const { playAlert, playMetronome } = useAudio();
  const { toggleWakeLock, isActive: wakeLockActive, isSupported } = useWakeLock();
  const aiReport = useAIReport();
  
  const [arrestType, setArrestType] = useState('');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [heartBeat, setHeartBeat] = useState(false);

  // Wake lock management - activate immediately when app opens
  useEffect(() => {
    toggleWakeLock(true);
  }, [toggleWakeLock]);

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

  const handleSelectArrestType = (type: string) => {
    setArrestType(type);
    timer.startTimer();
  };

  const handleReset = () => {
    timer.resetTimer();
    medications.clearAll();
    aiReport.clearReport();
    setArrestType('');
    setCheckedItems({});
    setMetronomeActive(false);
  };

  const handleGenerateReport = () => {
    const reportData = {
      arrestType,
      startTime: timer.startTime,
      endTime: timer.endTime,
      totalSeconds: timer.totalSeconds,
      completedCycles: timer.completedCycles,
      outcome: timer.outcome,
      outcomeTime: timer.outcomeTime,
      medications: medications.medications,
      shockLog: medications.shockLog,
      checkedItems,
    };
    
    aiReport.generateReport(reportData, timer.formatTime);
  };

  const toggleCheck = (item: string) => {
    setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const epinephrineCountdown = medications.getEpinephrineCountdown(timer.totalSeconds);
  const isEpinephrineUrgent = medications.isEpinephrineUrgent(timer.totalSeconds);
  const medicationCounts = medications.getMedicationCounts();
  const { defibrillations, cardioversions } = medications.getShockCounts();

  // Verificar se há dados suficientes para gerar relatório
  const hasReportData = timer.totalSeconds > 0 || medications.medications.length > 0 || medications.shockLog.length > 0;

  return (
    <>
      <div className={`min-h-screen bg-background text-foreground p-4 transition-all duration-300 ${
        timer.isCycleEndingWarning ? 'animate-pulse' : ''
      }`}>
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-primary">ACLS Timer Pro</h1>
          <p className="text-sm text-muted-foreground">Dr. Matheus Fachini Nascimento</p>
          <div className="flex items-center justify-center gap-2 text-xs">
            {isSupported ? (
              wakeLockActive ? (
                <span className="text-success flex items-center gap-1">
                  🔒 Tela sempre ligada
                </span>
              ) : (
                <span className="text-destructive flex items-center gap-1">
                  ⚠️ Tela pode desligar
                </span>
              )
            ) : (
              <span className="text-muted-foreground">Wake Lock não suportado</span>
            )}
          </div>
        </div>

        {/* Arrest Type Selection */}
        {!arrestType && (
          <ArrestTypeSelector onSelectArrestType={handleSelectArrestType} />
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

        {/* Report Actions */}
        <ReportActions
          hasData={hasReportData}
          hasReport={!!aiReport.report}
          isGenerating={aiReport.isGenerating}
          onGenerateReport={handleGenerateReport}
          onShowReport={() => aiReport.setShowReportPanel(true)}
          onCopy={aiReport.copyToClipboard}
          onDownload={aiReport.downloadReport}
          onShareWhatsApp={aiReport.shareViaWhatsApp}
          reportPreview={aiReport.report}
        />
      </div>

      {/* Report Modal */}
      <ReportPanel
        isOpen={aiReport.showReportPanel}
        onClose={() => aiReport.setShowReportPanel(false)}
        report={aiReport.report}
        isGenerating={aiReport.isGenerating}
        onDownload={aiReport.downloadReport}
        onCopy={aiReport.copyToClipboard}
        onShareWhatsApp={aiReport.shareViaWhatsApp}
        onShareEmail={aiReport.shareViaEmail}
      />
    </>
  );
};
