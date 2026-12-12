import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Loader2, Copy, Download, Share2 } from 'lucide-react';
import { shareReport } from './ReportPanel';

interface ReportActionsProps {
  hasData: boolean;
  hasReport: boolean;
  hasGeneratedReport: boolean;
  isGenerating: boolean;
  onGenerateReport: () => void;
  onShowReport: () => void;
  onCopy?: () => void;
  onDownload?: () => void;
  reportPreview?: string;
}

export const ReportActions: React.FC<ReportActionsProps> = ({
  hasData,
  hasReport,
  hasGeneratedReport,
  isGenerating,
  onGenerateReport,
  onShowReport,
  onCopy,
  onDownload,
  reportPreview,
}) => {
  return (
    <Card className="code-red-report-actions acls-glass">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="flex items-center gap-2 text-xl font-semibold leading-tight tracking-tight">
          <FileText aria-hidden="true" className="w-5 h-5 text-success" />
          Relatórios Médicos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-1">
        {/* Generate Report Button */}
        <Button
          onClick={onGenerateReport}
          disabled={!hasData || isGenerating}
          className="code-red-generate-report w-full min-h-12"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 motion-safe:animate-spin" />
              Gerando Evolução Médica...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5 mr-2" />
              {hasReport ? 'Regenerar' : 'Gerar'} Evolução Médica
            </>
          )}
        </Button>

        {hasGeneratedReport && (
          <div className="rounded-lg border border-border bg-muted p-3 text-sm text-foreground" role="status">
            <p className="font-semibold">Rascunho de evolução gerado</p>
            <p className="text-muted-foreground">Revise e complete antes de usar em prontuário</p>
          </div>
        )}

        {/* Report Preview and Quick Actions */}
        {hasReport && reportPreview && (
          <div className="space-y-3">
            <div className="bg-muted/50 p-3 rounded-lg">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-success"><FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> Última Evolução</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {reportPreview.length > 150 
                  ? `${reportPreview.substring(0, 150)}...` 
                  : reportPreview
                }
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="code-red-report-grid grid grid-cols-2 gap-2 pt-1">
              <Button
                onClick={onShowReport}
                variant="outline"
                size="sm"
                className="min-h-12 gap-1 rounded-md px-3 text-xs font-medium motion-reduce:transition-none border-slate-600 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                Ver Completa
              </Button>
              
              {onCopy && (
                <Button
                  onClick={onCopy}
                  variant="outline"
                  size="sm"
                  className="min-h-12 gap-1 rounded-md px-3 text-xs font-medium motion-reduce:transition-none border-transparent bg-success text-success-foreground hover:bg-success/90 hover:text-success-foreground"
                >
                  <Copy className="!h-[18px] !w-[18px]" />
                  Copiar para prontuário
                </Button>
              )}
              
              {onDownload && (
                <Button
                  onClick={onDownload}
                  variant="outline"
                  size="sm"
                  className="min-h-12 gap-1 rounded-md px-3 text-xs font-medium motion-reduce:transition-none border-primary bg-slate-900 text-primary hover:bg-slate-800 hover:text-primary"
                >
                  <Download className="!h-[18px] !w-[18px]" />
                  Exportar TXT
                </Button>
              )}
              
              {hasGeneratedReport && (
                <Button
                  onClick={() => shareReport(reportPreview)}
                  aria-label="Compartilhar relatório"
                  title="Compartilhar relatório"
                  variant="outline"
                  size="sm"
                  className="min-h-12 gap-1 rounded-md px-3 text-xs font-medium motion-reduce:transition-none border-success bg-slate-900 text-success hover:bg-slate-800 hover:text-success"
                >
                  <Share2 className="!h-[18px] !w-[18px]" />
                  Compartilhar
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Help Text */}
        {!hasData && (
          <p className="text-xs text-muted-foreground text-center">
            Inicie o timer e adicione medicações para gerar relatórios
          </p>
        )}
      </CardContent>
    </Card>
  );
};
