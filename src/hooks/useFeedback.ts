import { useState, useRef, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface FeedbackData {
  nome: string;
  email: string;
  tipo: 'Sugestão' | 'Bug' | 'Melhoria' | 'Outro';
  mensagem: string;
}

const ISSUES_URL = 'https://github.com/matheusfng/code-red-acls/issues/new';
const FEEDBACK_EMAIL = 'matheusfnkcoal@gmail.com';

const buildBody = (data: FeedbackData, includeContact: boolean) => [
  `**Tipo:** ${data.tipo}`,
  includeContact && data.nome.trim() ? `**Nome:** ${data.nome.trim()}` : null,
  includeContact && data.email.trim() ? `**Contato:** ${data.email.trim()}` : null,
  '',
  data.mensagem.trim(),
  '',
  '---',
  '_Enviado pelo botão de feedback do Code Red_',
].filter((l): l is string => l !== null).join('\n');

export const useFeedback = () => {
  const [isOpen, setIsOpen] = useState(false);
  const notice = useRef<ReturnType<typeof toast> | null>(null);
  const dismissFeedbackNotice = useCallback(() => { notice.current?.dismiss(); notice.current = null; }, []);

  const openDialog = () => setIsOpen(true);
  const closeDialog = () => setIsOpen(false);

  // Canal principal: issue pública no GitHub (sem servidor).
  const sendFeedback = (data: FeedbackData) => {
    const title = `[Code Red] ${data.tipo}`;
    const url = `${ISSUES_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(buildBody(data, false))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    dismissFeedbackNotice();
    notice.current = toast({
      title: 'Abrindo o GitHub',
      description: 'Seu feedback vira uma issue pública no GitHub. Revise a mensagem antes de publicar; não inclua dados pessoais ou de pacientes.',
    });
    closeDialog();
  };

  // Alternativa: e-mail direto para o autor.
  const sendFeedbackByEmail = (data: FeedbackData) => {
    const subject = `[Code Red] Feedback - ${data.tipo}`;
    const url = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBody(data, true))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    dismissFeedbackNotice();
    notice.current = toast({
      title: 'Abrindo seu e-mail',
      description: 'O feedback vai direto para o autor do Code Red.',
    });
    closeDialog();
  };

  return {
    isOpen,
    openDialog,
    closeDialog,
    sendFeedback,
    sendFeedbackByEmail,
    dismissFeedbackNotice,
  };
};
