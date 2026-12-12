import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, CircleAlert, CheckCircle2 } from 'lucide-react';
import type { DebriefFinding } from '@/utils/debrief';

interface DebriefPanelProps {
  findings: DebriefFinding[];
}

// Revisao pos-atendimento: leitura dos proprios registros, por regras locais.
// Educativa; nao e decisao clinica.
export const DebriefPanel: React.FC<DebriefPanelProps> = ({ findings }) => {
  return (
    <Card className="acls-glass rounded-lg text-slate-100">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight tracking-tight">Revisão do Atendimento</CardTitle>
        <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-slate-400">
          <CircleAlert aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Revisão educativa feita a partir dos registros desta sessão. Interprete junto com o contexto clínico do caso.
        </p>
      </CardHeader>
      <CardContent className="space-y-2 px-4 pb-4">
        {findings.length === 0 ? (
          <p className="flex items-center gap-2 rounded-md border border-slate-700 bg-[#181d24] p-3 text-sm text-slate-200">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#7fd08a]" />
            Nenhum ponto de atenção detectado pelas regras automáticas. Isso não comprova adequação clínica.
          </p>
        ) : (
          findings.map((f, i) => (
            <div key={i} className="rounded-md border border-slate-700 bg-[#181d24] p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="flex min-w-0 items-start gap-2 text-sm font-semibold leading-snug">
                  <AlertTriangle aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${f.severity === 'atencao' ? 'text-[#ff5b6e]' : 'text-[#f2b23e]'}`} />
                  {f.title}
                </span>
                <span className={`shrink-0 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  f.severity === 'atencao' ? 'bg-[#381b23] text-[#ff8b98]' : 'bg-[#3a2c14] text-[#f2d9a4]'
                }`}>
                  {f.severity === 'atencao' ? 'Atenção' : 'Observação'}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{f.detail}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
