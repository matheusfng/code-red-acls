import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FeedbackData } from '@/hooks/useFeedback';

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (data: FeedbackData) => void;
  onSendEmail: (data: FeedbackData) => void;
}

const EMPTY: FeedbackData = { nome: '', email: '', tipo: 'Sugestão', mensagem: '' };

export const FeedbackDialog = ({ isOpen, onClose, onSend, onSendEmail }: FeedbackDialogProps) => {
  const [formData, setFormData] = useState<FeedbackData>(EMPTY);

  const valid = formData.mensagem.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid) {
      onSend(formData);
      setFormData(EMPTY);
    }
  };

  const handleEmail = () => {
    if (valid) {
      onSendEmail(formData);
      setFormData(EMPTY);
    }
  };

  const handleClose = () => {
    setFormData(EMPTY);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Enviar Feedback</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome" className="text-base font-medium">Nome (opcional)</Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                placeholder="Seu nome"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-base font-medium">Email (opcional)</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base font-medium">Tipo de Feedback</Label>
            <Select value={formData.tipo} onValueChange={(value: FeedbackData['tipo']) =>
              setFormData(prev => ({ ...prev, tipo: value }))
            }>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Sugestão">🚀 Sugestão</SelectItem>
                <SelectItem value="Bug">🐛 Bug</SelectItem>
                <SelectItem value="Melhoria">⚡ Melhoria</SelectItem>
                <SelectItem value="Outro">💡 Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mensagem" className="text-base font-medium">Mensagem</Label>
            <Textarea
              id="mensagem"
              value={formData.mensagem}
              onChange={(e) => setFormData(prev => ({ ...prev, mensagem: e.target.value }))}
              placeholder="Descreva sua sugestão, problema ou ideia..."
              rows={4}
              required
            />
          </div>

          <p className="text-xs leading-snug text-muted-foreground">
            O feedback vira uma issue pública no GitHub do projeto. Não inclua dados de paciente.
          </p>

          <div className="flex flex-col gap-2 pt-2">
            <Button type="submit" className="w-full" disabled={!valid}>
              Enviar pelo GitHub
            </Button>
            <Button type="button" variant="outline" onClick={handleEmail} className="w-full" disabled={!valid}>
              Prefiro enviar por e-mail
            </Button>
            <Button type="button" variant="ghost" onClick={handleClose} className="w-full">
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
