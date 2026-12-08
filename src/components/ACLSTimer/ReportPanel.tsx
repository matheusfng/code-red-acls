import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileText, Download, Copy, MessageCircle, Mail, ArrowLeft, Loader2 } from 'lucide-react';

interface ReportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  report: string;
  generatedAt: Date | null;
  isGenerating: boolean;
  onDownload: () => void;
  onCopy: () => void;
  onShareWhatsApp: () => void;
  onShareEmail: () => void;
}

export const ReportPanel: React.FC<ReportPanelProps> = ({
  isOpen,
  onClose,
  report,
  generatedAt,
  isGenerating,
  onDownload,
  onCopy,
  onShareWhatsApp,
  onShareEmail,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <FileText className="w-5 h-5" />
            Evolução Médica - PCR
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden flex flex-col">
          {isGenerating ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                <p className="text-muted-foreground">Gerando evolução médica...</p>
              </div>
            </div>
          ) : report ? (
            <>
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 mb-4 pb-4 border-b">
                <Button
                  onClick={onCopy}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </Button>
                <Button
                  onClick={onDownload}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button
                  onClick={onShareWhatsApp}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none bg-success/10 hover:bg-success/20 border-success/30"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
                <Button
                  onClick={onShareEmail}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none bg-info/10 hover:bg-info/20 border-info/30"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  E-mail
                </Button>
              </div>

              {/* Report Content */}
              <div className="flex-1 overflow-y-auto">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-success">📋 Evolução Médica</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono bg-muted/50 p-4 rounded-lg">
                      {report}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">Nenhum relatório gerado ainda</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          
          {generatedAt && (
            <p className="text-xs text-muted-foreground">
              Gerado em: {generatedAt.toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};