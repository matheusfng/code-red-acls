import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileText, Download, Copy, Share2, Mail, ArrowLeft, Loader2, MessageCircle } from 'lucide-react';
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
  onCopyForWhatsApp: () => Promise<boolean>;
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
  onCopyForWhatsApp,
  onShareEmail,
}) => {
  const [whatsAppCopy, setWhatsAppCopy] = React.useState<{ generatedAt: Date; ok: boolean } | null>(null);
  const [copyingForWhatsApp, setCopyingForWhatsApp] = React.useState(false);
  const copyPending = React.useRef(false);
  const openWhatsAppOptions = async () => {
    if (copyPending.current || !generatedAt) return;
    copyPending.current = true;
    setWhatsAppCopy(null);
    setCopyingForWhatsApp(true);
    try {
      setWhatsAppCopy({ generatedAt, ok: await onCopyForWhatsApp() });
    } catch {
      setWhatsAppCopy({ generatedAt, ok: false });
    } finally {
      copyPending.current = false;
      setCopyingForWhatsApp(false);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="acls-report flex h-[94dvh] w-[calc(100%-1rem)] max-w-[440px] flex-col gap-3 overflow-hidden rounded-lg border-slate-700 bg-[#10141b] p-4 text-slate-100 md:max-w-3xl md:p-6 lg:max-w-5xl motion-reduce:animate-none [&>button]:rounded-full [&>button]:border [&>button]:border-slate-700 [&>button]:p-2">
        <DialogHeader className="shrink-0 border-b border-slate-700 pb-3 pr-10">
          <DialogTitle className="flex items-center gap-3 text-left text-lg font-semibold tracking-tight">
            <FileText className="h-9 w-9 shrink-0 rounded-md border border-slate-700 bg-slate-800 p-2 text-[#ff5b6e]" />
            Evolução Médica - PCR
          </DialogTitle>
        </DialogHeader>
        
        <div className="code-red-report-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto" tabIndex={0} role="region" aria-label="Conteúdo e ações do relatório">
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
              <div className="min-h-24 rounded-lg">
                <Card className="acls-glass rounded-lg text-slate-100">
                  <CardHeader className="border-b border-slate-700 px-4 py-3">
                    <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight"><FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> Evolução Médica</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 md:p-4">
                    <pre className="acls-report-copy whitespace-pre-wrap break-words rounded-md border border-slate-700 bg-[#10141b] p-4 font-sans text-sm leading-relaxed text-slate-300">
                      {report}
                    </pre>
                  </CardContent>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="code-red-report-grid grid shrink-0 grid-cols-2 gap-2 md:grid-cols-4">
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
                <Button
                  onClick={openWhatsAppOptions}
                  disabled={copyingForWhatsApp || !generatedAt}
                  variant="outline"
                  size="sm"
                  className="col-span-2 min-h-12 gap-2 border-slate-600 bg-[#191f28] text-slate-200 hover:bg-slate-800 hover:text-white md:col-span-4"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  {copyingForWhatsApp ? 'Copiando…' : 'Enviar para WhatsApp'}
                </Button>
              </div>
              {whatsAppCopy && whatsAppCopy.generatedAt === generatedAt && (
                <div className="shrink-0 rounded-lg border border-slate-700 bg-[#191f28] p-3 text-sm text-slate-200">
                  <p role="status">
                    {whatsAppCopy.ok
                      ? 'Relatório copiado. No celular, abra o app do WhatsApp; no computador, use o WhatsApp Web. Escolha uma conversa e cole o texto.'
                      : 'Não foi possível copiar. Tente Copiar ou baixe o TXT para compartilhar.'}
                  </p>
                  {whatsAppCopy.ok && (
                    <a href="https://web.whatsapp.com/" target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center text-cyan-300 underline underline-offset-4">
                      Abrir WhatsApp Web
                    </a>
                  )}
                </div>
              )}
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
