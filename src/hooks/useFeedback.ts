import { useState } from 'react';
import { toast } from '@/hooks/use-toast';

export interface FeedbackData {
  nome: string;
  email: string;
  tipo: 'Sugestão' | 'Bug' | 'Melhoria' | 'Outro';
  mensagem: string;
}

export const useFeedback = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openDialog = () => setIsOpen(true);
  const closeDialog = () => setIsOpen(false);

  const sendFeedback = (data: FeedbackData) => {
    const emailSubject = `[ACLS Timer Pro] Feedback - ${data.tipo}`;
    const emailBody = `
---
FEEDBACK DO USUÁRIO
---

Nome: ${data.nome}
Email: ${data.email}
Tipo: ${data.tipo}
Data: ${new Date().toLocaleDateString('pt-BR')}

Mensagem:
${data.mensagem}

---
Enviado via ACLS Timer Pro
`.trim();

    const mailtoLink = `mailto:aclstimerpro@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    window.open(mailtoLink, '_blank');
    
    toast({
      title: "Feedback enviado!",
      description: "Obrigado por nos ajudar a melhorar o ACLS Timer Pro.",
    });
    
    closeDialog();
  };

  return {
    isOpen,
    openDialog,
    closeDialog,
    sendFeedback
  };
};