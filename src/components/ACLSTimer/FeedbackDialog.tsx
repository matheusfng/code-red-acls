import { useState } from 'react';
import { Bug, Lightbulb, Rocket, Zap } from 'lucide-react';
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

  const valid = formData.mensagem.trim().length > 0 && formData.mensagem.length <= 2000;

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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Enviar Feedback</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome" className="text-base font-medium">Nome (opcional)</Label>
              <Input
                id="nome"
                maxLength={100}
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                placeholder="Seu nome"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-base font-medium">Email (opcional)</Label>
              <Input
                id="email"
                maxLength={254}
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo-feedback" className="text-base font-medium">Tipo de Feedback</Label>
            <Select value={formData.tipo} onValueChange={(value: FeedbackData['tipo']) =>
              setFormData(prev => ({ ...prev, tipo: value }))
            }>
              <SelectTrigger id="tipo-feedback">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Sugestão"><Rocket aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Sugestão</SelectItem>
                <SelectItem value="Bug"><Bug aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Bug</SelectItem>
                <SelectItem value="Melhoria"><Zap aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Melhoria</SelectItem>
                <SelectItem value="Outro"><Lightbulb aria-hidden="true" className="mr-1 inline-block h-4 w-4 align-text-bottom" /> Outro</SelectItem>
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
              maxLength={2000}
              required
            />
          </div>

          <p className="text-xs leading-snug text-muted-foreground">
            O GitHub publica a mensagem em uma issue pública, sem os campos de nome e e-mail. Esses campos são usados apenas no e-mail. Não inclua dados pessoais ou de pacientes na mensagem.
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
