import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export type PCROutcome = 'RCE' | 'OBITO' | 'EM_ANDAMENTO';

export interface ReportData {
  arrestType: string;
  startTime: Date | null;
  endTime: Date | null;
  totalSeconds: number;
  completedCycles: number;
  outcome: PCROutcome;
  outcomeTime: Date | null;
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

      // Formatação das datas e horas
      const formatDateTime = (date: Date) => {
        return `${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR')}`;
      };

      // Gerar conteúdo específico baseado no desfecho
      const getOutcomeSection = () => {
        const duration = formatTime(data.totalSeconds);
        const cyclesText = data.completedCycles > 0 ? ` (${data.completedCycles} ciclos completos de 2 minutos)` : '';
        
        switch (data.outcome) {
          case 'RCE':
            return `DESFECHO: RETORNO DA CIRCULAÇÃO ESPONTÂNEA (RCE)
Data/Hora do RCE: ${data.outcomeTime ? formatDateTime(data.outcomeTime) : 'Não registrado'}
Tempo total de PCR: ${duration}${cyclesText}

O paciente apresentou retorno da circulação espontânea após as manobras realizadas. Verificado pulso central palpável e melhora dos parâmetros vitais. Manobras de RCP suspensas e iniciados cuidados pós-ressuscitação conforme protocolo ACLS.

Medidas que contribuíram para o RCE:
${epinephrineCount > 0 ? `- Epinefrina 1mg EV (${epinephrineCount} doses)` : ''}
${defibrillationCount > 0 ? `- Desfibrilação (${defibrillationCount} choques)` : ''}
${cardioversionCount > 0 ? `- Cardioversão (${cardioversionCount} procedimentos)` : ''}
${checkedItemsList ? `- Correção de causas reversíveis: ${checkedItemsList}` : ''}

Paciente estável no momento, mantido em monitorização contínua e cuidados intensivos.`;

          case 'OBITO':
            return `DESFECHO: ÓBITO
Data/Hora do Óbito: ${data.outcomeTime ? formatDateTime(data.outcomeTime) : 'Não registrado'}
Tempo total de RCP: ${duration}${cyclesText}

Apesar de todas as manobras de reanimação cardiopulmonar realizadas conforme protocolo ACLS, o paciente não apresentou resposta às intervenções. Após ${duration} de manobras efetivas, foi declarado óbito conforme critérios médicos estabelecidos.

Medidas realizadas durante a RCP:
${epinephrineCount > 0 ? `- Epinefrina 1mg EV (${epinephrineCount} doses administradas a cada 3-5 minutos)` : '- Nenhuma medicação vasoativa administrada'}
${totalShocks > 0 ? `- Terapia elétrica: ${defibrillationCount} desfibrilações e ${cardioversionCount} cardioversões` : '- Nenhuma terapia elétrica aplicada'}
${checkedItemsList ? `- Causas reversíveis investigadas e tratadas: ${checkedItemsList}` : '- Protocolo 5Hs/5Ts não completado'}

Família comunicada sobre o desfecho e prestadas informações sobre os procedimentos realizados.`;

          default:
            return `SITUAÇÃO ATUAL: REANIMAÇÃO EM ANDAMENTO
Tempo decorrido: ${duration}${cyclesText}

Manobras de RCP mantidas conforme protocolo ACLS. Paciente permanece em parada cardiorrespiratória no momento desta evolução.

Medidas em curso:
${epinephrineCount > 0 ? `- Epinefrina 1mg EV (${epinephrineCount} doses administradas)` : '- Aguardando administração de epinefrina'}
${totalShocks > 0 ? `- Terapia elétrica: ${defibrillationCount} desfibrilações realizadas` : '- Nenhuma terapia elétrica aplicada até o momento'}
${checkedItemsList ? `- Causas reversíveis sendo investigadas: ${checkedItemsList}` : '- Protocolo 5Hs/5Ts em avaliação'}

Equipe mantendo manobras efetivas de ressuscitação.`;
        }
      };

      // Gerar evolução médica completa
      const currentDate = new Date().toLocaleDateString('pt-BR');
      const currentTime = new Date().toLocaleTimeString('pt-BR');
      
      const aiReport = `EVOLUÇÃO MÉDICA - PARADA CARDIORRESPIRATÓRIA

Data da Evolução: ${currentDate} - ${currentTime}

INÍCIO DA PARADA CARDIORRESPIRATÓRIA:
Data/Hora: ${data.startTime ? formatDateTime(data.startTime) : 'Não registrado'}
Tipo: ${data.arrestType || 'Não especificado'}

MANOBRAS DE RESSUSCITAÇÃO REALIZADAS:
Iniciadas imediatamente manobras de reanimação cardiopulmonar seguindo protocolo ACLS. Realizada ventilação com bolsa-válvula-máscara e compressões torácicas eficazes com frequência de 100-120/min. Acesso venoso periférico obtido para administração de medicações.

FARMACOTERAPIA INSTITUÍDA:
${epinephrineCount > 0 ? `- Epinefrina 1mg EV: ${epinephrineCount} doses administradas a cada 3-5 minutos` : '- Nenhuma medicação vasoativa administrada'}
${medicationTimeline ? `- Timeline de medicações: ${medicationTimeline}` : ''}

TERAPIA ELÉTRICA:
${totalShocks > 0 ? `- Desfibrilações: ${defibrillationCount} choques aplicados
- Cardioversões: ${cardioversionCount} procedimentos realizados
- Cronologia: ${shockTimeline}` : '- Nenhum procedimento elétrico realizado (ritmo não chocável)'}

PROTOCOLO DE CAUSAS REVERSÍVEIS (5H's/5T's):
${checkedItemsList ? `Investigadas e tratadas as seguintes causas: ${checkedItemsList}` : 'Avaliação sistemática das causas reversíveis em andamento conforme protocolo'}

${getOutcomeSection()}

Dr. Matheus Fachini Nascimento
CRM: _______
Especialista em Emergências Médicas`;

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