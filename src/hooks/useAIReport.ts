import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface ReportData {
  arrestType: string;
  startTime: Date | null;
  endTime: Date | null;
  totalSeconds: number;
  completedCycles: number;
  medications: Array<{
    name: string;
    time: Date;
    totalTime: number;
  }>;
  shockLog: Array<{
    type: 'Desfibrilação' | 'Cardioversão';
    time: Date;
    totalTime: number;
    cycle: number;
  }>;
  checkedItems: Record<string, boolean>;
}

export const useAIReport = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState('');
  const [showReportPanel, setShowReportPanel] = useState(false);

  const generateReport = useCallback(async (data: ReportData, formatTime: (seconds: number) => string) => {
    setIsGenerating(true);
    
    try {
      const epinephrineCount = data.medications.filter(med => med.name === 'Epinefrina').length;
      const defibrillationCount = data.shockLog.filter(shock => shock.type === 'Desfibrilação').length;
      const cardioversionCount = data.shockLog.filter(shock => shock.type === 'Cardioversão').length;
      const totalShocks = defibrillationCount + cardioversionCount;
      
      // Criar timeline de medicações
      const medicationTimeline = data.medications.map(med => 
        `${med.name} em ${formatTime(med.totalTime)}`
      ).join(', ');
      
      // Criar timeline de choques
      const shockTimeline = data.shockLog.map(shock => 
        `${shock.type} em ${formatTime(shock.totalTime)} (Ciclo ${shock.cycle})`
      ).join(', ');
      
      // Checklist realizado
      const checkedItemsList = Object.entries(data.checkedItems)
        .filter(([, checked]) => checked)
        .map(([item]) => item.replace(/^(5 Hs|5 Ts)-/, ''))
        .join(', ');

      // Gerar evolução médica simulada com terminologia adequada
      const currentDate = new Date().toLocaleDateString('pt-BR');
      const currentTime = new Date().toLocaleTimeString('pt-BR');
      
      const aiReport = `EVOLUÇÃO MÉDICA - PARADA CARDIORRESPIRATÓRIA

${currentDate} - ${currentTime}

Paciente apresentou quadro de parada cardiorrespiratória do tipo ${data.arrestType || 'não especificado'} às ${data.startTime?.toLocaleTimeString('pt-BR') || 'horário não registrado'}.

Iniciadas manobras de reanimação cardiopulmonar seguindo protocolo ACLS. Realizada ventilação com bolsa-válvula-máscara e compressões torácicas eficazes com frequência de 100-120/min. Acesso venoso periférico obtido.

FARMACOTERAPIA INSTITUÍDA:
- Epinefrina 1mg EV: ${epinephrineCount} doses administradas a cada 3-5 minutos
${medicationTimeline ? `- Medicações complementares: ${medicationTimeline}` : '- Nenhuma medicação complementar administrada'}

TERAPIA ELÉTRICA:
${totalShocks > 0 ? `- Desfibrilações: ${defibrillationCount} choques aplicados
- Cardioversões: ${cardioversionCount} procedimentos realizados
- Timeline: ${shockTimeline}` : '- Nenhum procedimento elétrico realizado'}

PROTOCOLO 5H's/5T's:
${checkedItemsList ? `Investigadas e tratadas as seguintes causas reversíveis: ${checkedItemsList}.` : 'Avaliação sistemática das causas reversíveis em andamento.'}

DURAÇÃO E DESFECHO:
Manobras de RCP mantidas por ${formatTime(data.totalSeconds)} (${data.completedCycles} ciclos completos de 2 minutos).
${data.endTime ? `Procedimento finalizado às ${data.endTime.toLocaleTimeString('pt-BR')}.` : 'Reanimação em andamento no momento desta evolução.'}

Paciente ${data.endTime ? 'evoluiu conforme protocolo estabelecido' : 'permanece em manobras de reanimação cardiopulmonar'}.

Família orientada sobre a gravidade do quadro e procedimentos realizados.

Dr. Matheus Fachini Nascimento
CRM: _______`;

      setReport(aiReport);
      toast({
        title: "Evolução médica gerada",
        description: "Relatório médico gerado com sucesso",
      });
      
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      setReport('Erro ao gerar evolução médica. Tente novamente.');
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
      textArea.value = report;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Copiado!",
        description: "Evolução médica copiada para área de transferência",
      });
    }
  }, [report]);

  const shareViaWhatsApp = useCallback(() => {
    if (!report) return;
    
    const message = `*EVOLUÇÃO MÉDICA - PCR*\n*Dr. Matheus Fachini Nascimento*\n\n${report}\n\n_Gerado pelo ACLS Timer Pro_`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  }, [report]);

  const shareViaEmail = useCallback(() => {
    if (!report) return;
    
    const subject = encodeURIComponent(`Evolução Médica PCR - ${new Date().toLocaleDateString('pt-BR')}`);
    const body = encodeURIComponent(report);
    const emailUrl = `mailto:?subject=${subject}&body=${body}`;
    window.location.href = emailUrl;
  }, [report]);

  const clearReport = useCallback(() => {
    setReport('');
    setShowReportPanel(false);
  }, []);

  return {
    isGenerating,
    report,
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