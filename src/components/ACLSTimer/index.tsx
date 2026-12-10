
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useACLSTimer } from '@/hooks/useACLSTimer';
import type { PCROutcome } from '@/hooks/useACLSTimer';
import { useMedications } from '@/hooks/useMedications';
import { useAudio } from '@/hooks/useAudio';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useAIReport } from '@/hooks/useAIReport';
import { TimerDisplay } from './TimerDisplay';
import { ControlButtons } from './ControlButtons';
import { PulseCheckAlert } from './PulseCheckAlert';
import { MedicationPanel } from './MedicationPanel';
import { AirwayProceduresPanel } from './AirwayProceduresPanel';
import { ActionLog } from './ActionLog';
import { ChecklistPanel } from './ChecklistPanel';
import { ArrestTypeSelector } from './ArrestTypeSelector';
import { SessionSummary } from './SessionSummary';
import { DebriefPanel } from './DebriefPanel';
import { reviewSession } from '@/utils/debrief';
import { ReportActions } from './ReportActions';
import { ReportPanel } from './ReportPanel';
import { FeedbackDialog } from './FeedbackDialog';
import { useFeedback } from '@/hooks/useFeedback';
import { useTimeline } from '@/hooks/useTimeline';
import { HeartPulse, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ACLSTimer: React.FC = () => {
  const timer = useACLSTimer();
  const sequence = useRef(0);
  const nextSequence = useCallback(() => ++sequence.current, []);
  const medications = useMedications(timer.totalSeconds, timer.isRunning, nextSequence);
  const { playAlert, playMetronome } = useAudio();
  useWakeLock(true);
  const aiReport = useAIReport();
  const feedback = useFeedback();
  
  const [arrestType, setArrestType] = useState('');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const lastCheckAt = useRef(new Map<string, number>());
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [heartBeat, setHeartBeat] = useState(false);
  const timeline = useTimeline(nextSequence);
  const [compressionsHeld, setCompressionsHeld] = useState(false);
  const [teamLeader, setTeamLeader] = useState('');
  const [sessionVersion, setSessionVersion] = useState(0);

  // Metronome effect
  useEffect(() => {
    if (metronomeActive && timer.isRunning && !timer.showPulseCheck) {
      let heartbeatTimeout: ReturnType<typeof setTimeout>;
      const interval = setInterval(() => {
        setHeartBeat(true);
        playMetronome();
        heartbeatTimeout = setTimeout(() => setHeartBeat(false), 545);
      }, Math.floor(60000 / 110));
      
      return () => {
        clearInterval(interval);
        clearTimeout(heartbeatTimeout);
        setHeartBeat(false);
      };
    }
  }, [metronomeActive, timer.isRunning, timer.showPulseCheck, playMetronome]);

  // Carimbos automaticos da linha do tempo: pausa/retomada nas checagens de pulso
  const prevPulseCheck = useRef(false);
  useEffect(() => {
    const was = prevPulseCheck.current;
    prevPulseCheck.current = timer.showPulseCheck;
    if (!timer.isRunning) return;
    if (timer.showPulseCheck && !was) {
      timeline.addEvent('compress_hold', 'Compressões pausadas', timer.totalSeconds, timer.currentCycle, 'checagem de pulso');
    } else if (!timer.showPulseCheck && was) {
      timeline.addEvent('compress_resume', 'Compressões retomadas', timer.totalSeconds, timer.currentCycle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.showPulseCheck, timer.isRunning]);

  const epinephrineCountdown = medications.getEpinephrineCountdown(timer.totalSeconds);

  // Audio alerts
  useEffect(() => {
    if (timer.isRunning && timer.totalSeconds > 0) {
      if (epinephrineCountdown <= 30 && epinephrineCountdown > 0) {
        playAlert('epinephrine');
      }
    }
  }, [timer.totalSeconds, timer.isRunning, epinephrineCountdown, playAlert]);

  const handleAddMedication = (name: string) => {
    medications.addMedication(name, timer.totalSeconds);
  };

  const handleAddShock = (type: 'Desfibrilação' | 'Cardioversão') => {
    medications.addShock(type, timer.totalSeconds, timer.currentCycle);
  };

  const handleReset = () => {
    timer.resetTimer();
    medications.clearAll();
    aiReport.clearReport();
    setArrestType('');
    setCheckedItems({});
    lastCheckAt.current.clear();
    setMetronomeActive(false);
    setCompressionsHeld(false);
    setTeamLeader('');
    setSessionVersion(version => version + 1);
    timeline.clearEvents();
  };

  const handleStart = () => {
    if (timer.endTime) handleReset();
    timer.startTimer();
  };

  const handleSelectArrestType = (type: string) => {
    const wasRunning = timer.isRunning;
    if (!timer.isRunning) handleStart();
    setArrestType(type);
    if (wasRunning) {
      timeline.addEvent('rhythm', `Ritmo: ${type}`, timer.totalSeconds, timer.currentCycle, timer.showPulseCheck ? 'na checagem de pulso' : undefined);
    }
  };

  const handleToggleCompressions = () => {
    if (!timer.isRunning) return;
    const next = !compressionsHeld;
    setCompressionsHeld(next);
    timeline.addEvent(next ? 'compress_hold' : 'compress_resume', next ? 'Compressões pausadas' : 'Compressões retomadas', timer.totalSeconds, timer.currentCycle, 'registro manual');
  };

  const handleStop = (outcome?: PCROutcome) => {
    if (!timer.stopTimer(outcome)) return;
    medications.cancelPendingBeeps();
    if (outcome === 'RCE') timeline.addEvent('outcome', 'Desfecho: retorno da circulação espontânea (RCE)', timer.totalSeconds, timer.currentCycle);
    if (outcome === 'OBITO') timeline.addEvent('outcome', 'Desfecho: óbito', timer.totalSeconds, timer.currentCycle);
    timeline.addEvent('outcome', 'Atendimento encerrado', timer.totalSeconds, timer.currentCycle);
    setCompressionsHeld(false);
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
    const now = performance.now();
    const last = lastCheckAt.current.get(item);
    if (last !== undefined && now - last < 800) return;
    lastCheckAt.current.set(item, now);
    setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const lastDoseTimes: Record<string, number> = {};
  for (const med of medications.medications) {
    lastDoseTimes[med.name] = Math.max(lastDoseTimes[med.name] ?? 0, med.totalTime);
  }

  const isEpinephrineUrgent = medications.isEpinephrineUrgent(timer.totalSeconds);
  const medicationCounts = medications.getMedicationCounts();
  const { defibrillations, cardioversions } = medications.getShockCounts();

  // Verificar se há dados suficientes para gerar relatório
  const hasReportData = timer.totalSeconds > 0 || medications.medications.length > 0 || medications.shockLog.length > 0;

  return (
    <>
      <div className={`mx-auto min-h-screen w-full max-w-[440px] bg-background text-foreground md:max-w-3xl md:px-6 lg:max-w-[1280px] lg:px-8 motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none safe-area-pb ${
        timer.isCycleEndingWarning ? 'motion-safe:animate-pulse' : ''
      }`}>
        <header className="mx-4 flex items-center gap-3 border-b border-border py-3 md:mx-0 md:py-4">
          <div aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border bg-card">
            <HeartPulse className="h-6 w-6 text-[#ff5b6e]" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold leading-tight tracking-tight">Code <span className="text-[#ff5b6e]">Red</span></h1>
            <p className="text-xs text-muted-foreground">Dr. Matheus Fachini Nascimento · CRM-SP 195960</p>
          </div>
          <Button
            onClick={feedback.openDialog}
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-full border border-border bg-card text-muted-foreground"
            aria-label="Enviar feedback"
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </header>

        <div className="contents md:flex md:flex-col md:gap-4 md:py-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:py-6">
          <div className="contents md:grid md:grid-cols-12 md:items-start md:gap-4 lg:col-span-7 lg:flex lg:flex-col lg:items-stretch lg:rounded-xl lg:border lg:border-border lg:p-5">
            <div className="flex flex-col gap-3 px-4 py-3 md:col-span-5 md:min-w-0 md:p-0 lg:gap-4 md:[&_.rounded-full.relative]:size-[216px] lg:[&_.rounded-full.relative]:size-[240px] md:[&_.relative>svg]:size-[204px] lg:[&_.relative>svg]:size-[228px]">
              {!arrestType && (
                <ArrestTypeSelector onSelectArrestType={handleSelectArrestType} />
              )}
              {arrestType && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-sm font-medium">
                    <HeartPulse aria-hidden="true" className="h-4 w-4 text-[#ff5b6e]" />
                    TIPO DE PARADA:
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#ff5b6e] bg-[#381b23] px-3 py-1 text-xs font-semibold text-[#ffd9df]">
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff5b6e]" />
                    {arrestType}
                  </span>
                </div>
              )}
              <PulseCheckAlert open={timer.showPulseCheck} pulseCheckSeconds={timer.pulseCheckSeconds} />
              {timer.isRunning && (
                <div className="rounded-md border border-[#6b5320] bg-[#2b2210] px-3 py-2" role="status">
                  <span className="block text-xs font-medium leading-snug text-[#f2d9a4]">
                    {lastDoseTimes['Epinefrina'] !== undefined
                      ? `Última adrenalina há ${timer.formatTime(Math.max(0, timer.totalSeconds - lastDoseTimes['Epinefrina']))} · padrão 3 a 5 min (registre no botão ADRENA)`
                      : 'Adrenalina: nenhuma dose registrada · padrão 1 mg a cada 3 a 5 min'}
                  </span>
                </div>
              )}              <TimerDisplay
                totalSeconds={timer.totalSeconds}
                currentCycle={timer.currentCycle}
                completedCycles={timer.completedCycles}
                remainingCycleTime={timer.getRemainingCycleTime()}
                epinephrineCountdown={epinephrineCountdown}
                formatTime={timer.formatTime}
                isCycleEndingWarning={timer.isCycleEndingWarning}
                isCycleEndingCritical={timer.isCycleEndingCritical}
                isEpinephrineUrgent={isEpinephrineUrgent}
                metronomeActive={metronomeActive}
                heartBeat={heartBeat}
                compressionGuide={timer.isRunning && !timer.showPulseCheck}
              />
            </div>

            {/* Control Panel - Professional */}
            <div className="px-4 mb-4 md:col-span-7 md:m-0 md:min-w-0 md:p-0">
              <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
                <ControlButtons
                  isRunning={timer.isRunning}
                  canStop={timer.startTime !== null && timer.endTime === null}
                  showPulseCheck={timer.showPulseCheck}
                  metronomeActive={metronomeActive}
                  epinephrineCount={medications.getEpinephrineCount()}
                  defibrillationCount={defibrillations}
                  cardioversionCount={cardioversions}
                  isEpinephrineUrgent={isEpinephrineUrgent}
                  isCycleEndingCritical={timer.isCycleEndingCritical}
                  onStart={handleStart}
                  onPause={timer.pauseTimer}
                  onStop={handleStop}
                  onReset={handleReset}
                  onPulseCheck={timer.startPulseCheck}
                  onEpinephrine={() => handleAddMedication('Epinefrina')}
                  onDefibrillation={() => handleAddShock('Desfibrilação')}
                  onCardioversion={() => handleAddShock('Cardioversão')}
                  onToggleMetronome={() => setMetronomeActive(!metronomeActive)}
                  compressionsHeld={compressionsHeld}
                  onToggleCompressions={handleToggleCompressions}
                />
              </div>
            </div>

            {/* Via aerea e procedimentos */}
            <div className="px-4 mb-4 md:col-span-full md:m-0 md:p-0">
              <AirwayProceduresPanel
                key={sessionVersion}
                isRunning={timer.isRunning}
                teamLeader={teamLeader}
                onLogAirway={(label) => timeline.addEvent('airway', `Via aérea: ${label}`, timer.totalSeconds, timer.currentCycle)}
                onLogProcedure={(label) => timeline.addEvent('procedure', `Procedimento: ${label}`, timer.totalSeconds, timer.currentCycle)}
                onSetTeamLeader={(name) => {
                  setTeamLeader(name);
                  timeline.addEvent('team', `Líder da equipe: ${name}`, timer.totalSeconds, timer.currentCycle);
                }}
              />
            </div>

            {/* Medication Panel */}
            <div className="px-4 mb-4 md:col-span-full md:m-0 md:p-0">
              <MedicationPanel
                isRunning={timer.isRunning}
                medicationCounts={medicationCounts}
                lastDoseTimes={lastDoseTimes}
                totalSeconds={timer.totalSeconds}
                formatTime={timer.formatTime}
                onAddMedication={handleAddMedication}
              />
            </div>
          </div>
          <div className="contents md:flex md:min-w-0 md:flex-col md:gap-4 lg:col-span-5">
            {/* Action Log */}
            {(medications.medications.length > 0 || medications.shockLog.length > 0 || timeline.events.length > 0) && (
              <div className="px-4 mb-4 md:m-0 md:px-0">
                <ActionLog
                  medications={medications.medications}
                  shockLog={medications.shockLog}
                  events={timeline.events}
                  formatTime={timer.formatTime}
                />
              </div>
            )}

            {/* Checklist */}
            <div className="px-4 mb-4 md:m-0 md:px-0">
              <ChecklistPanel
                checkedItems={checkedItems}
                onToggleCheck={toggleCheck}
              />
            </div>

            {/* Revisao do atendimento (apos encerrar) */}
            {timer.endTime && hasReportData && (
              <div className="px-4 mb-4 md:m-0 md:px-0">
                <DebriefPanel
                  findings={reviewSession({
                    arrestType,
                    totalSeconds: timer.totalSeconds,
                    medications: medications.medications,
                    shockLog: medications.shockLog,
                    events: timeline.events,
                  })}
                />
              </div>
            )}

            {/* Session Summary */}
            <div className="px-4 mb-4 md:m-0 md:px-0">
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
            <div className="px-4 mb-6 md:m-0 md:px-0">
              <ReportActions
                hasData={hasReportData}
                hasReport={!!aiReport.report}
                hasGeneratedReport={!!aiReport.generatedAt}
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
        </div>

      </div>

      {/* Report Modal */}
      <ReportPanel
        key={sessionVersion}
        onExportPdf={async (patient, physician, crm) => {
          const { buildSessionPdf } = await import('@/utils/pdfReport');
          const doc = buildSessionPdf({
            arrestType,
            startTime: timer.startTime,
            endTime: timer.endTime,
            totalSeconds: timer.totalSeconds,
            completedCycles: timer.completedCycles,
            outcome: timer.outcome,
            outcomeTime: timer.outcomeTime,
            teamLeader,
            medications: medications.medications,
            shockLog: medications.shockLog,
            timeline: [
              ...medications.medications.map(m => ({ time: m.time, totalTime: m.totalTime, label: `Medicação: ${m.name}` })),
              ...medications.shockLog.map(sh => ({ time: sh.time, totalTime: sh.totalTime, cycle: sh.cycle, label: sh.type })),
              ...timeline.events.map(ev => ({ time: ev.time, totalTime: ev.totalTime, cycle: ev.cycle, label: ev.label, detail: ev.detail })),
            ].sort((a, b) => a.time.getTime() - b.time.getTime()),
            findings: reviewSession({
              arrestType,
              totalSeconds: timer.totalSeconds,
              medications: medications.medications,
              shockLog: medications.shockLog,
              events: timeline.events,
            }),
            checkedItems,
            patient,
            physician,
            crm,
          });
          doc.save(`Code_Red_PCR_${new Date().toISOString().slice(0, 10)}.pdf`);
        }}
        isOpen={aiReport.showReportPanel}
        onClose={() => aiReport.setShowReportPanel(false)}
        report={aiReport.report}
        generatedAt={aiReport.generatedAt}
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
        onSendEmail={feedback.sendFeedbackByEmail}
      />
    </>
  );
};
