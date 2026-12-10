import { jsPDF } from 'jspdf';
import notoSansRegular from '../assets/fonts/NotoSans-Regular.ttf.base64?raw';
import notoSansBold from '../assets/fonts/NotoSans-Bold.ttf.base64?raw';
import type { DebriefFinding } from './debrief';

export interface PdfEvent {
  sequence: number;
  time: Date;
  totalTime: number;
  cycle?: number;
  label: string;
  detail?: string;
}

export interface PdfData {
  arrestType: string;
  startTime: Date | null;
  endTime: Date | null;
  totalSeconds: number;
  completedCycles: number;
  outcome: string;
  outcomeTime: Date | null;
  teamLeader: string;
  medications: Array<{ name: string; time: Date; totalTime: number }>;
  shockLog: Array<{ type: string; time: Date; totalTime: number; cycle: number }>;
  timeline: PdfEvent[];
  findings: DebriefFinding[];
  checkedItems: Record<string, boolean>;
  patient?: string;
  physician?: string;
  crm?: string;
}

const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const fmtDate = (d: Date) => d.toLocaleDateString('pt-BR');
const fmtHora = (d: Date) => d.toLocaleTimeString('pt-BR');

// PDF montado no aparelho, sem envio a servidor. Dados de paciente/medico
// sao opcionais e so existem no arquivo gerado.
export function buildSessionPdf(d: PdfData): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('NotoSans-Regular.ttf', notoSansRegular);
  doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
  doc.addFileToVFS('NotoSans-Bold.ttf', notoSansBold);
  doc.addFont('NotoSans-Bold.ttf', 'NotoSans', 'bold');
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = 18;

  const ensureSpace = (h: number) => {
    if (y + h > 280) { doc.addPage(); y = 18; }
  };
  const line = (txt: string, size = 10, bold = false, gap = 5.5) => {
    ensureSpace(gap);
    doc.setFontSize(size);
    doc.setFont('NotoSans', bold ? 'bold' : 'normal');
    const wrapped = doc.splitTextToSize(txt, pageW - margin * 2);
    for (const w of wrapped) { ensureSpace(gap); doc.text(w, margin, y); y += gap; }
  };
  const section = (title: string) => {
    y += 3;
    ensureSpace(12);
    doc.setDrawColor(60);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageW - margin, y);
    y += 6;
    line(title, 12, true, 6);
  };

  // Cabecalho
  doc.setFontSize(16);
  doc.setFont('NotoSans', 'bold');
  doc.text('Code Red - Relatório do Atendimento de PCR', margin, y);
  y += 7;
  line(`Gerado em: ${fmtDate(new Date())} às ${fmtHora(new Date())}. Documento auxiliar de documentação; revisar antes de anexar ao prontuário.`, 9);

  section('Identificação (opcional)');
  line(`Paciente: ${d.patient?.trim() || 'não informado'}`, 10);
  line(`Médico responsável: ${d.physician?.trim() || '____________________'}   CRM: ${d.crm?.trim() || '__________'}`, 10);
  if (d.teamLeader) line(`Líder da equipe: ${d.teamLeader}`, 10);

  section('Resumo');
  line(`Ritmo/tipo selecionado: ${d.arrestType || 'não registrado'}`);
  line(`Início: ${d.startTime ? `${fmtDate(d.startTime)} às ${fmtHora(d.startTime)}` : 'não registrado'}`);
  line(`Término: ${d.endTime ? `${fmtDate(d.endTime)} às ${fmtHora(d.endTime)}` : 'não registrado'}`);
  line(`Duração total: ${fmtTime(d.totalSeconds)} · Ciclos de 2 min completos: ${d.completedCycles}`);
  line(`Desfecho: ${d.outcome === 'RCE' ? 'Retorno da circulação espontânea (RCE)' : d.outcome === 'OBITO' ? 'Óbito' : 'Não registrado'}${d.outcomeTime ? ` às ${fmtHora(d.outcomeTime)}` : ''}`);

  section('Medicações');
  if (d.medications.length === 0) line('Nenhuma medicação registrada.');
  else {
    const counts = new Map<string, number>();
    d.medications.forEach(m => counts.set(m.name, (counts.get(m.name) || 0) + 1));
    line(`Totais: ${[...counts.entries()].map(([n, c]) => `${n} ${c}x`).join(', ')}`);
    d.medications.forEach(m => line(`- ${m.name} · +${fmtTime(m.totalTime)} · ${fmtHora(m.time)}`, 9));
  }

  section('Choques');
  if (d.shockLog.length === 0) line('Nenhum choque registrado.');
  else d.shockLog.forEach(s => line(`- ${s.type} · +${fmtTime(s.totalTime)} · ${fmtHora(s.time)} · ciclo ${s.cycle}`, 9));

  section('Linha do tempo');
  if (d.timeline.length === 0) line('Sem eventos registrados.');
  else d.timeline.forEach(e =>
    line(`+${fmtTime(e.totalTime)} · ${fmtHora(e.time)}${e.cycle !== undefined ? ` · ciclo ${e.cycle}` : ''} · ${e.label}${e.detail ? ` (${e.detail})` : ''}`, 9));

  if (d.findings.length > 0) {
    section('Revisão do atendimento (educativa)');
    d.findings.forEach(f => line(`- [${f.severity === 'atencao' ? 'Atenção' : 'Observação'}] ${f.title}: ${f.detail}`, 9));
  }

  const checked = Object.entries(d.checkedItems).filter(([, v]) => v).map(([k]) => k);
  if (checked.length > 0) {
    section('Checklist de causas reversíveis revisado');
    checked.forEach(c => line(`- ${c}`, 9));
  }

  section('Declaração do médico');
  line('Declaro que os registros acima refletem o atendimento por mim realizado/acompanhado.', 10);
  y += 14;
  ensureSpace(20);
  doc.setDrawColor(0);
  doc.line(margin, y, pageW / 2 + 10, y);
  y += 5;
  line('Assinatura do médico', 9);
  line(`Data: ____/____/______`, 10);

  return doc;
}
