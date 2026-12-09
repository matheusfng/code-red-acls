import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Medication, Shock } from '@/hooks/useMedications';

interface ActionLogProps {
  medications: Medication[];
  shockLog: Shock[];
  formatTime: (seconds: number) => string;
}

type ActionItem = {
  id: string;
  time: Date;
  totalTime: number;
  type: 'medication' | 'shock';
  name?: string;
  shockType?: string;
};

export const ActionLog: React.FC<ActionLogProps> = ({
  medications,
  shockLog,
  formatTime,
}) => {
  const allActions: ActionItem[] = [
    ...medications.map(med => ({ 
      id: med.id,
      time: med.time,
      totalTime: med.totalTime,
      type: 'medication' as const,
      name: med.name
    })),
    ...shockLog.map(shock => ({ 
      id: shock.id,
      time: shock.time,
      totalTime: shock.totalTime,
      type: 'shock' as const,
      shockType: shock.type
    }))
  ].sort((a, b) => a.time.getTime() - b.time.getTime());

  if (allActions.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 bg-[#101318] text-[#f5f7fb] shadow-none">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-xl font-semibold leading-tight">Log de Ações</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <ScrollArea className="h-40">
          <ol className="space-y-2 pr-2">
            {allActions.map((action) => (
              <li
                key={action.id}
                className="flex items-center gap-3 rounded-md border border-[#373e48] bg-[#191d23] p-3 motion-safe:animate-fade-in"
              >
                <div className="flex shrink-0 flex-col font-mono tabular-nums">
                  <span className="text-sm">{formatTime(action.totalTime)}</span>
                  <span className="text-xs text-[#bac2ce]">{action.time.toLocaleTimeString()}</span>
                </div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`h-[18px] w-[18px] shrink-0 ${action.type === 'medication' ? 'text-[#80d6ee]' : 'text-[#ff5b6e]'}`}
                >
                  {action.type === 'medication' ? (
                    <path d="m9 5-4 4a6 6 0 0 0 8.5 8.5l4-4A6 6 0 0 0 9 5Zm-2 2 8.5 8.5" />
                  ) : (
                    <path d="m14 2-11 12h8l-1 8 11-13h-8l1-7Z" />
                  )}
                </svg>
                <span className="min-w-0 break-words text-sm font-medium leading-5">
                  {action.type === 'medication' ? action.name : action.shockType}
                </span>
              </li>
            ))}
          </ol>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
