
import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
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
import { ClipboardList, HeartPulse, History, MessageCircle, Siren, TestTubeDiagonal } from 'lucide-react';
import { MaterialsTally } from './MaterialsTally';
import { materialsCatalog } from '@/utils/materialCatalog';
import { Button } from '@/components/ui/button';

const pages = [
  { id: 'command', label: 'Comando', Icon: Siren },
  { id: 'timeline', label: 'Linha do Tempo', Icon: History },
  { id: 'materials', label: 'Materiais', Icon: TestTubeDiagonal },
  { id: 'reports', label: 'Relatórios', Icon: ClipboardList },
] as const;

type Page = (typeof pages)[number]['id'];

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
  const [materialCounts, setMaterialCounts] = useState<Record<string, number>>({});

  const [page, setPage] = useState<Page>('command');
  const pageHeading = useRef<HTMLHeadingElement>(null);
  const focusPageHeading = useRef(false);

  useLayoutEffect(() => {
    if (!focusPageHeading.current) return;
    focusPageHeading.current = false;
    pageHeading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  const showCycleNotice = page !== 'command' && timer.isRunning &&
    timer.isCycleEndingCritical && !timer.showPulseCheck;

  // Metronome effect
  useEffect(() => {
    if (metronomeActive && timer.isRunning && !timer.showPulseCheck && !compressionsHeld) {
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
  }, [metronomeActive, timer.isRunning, timer.showPulseCheck, compressionsHeld, playMetronome]);

  // Carimbos automaticos da linha do tempo: pausa/retomada nas checagens de pulso
  const prevPulseCheck = useRef(false);
  useEffect(() => {
    const was = prevPulseCheck.current;
    prevPulseCheck.current = timer.showPulseCheck;
    if (!timer.isRunning) return;
    if (timer.showPulseCheck && !was) {
      timeline.addEvent('compress_hold', 'Alerta de checagem de pulso iniciado', timer.totalSeconds, timer.currentCycle, 'automático; não confirma pausa real');
    } else if (!timer.showPulseCheck && was) {
      timeline.addEvent('compress_resume', 'Alerta de checagem de pulso encerrado', timer.totalSeconds, timer.currentCycle, 'automático; não confirma retomada real');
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
    if (!timer.isRunning) return;
    medications.addMedication(name, timer.getEventClock().totalSeconds);
  };

  const handleAddShock = (type: 'Desfibrilação' | 'Cardioversão') => {
    if (!timer.isRunning) return;
    const clock = timer.getEventClock();
    medications.addShock(type, clock.totalSeconds, clock.currentCycle);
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
    setMaterialCounts({});
    setSessionVersion(version => version + 1);
    timeline.clearEvents();
  };

  const handleStart = () => {
    if (timer.endTime) handleReset();
    feedback.dismissFeedbackNotice();
    timer.startTimer();
  };

  const handleSelectArrestType = (type: string) => {
    const wasRunning = timer.isRunning;
    if (!timer.isRunning) handleStart();
    setArrestType(type);
    if (wasRunning) {
      const clock = timer.getEventClock();
      timeline.addEvent('rhythm', `Ritmo: ${type}`, clock.totalSeconds, clock.currentCycle, timer.showPulseCheck ? 'na checagem de pulso' : undefined);
    } else if (!timer.startTime || timer.endTime) {
      timeline.addEvent('rhythm', 'Início da PCR', 0, 1, `Ritmo inicial selecionado: ${type}`);
    }
  };

  const handleToggleCompressions = () => {
    if (!timer.isRunning) return;
    const next = !compressionsHeld;
    setCompressionsHeld(next);
    const clock = timer.getEventClock();
    timeline.addEvent(next ? 'compress_hold' : 'compress_resume', next ? 'Compressões pausadas' : 'Compressões retomadas', clock.totalSeconds, clock.currentCycle, 'registro manual');
  };

  const handleStop = (outcome?: PCROutcome) => {
    const clock = timer.getEventClock();
    if (!timer.stopTimer(outcome)) return;
    medications.cancelPendingBeeps();
    if (outcome === 'RCE') timeline.addEvent('outcome', 'Desfecho: retorno da circulação espontânea (RCE)', clock.totalSeconds, clock.currentCycle);
    if (outcome === 'OBITO') timeline.addEvent('outcome', 'Desfecho: óbito', clock.totalSeconds, clock.currentCycle);
    timeline.addEvent('outcome', 'Atendimento encerrado', clock.totalSeconds, clock.currentCycle);
    setCompressionsHeld(false);
  };

  const handleAdjustMaterial = (item: string, change: 1 | -1) => {
    if (!timer.endTime || timer.isRunning || (change < 0 && !materialCounts[item])) return;
    setMaterialCounts(previous => ({ ...previous, [item]: Math.max(0, (previous[item] ?? 0) + change) }));
    if (aiReport.report) aiReport.clearReport();
  };

  // Clinical data intentionally remains in memory. Protect against accidental navigation.
  useEffect(() => {
    if (!timer.startTime) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [timer.startTime]);

  // An exported draft must not silently outlive changes to its source records.
  const { clearReport } = aiReport;
  useEffect(() => {
    clearReport();
  }, [clearReport, arrestType, medications.medications, medications.shockLog, timeline.events, checkedItems, materialCounts, timer.endTime, timer.outcome, timer.completedCycles, timer.isRunning]);

  const handleGenerateReport = () => {
    const clock = timer.getEventClock();
    const reportData = {
      arrestType,
      startTime: timer.startTime,
      endTime: timer.endTime,
      totalSeconds: clock.totalSeconds,
      completedCycles: clock.completedCycles,
      outcome: timer.outcome,
      outcomeTime: timer.outcomeTime,
      medications: medications.medications,
      shockLog: medications.shockLog,
      events: timeline.events,
      checkedItems,
      materials: Object.values(materialsCatalog).flat()
        .filter(item => materialCounts[item.id] > 0)
        .map(({ id, name, unit }) => ({ name, unit, count: materialCounts[id] })),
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
  const hasReportData = timer.startTime !== null || medications.medications.length > 0 || medications.shockLog.length > 0;

  return (
    <>
      <div className="code-red-shell code-red-neon mx-auto min-h-screen w-full text-foreground motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none">
        <header className="code-red-header mx-4 flex items-center gap-3 border-b border-border py-3 md:mx-0">
          <div aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border bg-card">
            <HeartPulse className="h-6 w-6 text-[#ff5b6e]" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="code-red-brand text-lg md:text-xl lg:text-2xl font-bold leading-tight tracking-tight">Code <span className="text-[#ff5b6e]">Red</span> PCR</h1>
            <p className="code-red-subtitle hidden md:block">Central de atendimento e registro ACLS</p>
          </div>
          <span className="code-red-live" data-active={timer.isRunning}><span aria-hidden="true" />{timer.isRunning ? "Em curso" : timer.endTime ? "Encerrada" : timer.startTime ? "Pausada" : "Pronto"}</span>
          <Button
            onClick={feedback.openDialog}
            disabled={!!timer.startTime && !timer.endTime}
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-full border border-border bg-card text-muted-foreground"
            aria-label="Enviar feedback"
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
          <nav className="code-red-nav" aria-label="Navegação do Code Red">
            {pages.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={page === id ? 'page' : undefined}
                onClick={() => {
                  if (page === id) return;
                  focusPageHeading.current = true;
                  setPage(id);
                }}
              >
                <Icon aria-hidden="true" size={21} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </header>

        {timer.startTime && <p className="mx-4 my-1 text-xs text-muted-foreground md:mx-0">Registros apenas nesta página. Não recarregue nem feche antes de exportar.</p>}
        <div className="code-red-pulse">
          <div className="sr-only" role="status">
            {showCycleNotice ? 'Fim do ciclo próximo' : null}
          </div>
          {showCycleNotice && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-[#ff5b6e] bg-[#311d25] px-3 py-2 text-sm font-semibold text-[#ffd9df]">
              <span>Restante do ciclo</span>
              <span role="timer" aria-label="Restante do ciclo" aria-live="off" className="font-mono tabular-nums">
                {timer.formatTime(timer.getRemainingCycleTime())}
              </span>
            </div>
          )}
          <PulseCheckAlert open={timer.showPulseCheck} pulseCheckSeconds={timer.pulseCheckSeconds} />
        </div>

        <main data-page={page} className="code-red-view">
          <h2 ref={pageHeading} tabIndex={-1} className={page === 'command' ? 'sr-only' : 'code-red-page-heading'}>
            {pages.find(({ id }) => id === page)?.label}
          </h2>
          <div className="acls-workspace">
            <div hidden={page !== 'command'} className="code-red-command contents">
              <div className="contents md:flex md:min-w-0 md:flex-col md:gap-2">
                <div className="code-red-command-top flex min-w-0 flex-col gap-2 px-4 py-2 md:p-0">
                  <h3 className="code-red-panel-title hidden md:block">Comando da PCR</h3>
                  {!arrestType && (
                    <ArrestTypeSelector onSelectArrestType={handleSelectArrestType} />
                  )}
                  {arrestType && (
                    <div className="code-red-rhythm flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-1.5">
                      <span className="inline-flex items-center gap-2 text-sm font-medium">
                        <HeartPulse aria-hidden="true" className="h-4 w-4 text-[#ff5b6e]" />
                        TIPO DE PARADA:
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#ff5b6e] bg-[#381b23] px-3 py-0.5 text-xs font-semibold text-[#ffd9df]">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff5b6e]" />
                        {arrestType}
                      </span>
                    </div>
                  )}
                  {timer.isRunning && (
                    <div className="code-red-adrenaline-status rounded-md border border-[#6b5320] bg-[#2b2210] px-3 py-1.5" role="status">
                      <span className="block text-xs font-medium leading-snug text-[#f2d9a4]">
                        {lastDoseTimes['Epinefrina'] !== undefined
                          ? `Última adrenalina há ${timer.formatTime(Math.max(0, timer.totalSeconds - lastDoseTimes['Epinefrina']))} · padrão 3 a 5 min (registre no botão ADRENA)`
                          : 'Adrenalina: nenhuma dose registrada · padrão 1 mg a cada 3 a 5 min'}
                      </span>
                    </div>
                  )}
                  <TimerDisplay
                    totalSeconds={timer.totalSeconds}
                    currentCycle={timer.currentCycle}
                    completedCycles={timer.completedCycles}
                    remainingCycleTime={timer.getRemainingCycleTime()}
                    formatTime={timer.formatTime}
                    isCycleEndingWarning={timer.isCycleEndingWarning}
                    isCycleEndingCritical={timer.isCycleEndingCritical}
                    metronomeActive={metronomeActive}
                    arrestType={arrestType}
                    heartBeat={heartBeat}
                    compressionGuide={timer.isRunning && !timer.showPulseCheck && !compressionsHeld}
                  />
                </div>

                {/* Control Panel - Professional */}
                <div className="px-4 mb-4 md:m-0 md:min-w-0 md:p-0">
                  <div className="acls-glass rounded-xl p-2.5">
                    <ControlButtons
                      isRunning={timer.isRunning}
                      canStop={timer.startTime !== null && timer.endTime === null}
                      showPulseCheck={timer.showPulseCheck}
                      metronomeActive={metronomeActive}
                      epinephrineCount={medications.getEpinephrineCount()}
                      epinephrineCountdownText={timer.formatTime(epinephrineCountdown)}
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
                      onAmiodarone={() => handleAddMedication('Amiodarona')}
                      amiodaroneCount={medicationCounts.Amiodarona ?? 0}
                      onDefibrillation={() => handleAddShock('Desfibrilação')}
                      onCardioversion={() => handleAddShock('Cardioversão')}
                      onToggleMetronome={() => setMetronomeActive(!metronomeActive)}
                      compressionsHeld={compressionsHeld}
                      onToggleCompressions={handleToggleCompressions}
                    />
                  </div>
                </div>
              </div>

              <div className="contents md:flex md:min-w-0 md:flex-col md:gap-4">
                {/* Via aerea e procedimentos */}
                <div className="px-4 mb-4 md:m-0 md:p-0">
                  <AirwayProceduresPanel
                    key={sessionVersion}
                    isRunning={timer.isRunning}
                    teamLeader={teamLeader}
                    onLogAirway={(label) => {
                      if (!timer.isRunning) return;
                      const clock = timer.getEventClock();
                      timeline.addEvent('airway', `Via aérea: ${label}`, clock.totalSeconds, clock.currentCycle);
                    }}
                    onLogProcedure={(label) => {
                      if (!timer.isRunning) return;
                      const clock = timer.getEventClock();
                      timeline.addEvent('procedure', `Procedimento: ${label}`, clock.totalSeconds, clock.currentCycle);
                    }}
                    onSetTeamLeader={(name) => {
                      setTeamLeader(name);
                      timeline.addEvent('team', `Líder da equipe: ${name}`, timer.totalSeconds, timer.currentCycle);
                    }}
                  />
                </div>

                {/* Medication Panel */}
                <div className="px-4 mb-4 md:m-0 md:p-0">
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
              <aside className="code-red-live-column" aria-label="Registro em tempo real">
                <ActionLog medications={medications.medications} shockLog={medications.shockLog} events={timeline.events} showEmpty formatTime={timer.formatTime} />
                <ChecklistPanel checkedItems={checkedItems} onToggleCheck={toggleCheck} />
                <div className="acls-glass rounded-lg p-3"><h3 className="text-sm font-semibold">Resumo e evolução médica</h3><p className="mt-1 text-xs text-muted-foreground">Registros locais · revise antes de usar em prontuário.</p><Button className="mt-3 w-full" variant="outline" onClick={() => setPage("reports")}>Abrir relatórios</Button></div>
              </aside>
            </div>
            <div className="contents">
              <section className="code-red-section" aria-label="Eventos e checklist" hidden={page !== 'timeline'}>
                <div className="px-4 md:px-0">
                  <ActionLog
                    medications={medications.medications}
                    shockLog={medications.shockLog}
                    events={timeline.events}
                    showEmpty
                    formatTime={timer.formatTime}
                  />
                </div>

                {/* Checklist */}
                <div className="px-4 md:px-0">
                  <ChecklistPanel
                    checkedItems={checkedItems}
                    onToggleCheck={toggleCheck}
                  />
                </div>
              </section>

              <section className="code-red-section" aria-label="Resumo e ações de relatório" hidden={page !== 'reports'}>
                {/* Revisao do atendimento (apos encerrar) */}
                {timer.endTime && hasReportData && (
                  <div className="px-4 md:px-0">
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
                <div className="px-4 md:px-0" hidden={!timer.startTime && !timer.endTime && timer.totalSeconds === 0}>
                  <SessionSummary
                    arrestType={arrestType}
                    outcome={timer.outcome}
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
                <div className="px-4 md:px-0">
                  <ReportActions
                    hasData={hasReportData}
                    hasReport={!!aiReport.report}
                    hasGeneratedReport={!!aiReport.generatedAt}
                    isGenerating={aiReport.isGenerating}
                    onGenerateReport={handleGenerateReport}
                    onShowReport={() => aiReport.setShowReportPanel(true)}
                    onCopy={aiReport.copyToClipboard}
                    onDownload={aiReport.downloadReport}
                    reportPreview={aiReport.report}
                  />
                </div>
              </section>
            </div>

            <div hidden={page !== 'materials'}>
              <MaterialsTally
                key={sessionVersion}
                editable={!!timer.endTime && !timer.isRunning}
                counts={materialCounts}
                onAdjust={handleAdjustMaterial}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Report Modal */}
      <ReportPanel
        isOpen={aiReport.showReportPanel}
        onClose={() => aiReport.setShowReportPanel(false)}
        report={aiReport.report}
        generatedAt={aiReport.generatedAt}
        isGenerating={aiReport.isGenerating}
        onDownload={aiReport.downloadReport}
        onCopy={aiReport.copyToClipboard}
        onCopyForWhatsApp={aiReport.copyForWhatsApp}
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
