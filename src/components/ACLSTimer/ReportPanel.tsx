import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileText, Download, Copy, Share2, Mail, ArrowLeft, Loader2, FileDown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export async function shareReport(report: string) {
  const text = `${report}\n\n_Gerado pelo Code Red_`;
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    toast({ title: 'Relatório copiado', description: 'O relatório foi copiado para a área de transferência.' });
  } catch {
    toast({ title: 'Erro ao compartilhar', description: 'Não foi possível copiar o relatório.', variant: 'destructive' });
  }
}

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
  onExportPdf: (patient: string, physician: string, crm: string) => void | Promise<void>;
}

export const ReportPanel: React.FC<ReportPanelProps> = ({
  isOpen,
  onClose,
  report,
  generatedAt,
  isGenerating,
  onDownload,
  onCopy,
  onShareEmail,
  onExportPdf,
}) => {
  const [patient, setPatient] = React.useState('');
  const [physician, setPhysician] = React.useState('');
  const [crm, setCrm] = React.useState('');
  const [isExportingPdf, setIsExportingPdf] = React.useState(false);
  const exportingPdf = React.useRef(false);
  const patientId = React.useId();
  const physicianId = React.useId();
  const crmId = React.useId();

  const exportPdf = async () => {
    if (exportingPdf.current) return;
    exportingPdf.current = true;
    setIsExportingPdf(true);
    try {
      // Allow the browser to display the progress state before synchronous PDF generation.
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      await onExportPdf(patient, physician, crm);
      toast({ title: 'PDF gerado' });
    } catch {
      toast({ title: 'Erro ao gerar PDF', description: 'Tente novamente.', variant: 'destructive' });
    } finally {
      setTimeout(() => {
        exportingPdf.current = false;
        setIsExportingPdf(false);
      }, 800);
    }
  };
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
              {generatedAt && (
                <div className="shrink-0 rounded-lg border border-border bg-muted p-3 text-sm text-foreground" role="status">
                  <p className="font-semibold">Rascunho de evolução gerado</p>
                  <p className="text-muted-foreground">Revise e complete antes de usar em prontuário</p>
                </div>
              )}
              {/* Report Content */}
              <div className="min-h-24 flex-1 overflow-y-auto rounded-lg">
                <Card className="rounded-lg border-slate-700 bg-[#191f28] text-slate-100 shadow-none">
                  <CardHeader className="border-b border-slate-700 px-4 py-3">
                    <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight"><FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> Evolução Médica</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 md:p-4">
                    <pre className="whitespace-pre-wrap break-words rounded-md border border-slate-700 bg-[#10141b] p-4 font-sans text-sm leading-relaxed text-slate-300">
                      {report}
                    </pre>
                  </CardContent>
                </Card>
              </div>

              {/* PDF com dados opcionais */}
              <div className="shrink-0 rounded-lg border border-slate-700 bg-[#191f28] p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">PDF do atendimento (opcional)</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={patientId} className="text-xs text-slate-300">Paciente</label>
                    <input id={patientId} value={patient} onChange={e => setPatient(e.target.value)} placeholder="Paciente (ex.: iniciais)" className="h-10 rounded-md border border-slate-700 bg-[#10141b] px-3 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2CCBFF]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={physicianId} className="text-xs text-slate-300">Médico responsável</label>
                    <input id={physicianId} value={physician} onChange={e => setPhysician(e.target.value)} placeholder="Médico responsável" className="h-10 rounded-md border border-slate-700 bg-[#10141b] px-3 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2CCBFF]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={crmId} className="text-xs text-slate-300">CRM</label>
                    <input id={crmId} value={crm} onChange={e => setCrm(e.target.value)} placeholder="CRM" className="h-10 rounded-md border border-slate-700 bg-[#10141b] px-3 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2CCBFF]" />
                  </div>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">Esses dados entram só no PDF gerado neste aparelho. O app não envia nada.</p>
                <Button
                  onClick={exportPdf}
                  disabled={isExportingPdf || !generatedAt}
                  variant="outline"
                  size="sm"
                  className="mt-2 min-h-12 w-full border-transparent bg-[#7fd08a] font-semibold text-slate-950 hover:bg-green-300 hover:text-slate-950"
                >
                  {isExportingPdf ? <Loader2 className="w-4 h-4 mr-2 motion-safe:animate-spin" /> : <FileDown className="w-4 h-4 mr-2" />}
                  {isExportingPdf ? 'Gerando PDF...' : 'Exportar PDF'}
                </Button>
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
                  onClick={() => shareReport(report)}
                  aria-label="Compartilhar relatório"
                  title="Compartilhar relatório"
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-slate-600 bg-[#191f28] text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </Button>
                <Button
                  onClick={onShareEmail}
                  variant="outline"
                  size="sm"
                  className="min-h-12 border-slate-600 bg-[#191f28] text-slate-200 hover:bg-slate-800 hover:text-white"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Copiar para e-mail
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
