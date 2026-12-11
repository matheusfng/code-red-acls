import { useId, useRef, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ARREST_TYPES, type Rhythm } from '@/utils/rhythm';

const choiceClass = 'code-red-key h-auto min-h-11 px-2 py-2 text-sm md:text-base whitespace-normal font-semibold text-center';

export function ArrestTypeSelector({ onSelectArrestType }: { onSelectArrestType: (type: Rhythm) => void }) {
  return (
    <Card className="acls-glass code-red-selector">
      <CardHeader className="px-3 pt-2 pb-2">
        <CardTitle className="text-warning text-center text-base md:text-lg">Tipo de Parada Cardiorrespiratória</CardTitle>
      </CardHeader>
      <CardContent className="px-3 pb-3">
        <div className="grid grid-cols-2 gap-2">
          {ARREST_TYPES.map(type => (
            <Button key={type} onClick={() => onSelectArrestType(type)} variant="outline" size="lg" className={choiceClass}>
              {type}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface CurrentRhythmProps {
  current: Rhythm | '';
  disabled: boolean;
  animateTrace: boolean;
  onChange: (next: Rhythm) => void;
}

export function CurrentRhythm({ current, disabled, animateTrace, onChange }: CurrentRhythmProps) {
  const [open, setOpen] = useState(false);
  const label = current || 'não registrado';
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); trigger.current?.focus(); };

  return (
    <div className="code-red-rhythm acls-glass flex items-center justify-between gap-2 px-2">
      <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-medium" aria-live="polite">
        <HeartPulse aria-hidden="true" className="hidden h-4 w-4 shrink-0 text-[#ff5b6e] min-[380px]:block" />
        Ritmo
        <span className="rounded-full border border-[#ff5b6e] bg-[#381b23] px-2 py-0.5 text-xs font-semibold text-[#ffd9df]">
          {label}
        </span>
      </span>
      <div className="code-red-trace text-center text-xs text-[#bfccdd]">
        <svg aria-hidden="true" viewBox="0 0 160 24" className="h-6 w-full" fill="none"
          stroke="#58dbff" strokeWidth="2" strokeLinejoin="round">
          <g className={animateTrace ? 'trace-running' : undefined}>
            {[0, 160].map(x => (
              <path key={x} transform={`translate(${x})`}
                d="M0 13 H14 Q22 3 30 13 H44 L51 18 59 2 67 21 75 13 H91 Q105 0 119 13 H132 L140 9 148 13 H160" />
            ))}
          </g>
        </svg>
        <span className="block whitespace-nowrap text-left sm:text-center">Simulação</span>
      </div>
      <Button ref={trigger} type="button" disabled={disabled} className="code-red-key h-11 shrink-0 px-3" aria-label="Trocar ritmo"
        aria-expanded={open && !disabled} aria-controls={id} onClick={() => setOpen(!open)}>
        Trocar ritmo
      </Button>
      <div id={id} hidden={!open || disabled} role="group" aria-label="Selecionar novo ritmo" className="code-red-rhythm-options code-red-selector grid grid-cols-2 gap-2" onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
        <p className="col-span-2 text-xs text-muted-foreground">A seleção apenas registra o novo ritmo.</p>
        {ARREST_TYPES.map(type => (
          <Button type="button" key={type} className={choiceClass} disabled={disabled || current === type}
            onClick={() => { onChange(type); close(); }}>
            {type}
          </Button>
        ))}
      </div>
    </div>
  );
}
