import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

import { buildPCRReport } from '@/utils/pcrReport';
import type { ReportData } from '@/utils/pcrReport';

export type { PCROutcome, ReportData } from '@/utils/pcrReport';

export const useAIReport = (reportSource: string) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ report: string; generatedAt: Date; source: string } | null>(null);
  const [generationError, setGenerationError] = useState('');
  const isStale = generated !== null && generated.source !== reportSource;
  const report = isStale ? '' : generated?.report ?? generationError;
  const generatedAt = isStale ? null : generated?.generatedAt ?? null;
  const [showReportPanel, setShowReportPanel] = useState(false);

  const generateReport = useCallback((data: ReportData, formatTime: (seconds: number) => string) => {
    setIsGenerating(true);
    setGenerationError('');
    
    try {
      const now = new Date();
      const report = buildPCRReport(data, formatTime, now);
      setGenerated({ report, generatedAt: now, source: reportSource });
      
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      setGenerated(null);
      setGenerationError('Erro ao gerar evolução médica. Tente novamente.');
      toast({
        title: "Erro",
        description: "Falha ao gerar relatório médico",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [reportSource]);

  const downloadReport = useCallback(() => {
    if (!report) return;
    
    try {
      const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const timestamp = new Date().toISOString().slice(0, 10);
      a.download = `Evolucao_Medica_PCR_${timestamp}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download do relatório iniciado",
      });
    } catch (error) {
      toast({
        title: "Erro no download",
        description: "Falha ao salvar o arquivo",
        variant: "destructive",
      });
    }
  }, [report]);

  const copyReport = useCallback(async (notify: boolean) => {
    if (!report) return false;
    
    try {
      await navigator.clipboard.writeText(report);
      if (notify) toast({
        title: "Copiado!",
        description: "Evolução médica copiada para área de transferência",
      });
      return true;
    } catch (error) {
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      try {
        textArea.value = report;
        document.body.appendChild(textArea);
        textArea.select();
        if (!document.execCommand('copy')) throw new Error('Cópia não confirmada');
        if (notify) toast({
          title: "Copiado!",
          description: "Evolução médica copiada para área de transferência",
        });
        return true;
      } catch {
        if (notify) toast({ title: 'Erro ao copiar', description: 'Não foi possível copiar o relatório.', variant: 'destructive' });
        return false;
      } finally {
        textArea.remove();
      }
    }
  }, [report]);

  const shareViaEmail = useCallback(async () => {
    if (!report) return;

    try {
      await navigator.clipboard.writeText(report);
      toast({ title: 'Relatório copiado', description: 'Cole o relatório no seu e-mail.' });
    } catch {
      toast({ title: 'Erro ao copiar', description: 'Não foi possível copiar o relatório.', variant: 'destructive' });
    }
  }, [report]);

  const clearReport = useCallback(() => {
    setGenerated(null);
    setGenerationError('');
    setShowReportPanel(false);
  }, []);

  return {
    isGenerating,
    isStale,
    report,
    generatedAt,
    showReportPanel,
    generateReport,
    downloadReport,
    copyToClipboard: () => copyReport(true),
    copyForWhatsApp: () => copyReport(false),
    shareViaEmail,
    clearReport,
    setShowReportPanel,
  };
};
