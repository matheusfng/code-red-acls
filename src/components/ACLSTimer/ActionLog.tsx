import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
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
    <Card>
      <CardHeader>
        <CardTitle className="text-success">Log de Ações</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-40">
          <div className="space-y-2">
            {allActions.map((action) => (
              <div
                key={action.id}
                className="flex items-center justify-between p-2 rounded border border-border/50 bg-card/50"
              >
                <div className="flex items-center gap-2">
                  {action.type === 'medication' ? (
                    <>
                      <Badge variant="outline" className="bg-info/20 text-info border-info/30">
                        💊
                      </Badge>
                      <span className="font-medium">{action.name}</span>
                    </>
                  ) : (
                    <>
                      <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                        ⚡
                      </Badge>
                      <span className="font-medium">{action.shockType}</span>
                    </>
                  )}
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <div>{formatTime(action.totalTime)}</div>
                  <div className="text-xs">
                    {action.time.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};