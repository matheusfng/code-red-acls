
import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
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
import { ArrestTypeSelector, CurrentRhythm } from './ArrestTypeSelector';
import { createRhythmChange, formatRhythmChange, getRhythmHistory, type Rhythm } from '@/utils/rhythm';
import { SessionSummary } from './SessionSummary';
import { DebriefPanel } from './DebriefPanel';
import { reviewSession } from '@/utils/debrief';
import { ReportActions } from './ReportActions';
import { ReportPanel } from './ReportPanel';
import { FeedbackDialog } from './FeedbackDialog';
import { useFeedback } from '@/hooks/useFeedback';
import { useTimeline } from '@/hooks/useTimeline';
import { observeBrowserSuspension } from '@/utils/browserSuspension';
import { ClipboardList, HeartPulse, History, MessageCircle, Siren, TestTubeDiagonal } from 'lucide-react';
import { MaterialsTally } from './MaterialsTally';
import { materialsCatalog } from '@/utils/materialCatalog';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { clearSimulationSnapshot, readSimulationSnapshot, recoveryEnabled, saveSimulationSnapshot, type SimulationSnapshot } from '@/utils/simulationRecovery';

const pages = [
  { id: 'command', label: 'Comando', Icon: Siren },
  { id: 'timeline', label: 'Linha do Tempo', Icon: History },
  { id: 'materials', label: 'Materiais', Icon: TestTubeDiagonal },
  { id: 'reports', label: 'Relatórios', Icon: ClipboardList },
] as const;

type Page = (typeof pages)[number]['id'];

export const ACLSTimer: React.FC = () => {
  const [snapshot] = useState(readSimulationSnapshot);
  const [choice, setChoice] = useState<'recover' | 'end' | null>(null);
  const recoveryTitle = useRef<HTMLHeadingElement>(null);
  if (snapshot && !choice) return (
    <AlertDialog open>
      <AlertDialogContent className="max-w-[min(92vw,30rem)] rounded-xl bg-[#101b2b] motion-reduce:!animate-none"
        onOpenAutoFocus={event => { event.preventDefault(); recoveryTitle.current?.focus(); }}>
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle ref={recoveryTitle} tabIndex={-1} className="outline-none">Recuperar treino interrompido?</AlertDialogTitle>
          <AlertDialogDescription className="text-slate-300">
            Última gravação às {snapshot.savedAt.toLocaleTimeString('pt-BR')}, com {Math.floor(snapshot.timer.totalSeconds / 60)} min e {snapshot.timer.totalSeconds % 60} s registrados. Nenhum relógio está rodando. Você pode recuperar em pausa ou encerrar e revisar os registros. O tempo em que a página ficou fechada não é somado.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:space-x-0">
          <Button variant="outline" onClick={() => { clearSimulationSnapshot(); setChoice('end'); }}>Encerrar treino</Button>
          <Button onClick={() => setChoice('recover')}>Recuperar em pausa</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
  return <TimerSession restored={snapshot ?? undefined} ended={choice === 'end'} />;
};

const TimerSession: React.FC<{ restored?: SimulationSnapshot; ended: boolean }> = ({ restored, ended }) => {
  const timer = useACLSTimer(restored ? {
    ...restored.timer,
    isRunning: false,
    endTime: ended ? restored.savedAt : null,
    showPulseCheck: ended ? false : restored.timer.showPulseCheck,
  } : undefined);
  const maxSequence = useMemo(() => [
    ...(restored?.events ?? []), ...(restored?.medications ?? []), ...(restored?.shockLog ?? []),
  ].reduce((max, row) => Math.max(max, row.sequence), 0), [restored]);
  const sequence = useRef(maxSequence);
  const nextSequence = useCallback(() => ++sequence.current, []);
  const medications = useMedications(timer.totalSeconds, timer.isRunning, nextSequence, restored);
  const { playAlert, playMetronome } = useAudio();
  useWakeLock(true);
  const feedback = useFeedback();
  
  const [initialRhythm, setInitialRhythm] = useState<Rhythm | ''>(restored?.initialRhythm ?? '');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(restored?.checkedItems ?? {});
  const lastCheckAt = useRef(new Map<string, number>());
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [heartBeat, setHeartBeat] = useState(false);
  const timeline = useTimeline(nextSequence, restored?.events);
  const rhythms = useMemo(() => getRhythmHistory(initialRhythm, timeline.events), [initialRhythm, timeline.events]);
  const [compressionsHeld, setCompressionsHeld] = useState(!ended && (restored?.compressionsHeld ?? false));
  const [teamLeader, setTeamLeader] = useState('');
  const [sessionVersion, setSessionVersion] = useState(0);
  const [materialCounts, setMaterialCounts] = useState<Record<string, number>>({});

  const [recoveryUnavailable, setRecoveryUnavailable] = useState(false);
  const { startTime, endTime, totalSeconds, cycleSeconds, currentCycle, completedCycles, showPulseCheck,
    pulseCheckSeconds, outcome, outcomeTime, isRunning } = timer;
  useLayoutEffect(() => {
    if (!recoveryEnabled) return;
    if (!startTime || endTime) {
      clearSimulationSnapshot();
      return;
    }
    setRecoveryUnavailable(!saveSimulationSnapshot({
      timer: { startTime, endTime, totalSeconds, cycleSeconds, currentCycle, completedCycles, showPulseCheck,
        pulseCheckSeconds, outcome, outcomeTime, isRunning },
      events: timeline.events, medications: medications.medications, shockLog: medications.shockLog,
      initialRhythm, checkedItems, compressionsHeld, savedAt: new Date(),
    }));
  }, [startTime, endTime, totalSeconds, cycleSeconds, currentCycle, completedCycles, showPulseCheck,
    pulseCheckSeconds, outcome, outcomeTime, isRunning, timeline.events, medications.medications,
    medications.shockLog, initialRhythm, checkedItems, compressionsHeld]);

  // Elapsed seconds are a timestamped snapshot; data changes invalidate export.
  const reportSource = useMemo(() => JSON.stringify({
    initialRhythm, rhythmChanges: rhythms.changes,
    startTime: timer.startTime, endTime: timer.endTime, completedCycles: timer.completedCycles,
    outcome: timer.outcome, outcomeTime: timer.outcomeTime,
    medications: medications.medications, shockLog: medications.shockLog, checkedItems, materialCounts,
  }), [initialRhythm, rhythms.changes, timer.startTime, timer.endTime, timer.completedCycles,
    timer.outcome, timer.outcomeTime, medications.medications, medications.shockLog, checkedItems, materialCounts]);
  const aiReport = useAIReport(reportSource);

  const [page, setPage] = useState<Page>(ended ? 'reports' : 'command');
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

  const skipSuspendedPhase = useRef(false);
  const recordSuspension = useRef({ timer, addEvent: timeline.addEvent });
  useLayoutEffect(() => { recordSuspension.current = { timer, addEvent: timeline.addEvent }; }, [timer, timeline.addEvent]);
  useEffect(() => observeBrowserSuspension(document, window,
    () => recordSuspension.current.timer.isRunning,
    (start, end) => {
      const { timer, addEvent } = recordSuspension.current;
      const seconds = Math.floor((end - start) / 1000);
      const clock = (time: number) => new Date(time).toLocaleTimeString('pt-BR', { hour12: false });
      addEvent('suspension', 'App voltou da suspensão', timer.getElapsedSeconds(), undefined,
        `Das ${clock(start)} às ${clock(end)} (${seconds ? timer.formatTime(seconds) : 'menos de 1 s'}). O app não verificou o que ocorreu nesse intervalo.`);
    }, Date.now, () => { skipSuspendedPhase.current = true; }
  ), []);

  // Carimbos automaticos da linha do tempo: pausa/retomada nas checagens de pulso
  const prevPulseCheck = useRef(!ended && (restored?.timer.showPulseCheck ?? false));
  const prevPhaseSecond = useRef(timer.totalSeconds);
  useEffect(() => {
    const was = prevPulseCheck.current;
    const passed = timer.totalSeconds - prevPhaseSecond.current;
    prevPhaseSecond.current = timer.totalSeconds;
    prevPulseCheck.current = timer.showPulseCheck;
    const skipped = skipSuspendedPhase.current && passed > 1;
    if (passed !== 0 || !timer.isRunning) skipSuspendedPhase.current = false;
    if (!timer.isRunning || skipped) return;
    if (timer.showPulseCheck && !was) {
      timeline.addEvent('compress_hold', 'Compressões pausadas', timer.totalSeconds, timer.currentCycle, 'checagem de pulso');
    } else if (!timer.showPulseCheck && was) {
      timeline.addEvent('compress_resume', 'Compressões retomadas', timer.totalSeconds, timer.currentCycle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.showPulseCheck, timer.isRunning, timer.totalSeconds]);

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
    skipSuspendedPhase.current = false;
    timer.resetTimer();
    medications.clearAll();
    aiReport.clearReport();
    setInitialRhythm('');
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
    if (recoveryEnabled && timer.startTime && !timer.endTime && !timer.isRunning) {
      timer.pauseTimer();
      return;
    }
    if (timer.endTime) handleReset();
    timer.startTimer();
  };

  const handleSelectArrestType = (type: Rhythm) => {
    if (timer.isRunning) return;
    handleStart();
    setInitialRhythm(type);
  };

  const handleRhythmChange = (next: Rhythm) => {
    if (!timer.isRunning || timer.endTime) return;
    const change = createRhythmChange(rhythms.current, next, timer.showPulseCheck);
    if (!change) return;
    timeline.addEvent('rhythm', `Ritmo: ${formatRhythmChange(change)}`, timer.totalSeconds, timer.currentCycle,
      change.pulseCheck ? 'durante a checagem de pulso' : 'fora da checagem de pulso', change);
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

  const handleAdjustMaterial = (item: string, change: 1 | -1) => {
    if (!timer.endTime || timer.isRunning || (change < 0 && !materialCounts[item])) return;
    setMaterialCounts(previous => ({ ...previous, [item]: Math.max(0, (previous[item] ?? 0) + change) }));
  };

  const handleGenerateReport = () => {
    const reportData = {
      arrestType: rhythms.initial,
      rhythmChanges: rhythms.changes,
      startTime: timer.startTime,
      endTime: timer.endTime,
      totalSeconds: timer.totalSeconds,
      completedCycles: timer.completedCycles,
      outcome: timer.outcome,
      outcomeTime: timer.outcomeTime,
      medications: medications.medications,
      shockLog: medications.shockLog,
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

  const remainingCycleTime = timer.getRemainingCycleTime();
  const isEpinephrineUrgent = medications.isEpinephrineUrgent(timer.totalSeconds);
  const medicationCounts = medications.getMedicationCounts();
  const { defibrillations, cardioversions } = medications.getShockCounts();


  // Verificar se há dados suficientes para gerar relatório
  const hasReportData = timer.totalSeconds > 0 || medications.medications.length > 0 || medications.shockLog.length > 0 || rhythms.changes.length > 0;

  return (
    <>
      <div className={`code-red-shell mx-auto min-h-screen w-full max-w-[440px] text-foreground md:max-w-4xl md:px-6 lg:max-w-[1400px] lg:px-8 motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none ${
        timer.isCycleEndingWarning ? 'motion-safe:animate-pulse' : ''
      }`}>
        <header className="code-red-header mx-4 flex items-center gap-3 border-b border-border py-2 md:mx-0">
          <div aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-[#783142] bg-[#30131f]">
            <HeartPulse className="h-6 w-6 text-[#ff5b6e]" />
          </div>
          <div className="min-w-0 flex-1">
            {recoveryEnabled && <p className="text-[.67rem] font-semibold uppercase tracking-wider text-[#80d6ee]">Prévia de simulação</p>}
            <h1 className="code-red-brand text-lg md:text-xl lg:text-2xl font-bold leading-tight tracking-tight">Code <span className="text-[#ff5b6e]">Red</span></h1>
          </div>
          <Button
            onClick={feedback.openDialog}
            variant="ghost"
            size="icon"
            className="code-red-key h-10 w-10 shrink-0 rounded-md"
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
          <PulseCheckAlert open={timer.showPulseCheck && (!recoveryEnabled || timer.isRunning)} pulseCheckSeconds={timer.pulseCheckSeconds} />
        </div>

        {recoveryUnavailable && <p className="mx-4 rounded-md bg-[#2b2010] px-3 py-2 text-xs text-[#f2d9a4]" role="status">
          Recuperação indisponível nesta aba. Não recarregue a página.
        </p>}
        <main data-page={page} data-pulse-active={timer.showPulseCheck || undefined} className="code-red-view">
          <h2 ref={pageHeading} tabIndex={-1} className={page === 'command' ? 'sr-only md:not-sr-only md:mb-2 md:mt-2 md:text-2xl md:font-semibold' : 'code-red-page-heading'}>
            {pages.find(({ id }) => id === page)?.label}
          </h2>
          <div className="acls-workspace">
            <div hidden={page !== 'command'} className="code-red-command contents">
              <div className="code-red-primary contents md:flex md:min-w-0 md:flex-col md:gap-2">
                <div className="code-red-command-top flex min-w-0 flex-col gap-2 px-4 py-2 md:p-0">
                  {!rhythms.current && !timer.isRunning ? (
                    <ArrestTypeSelector onSelectArrestType={handleSelectArrestType} />
                  ) : (
                    <CurrentRhythm
                      current={rhythms.current}
                      disabled={!timer.isRunning || !!timer.endTime}
                      animateTrace={page === 'command' && timer.isRunning && !timer.endTime && !timer.showPulseCheck && !compressionsHeld}
                      onChange={handleRhythmChange}
                    />
                  )}
                  {timer.isRunning && (
                    <div className="code-red-dose-status rounded-md border border-[#815d24] bg-[#2b2010] px-3 py-1.5" role="status">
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
                    remainingCycleTime={remainingCycleTime}
                    cycleDuration={timer.cycleSeconds + remainingCycleTime}
                    epinephrineCountdown={epinephrineCountdown}
                    epinephrineReminderSeconds={medications.epinephrineReminderSeconds}
                    isEpinephrineUrgent={isEpinephrineUrgent}
                    formatTime={timer.formatTime}
                    isCycleEndingWarning={timer.isCycleEndingWarning}
                    isCycleEndingCritical={timer.isCycleEndingCritical}
                    metronomeActive={metronomeActive}
                    heartBeat={heartBeat}
                    compressionGuide={timer.isRunning && !timer.showPulseCheck}
                  />
                </div>

                {/* Control Panel - Professional */}
                <div className="code-red-control-panel px-4 mb-4 md:m-0 md:min-w-0 md:p-0">
                  <div className="acls-glass code-red-controls p-2.5">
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
              </div>

              <aside className="code-red-glance hidden min-w-0 md:block" aria-label="Linha do Tempo resumida">
                <ActionLog
                  compact
                  showEmpty
                  medications={medications.medications}
                  shockLog={medications.shockLog}
                  events={timeline.events}
                  formatTime={timer.formatTime}
                />
              </aside>
              <div className="contents md:flex md:min-w-0 md:flex-col md:gap-2">
                {/* Via aerea e procedimentos */}
                <div className="px-4 mb-4 md:m-0 md:p-0">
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
            </div>
            <div className="contents">
              <section className="code-red-section code-red-log" aria-label="Eventos e checklist" hidden={page !== 'timeline'}>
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

              <section className="code-red-section code-red-reports" aria-label="Resumo e ações de relatório" hidden={page !== 'reports'}>
                {/* Revisao do atendimento (apos encerrar) */}
                {timer.endTime && hasReportData && (
                  <div className="px-4 md:px-0">
                    <DebriefPanel
                      findings={reviewSession({
                        arrestType: rhythms.initial,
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
                    arrestType={rhythms.initial}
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
                    stale={aiReport.isStale}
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
        isOpen={aiReport.showReportPanel && !aiReport.isStale}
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
