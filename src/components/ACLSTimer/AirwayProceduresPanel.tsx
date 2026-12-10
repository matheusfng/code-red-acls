import React, { useState } from 'react';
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

  return (
    <Card className="rounded-lg border-slate-700 bg-[#101419] text-slate-100 shadow-none">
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
            <div className="flex flex-wrap gap-2">
              {group.list.map(label => (
                <Button
                  key={label}
                  onClick={() => group.onLog(label)}
                  variant="outline"
                  disabled={!isRunning}
                  className="h-10 rounded-md border-slate-700 bg-[#181d24] px-3 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white motion-safe:transition-transform motion-safe:active:scale-95 motion-reduce:transition-none"
                >
                  {label}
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
              value={leader}
              onChange={e => setLeader(e.target.value)}
              placeholder="Líder da equipe"
              aria-label="Líder da equipe"
              className="h-10 min-w-0 flex-1 rounded-md border border-slate-700 bg-[#181d24] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2CCBFF]"
            />
            <Button
              onClick={() => leader.trim() && onSetTeamLeader(leader.trim())}
              variant="outline"
              disabled={!isRunning || !leader.trim()}
              className="h-10 rounded-md border-slate-700 bg-[#181d24] px-3 text-sm font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              Registrar
            </Button>
          </div>
          {teamLeader && <p className="mt-1 text-xs text-slate-400">Líder registrado: {teamLeader}</p>}
        </div>
      </CardContent>
    </Card>
  );
};
