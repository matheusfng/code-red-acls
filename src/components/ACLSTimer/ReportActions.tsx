import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Loader2, Copy, Download, MessageCircle } from 'lucide-react';

interface ReportActionsProps {
  hasData: boolean;
  hasReport: boolean;
  isGenerating: boolean;
  onGenerateReport: () => void;
  onShowReport: () => void;
  onCopy?: () => void;
  onDownload?: () => void;
  onShareWhatsApp?: () => void;
  reportPreview?: string;
}

export const ReportActions: React.FC<ReportActionsProps> = ({
  hasData,
  hasReport,
  isGenerating,
  onGenerateReport,
  onShowReport,
  onCopy,
  onDownload,
  onShareWhatsApp,
  reportPreview,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-success flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Relatórios Médicos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Generate Report Button */}
        <Button
          onClick={onGenerateReport}
          disabled={!hasData || isGenerating}
          className="w-full"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Gerando Evolução Médica...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5 mr-2" />
              {hasReport ? 'Regenerar' : 'Gerar'} Evolução Médica
            </>
          )}
        </Button>

        {/* Report Preview and Quick Actions */}
        {hasReport && reportPreview && (
          <div className="space-y-3">
            <div className="bg-muted/50 p-3 rounded-lg">
              <h4 className="text-sm font-semibold text-success mb-2">📋 Última Evolução</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {reportPreview.length > 150 
                  ? `${reportPreview.substring(0, 150)}...` 
                  : reportPreview
                }
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <Button
                onClick={onShowReport}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                Ver Completa
              </Button>
              
              {onCopy && (
                <Button
                  onClick={onCopy}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  <Copy className="w-3 h-3 mr-1" />
                  Copiar
                </Button>
              )}
              
              {onDownload && (
                <Button
                  onClick={onDownload}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Baixar
                </Button>
              )}
              
              {onShareWhatsApp && (
                <Button
                  onClick={onShareWhatsApp}
                  variant="outline"
                  size="sm"
                  className="text-xs bg-success/10 hover:bg-success/20 border-success/30"
                >
                  <MessageCircle className="w-3 h-3 mr-1" />
                  WhatsApp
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