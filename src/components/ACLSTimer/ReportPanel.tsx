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
      <DialogContent className="flex h-[94dvh] w-[calc(100%-1rem)] max-w-[440px] flex-col gap-3 overflow-hidden rounded-lg border-slate-700 bg-[#10141b] p-4 text-slate-100 md:max-w-3xl md:p-6 lg:max-w-5xl motion-reduce:animate-none [&>button]:rounded-full [&>button]:border [&>button]:border-slate-700 [&>button]:p-2">
        <DialogHeader className="shrink-0 border-b border-slate-700 pb-3 pr-10">
          <DialogTitle className="flex items-center gap-3 text-left text-lg font-semibold tracking-tight">
            <FileText className="h-9 w-9 shrink-0 rounded-md border border-slate-700 bg-slate-800 p-2 text-[#ff5b6e]" />
            Evolução Médica - PCR
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
          {isGenerating ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <Loader2 className="w-8 h-8 motion-safe:animate-spin mx-auto text-[#2ccbff]" />
                <p className="text-slate-400">Gerando evolução médica...</p>
              </div>
            </div>
          ) : report ? (
            <>
              {/* Report Content */}
              <div className="min-h-24 flex-1 overflow-y-auto rounded-lg">
                <Card className="rounded-lg border-slate-700 bg-[#191f28] text-slate-100 shadow-none">
                  <CardHeader className="border-b border-slate-700 px-4 py-3">
                    <CardTitle className="text-base font-semibold tracking-tight">📋 Evolução Médica</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 md:p-4">
                    <pre className="whitespace-pre-wrap break-words rounded-md border border-slate-700 bg-[#10141b] p-4 font-sans text-sm leading-relaxed text-slate-300">
                      {report}
                    </pre>
                  </CardContent>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="grid shrink-0 grid-cols-2 gap-2 md:grid-cols-4">
                <Button
                  onClick={onCopy}
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-transparent bg-[#2ccbff] font-semibold text-slate-950 hover:bg-sky-300 hover:text-slate-950"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </Button>
                <Button
                  onClick={onDownload}
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-[#ff5b6e] bg-[#191f28] text-[#ff8997] hover:bg-slate-800 hover:text-rose-200"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button
                  onClick={onShareWhatsApp}
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-slate-600 bg-[#191f28] text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
                <Button
                  onClick={onShareEmail}
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-slate-600 bg-[#191f28] text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  E-mail
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <FileText className="w-12 h-12 mx-auto text-slate-400" />
                <p className="text-slate-400">Nenhum relatório gerado ainda</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-700 pt-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex items-center gap-2 border-slate-700 bg-[#191f28] hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          
          {generatedAt && (
            <p className="text-right font-mono text-xs tabular-nums text-slate-400">
              Gerado em: {generatedAt.toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};