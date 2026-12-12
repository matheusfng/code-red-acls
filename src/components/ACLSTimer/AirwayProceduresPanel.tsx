import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AirwayProceduresPanelProps {
  isRunning: boolean;
  teamLeader: string;
  onLogAirway: (label: string) => void;
  onLogProcedure: (label: string) => void;
  onSetTeamLeader: (name: string) => void;
}

const AIRWAY_ACTIONS = ['Bolsa-válvula-máscara', 'Máscara laríngea', 'Intubação orotraqueal'];
const PROCEDURE_ACTIONS = ['Acesso venoso periférico', 'Acesso venoso central', 'Acesso intraósseo', 'Gasometria arterial'];

// Registro de 1 toque para via aerea e procedimentos. So anota o evento na
// linha do tempo, com o horario; nao sugere conduta.
export const AirwayProceduresPanel: React.FC<AirwayProceduresPanelProps> = ({
  isRunning,
  teamLeader,
  onLogAirway,
  onLogProcedure,
  onSetTeamLeader,
}) => {
  const [leader, setLeader] = useState(teamLeader);
  const [registered, setRegistered] = useState<Record<string, number>>({});
  const [leaderConfirmation, setLeaderConfirmation] = useState(0);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const lastActionAt = useRef(new Map<string, number>());
  const lastLeaderAt = useRef<number>();

  useEffect(() => {
    const activeTimers = timers.current;
    return () => activeTimers.forEach(clearTimeout);
  }, []);

  const logAction = (label: string, onLog: (label: string) => void) => {
    const now = performance.now();
    const last = lastActionAt.current.get(label);
    if (last !== undefined && now - last < 800) return;
    lastActionAt.current.set(label, now);
    onLog(label);
    setRegistered(prev => ({ ...prev, [label]: (prev[label] || 0) + 1 }));
    clearTimeout(timers.current.get(label));
    timers.current.set(label, setTimeout(() => {
      setRegistered(prev => ({ ...prev, [label]: 0 }));
      timers.current.delete(label);
    }, 1500));
  };

  const registerLeader = () => {
    const name = leader.trim();
    if (!name) return;
    const now = performance.now();
    if (lastLeaderAt.current !== undefined && now - lastLeaderAt.current < 800) return;
    lastLeaderAt.current = now;
    onSetTeamLeader(name);
    setLeaderConfirmation(prev => prev + 1);
    clearTimeout(timers.current.get('leader'));
    timers.current.set('leader', setTimeout(() => {
      setLeaderConfirmation(0);
      timers.current.delete('leader');
    }, 1500));
  };

  return (
    <Card className="code-red-airway-card rounded-lg border-slate-700 bg-[#101419] text-slate-100 shadow-none">
      <CardHeader className="p-4 pb-3">
        <CardTitle className="text-lg font-semibold tracking-tight">Via Aérea e Procedimentos</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {[
          { title: 'Via aérea', list: AIRWAY_ACTIONS, onLog: onLogAirway },
          { title: 'Procedimentos', list: PROCEDURE_ACTIONS, onLog: onLogProcedure },
        ].map(group => (
          <div key={group.title} className="mb-4 last:mb-0">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{group.title}</div>
            <div className="code-red-procedure-buttons grid grid-cols-2 gap-2">
              {group.list.map(label => (
                <Button
                  key={label}
                  onClick={() => logAction(label, group.onLog)}
                  variant="outline"
                  disabled={!isRunning}
                  className="relative min-h-12 h-auto whitespace-normal rounded-md border-slate-700 bg-[#181d24] px-3 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white motion-safe:transition-transform motion-safe:active:scale-95 motion-reduce:transition-none"
                >
                  {label}
                  {registered[label] > 0 && <span className="absolute inset-0 inline-flex items-center justify-center gap-1 rounded-md bg-[#181d24] text-[#7fd08a]" role="status"><Check aria-hidden="true" className="h-4 w-4" /> Registrado{registered[label] > 1 ? ` (${registered[label]})` : ''}</span>}
                </Button>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Equipe (opcional)</div>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={100}
              value={leader}
              onChange={e => setLeader(e.target.value)}
              placeholder="Líder da equipe"
              aria-label="Líder da equipe"
              className="min-h-12 min-w-0 flex-1 rounded-md border border-slate-700 bg-[#181d24] px-3 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2CCBFF]"
            />
            <Button
              onClick={registerLeader}
              variant="outline"
              disabled={!isRunning || !leader.trim()}
              className="min-h-12 rounded-md border-slate-700 bg-[#181d24] px-3 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              Registrar
            </Button>
          </div>
          {teamLeader && <p className="mt-1 break-all text-xs text-slate-400">Líder registrado: {teamLeader}</p>}
          {leaderConfirmation > 0 && <p key={leaderConfirmation} role="status" className="mt-1 text-xs text-[#7fd08a] motion-safe:animate-fade-in">Registrado{leaderConfirmation > 1 ? ` (${leaderConfirmation})` : ''}</p>}
        </div>
      </CardContent>
    </Card>
  );
};
