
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
import { FeedbackDialog } from './FeedbackDialog';
import { useFeedback } from '@/hooks/useFeedback';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ACLSTimer: React.FC = () => {
  const timer = useACLSTimer();
  const medications = useMedications();
  const { playAlert, playMetronome } = useAudio();
  const { toggleWakeLock, isActive: wakeLockActive, isSupported } = useWakeLock();
  const aiReport = useAIReport();
  const feedback = useFeedback();
  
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
        setTimeout(() => setHeartBeat(false), 545);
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
      <div className={`min-h-screen bg-gradient-to-b from-background via-background to-card text-foreground transition-all duration-300 safe-area-pb ${
        timer.isCycleEndingWarning ? 'animate-pulse' : ''
      }`}>
        {/* Header - Professional */}
        <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-bold text-primary tracking-tight">ACLS Timer Pro</h1>
              <p className="text-[10px] md:text-xs text-muted-foreground/80">Dr. Matheus Fachini Nascimento</p>
            </div>
            <Button
              onClick={feedback.openDialog}
              variant="ghost"
              size="icon"
              className="flex-shrink-0 ml-2 hover:bg-primary/10 transition-colors"
              aria-label="Enviar feedback"
            >
              <MessageCircle className="h-5 w-5 text-primary" />
            </Button>
          </div>
        </div>

        {/* Arrest Type Selection */}
        {!arrestType && (
          <div className="px-4">
            <ArrestTypeSelector onSelectArrestType={handleSelectArrestType} />
          </div>
        )}

        {/* Arrest Type Display - Professional */}
        {arrestType && (
          <div className="mx-4 mb-4 text-center p-4 bg-gradient-to-r from-warning/20 to-warning/10 border border-warning/40 rounded-xl shadow-lg backdrop-blur-sm">
            <span className="text-warning font-bold text-sm md:text-base tracking-wide">TIPO DE PARADA: {arrestType}</span>
          </div>
        )}

        {/* Pulse Check Alert */}
        {timer.showPulseCheck && (
          <div className="px-4 mb-4">
            <PulseCheckAlert pulseCheckSeconds={timer.pulseCheckSeconds} />
          </div>
        )}

        {/* Timer Display */}
        <div className="px-4 mb-4">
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
        </div>

        {/* Control Panel - Professional */}
        <div className="px-4 mb-4">
          <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl p-4 shadow-xl">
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
          </div>
        </div>

        {/* Medication Panel */}
        <div className="px-4 mb-4">
          <MedicationPanel
            isRunning={timer.isRunning}
            medicationCounts={medicationCounts}
            onAddMedication={handleAddMedication}
          />
        </div>

        {/* Action Log */}
        {(medications.medications.length > 0 || medications.shockLog.length > 0) && (
          <div className="px-4 mb-4">
            <ActionLog
              medications={medications.medications}
              shockLog={medications.shockLog}
              formatTime={timer.formatTime}
            />
          </div>
        )}

        {/* Checklist */}
        <div className="px-4 mb-4">
          <ChecklistPanel
            checkedItems={checkedItems}
            onToggleCheck={toggleCheck}
          />
        </div>

        {/* Session Summary */}
        <div className="px-4 mb-4">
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

        {/* Report Actions */}
        <div className="px-4 mb-6">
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
      
      <FeedbackDialog 
        isOpen={feedback.isOpen}
        onClose={feedback.closeDialog}
        onSend={feedback.sendFeedback}
      />
    </>
  );
};
