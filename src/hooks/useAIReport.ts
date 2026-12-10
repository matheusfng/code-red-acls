import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

import { buildPCRReport } from '@/utils/pcrReport';
import type { ReportData } from '@/utils/pcrReport';
import type { Medication, Shock } from './useMedications';
import type { TimelineEvent } from './useTimeline';

export type { PCROutcome, ReportData } from '@/utils/pcrReport';

type ReportSnapshot = ReportData & {
  medications: Medication[];
  shockLog: Shock[];
  teamLeader: string;
  events: TimelineEvent[];
};

export const useAIReport = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ report: string; generatedAt: Date; snapshot: ReportSnapshot } | null>(null);
  const [generationError, setGenerationError] = useState('');
  const report = generated?.report ?? generationError;
  const generatedAt = generated?.generatedAt ?? null;
  const [showReportPanel, setShowReportPanel] = useState(false);

  const generateReport = useCallback((data: ReportSnapshot, formatTime: (seconds: number) => string) => {
    setIsGenerating(true);
    setGenerationError('');
    
    try {
      const now = new Date();
      const snapshot = structuredClone(data);
      const report = buildPCRReport(snapshot, formatTime, now);
      setGenerated({ report, generatedAt: now, snapshot });
      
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
  }, []);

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
        title: "Download concluído",
        description: "Relatório salvo com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro no download",
        description: "Falha ao salvar o arquivo",
        variant: "destructive",
      });
    }
  }, [report]);

  const copyToClipboard = useCallback(async () => {
    if (!report) return;
    
    try {
      await navigator.clipboard.writeText(report);
      toast({
        title: "Copiado!",
        description: "Evolução médica copiada para área de transferência",
      });
    } catch (error) {
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      try {
        textArea.value = report;
        document.body.appendChild(textArea);
        textArea.select();
        if (!document.execCommand('copy')) throw new Error('Cópia não confirmada');
        toast({
          title: "Copiado!",
          description: "Evolução médica copiada para área de transferência",
        });
      } catch {
        toast({ title: 'Erro ao copiar', description: 'Não foi possível copiar o relatório.', variant: 'destructive' });
      } finally {
        textArea.remove();
      }
    }
  }, [report]);

  const shareViaWhatsApp = useCallback(async () => {
    if (!report) return;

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
      toast({ title: 'Copiado!', description: 'Relatório copiado para a área de transferência.' });
    } catch {
      toast({ title: 'Erro ao compartilhar', description: 'Não foi possível copiar o relatório.', variant: 'destructive' });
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
    report,
    generatedAt,
    snapshot: generated?.snapshot ?? null,
    showReportPanel,
    generateReport,
    downloadReport,
    copyToClipboard,
    shareViaWhatsApp,
    shareViaEmail,
    clearReport,
    setShowReportPanel,
  };
};
