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
}

export const FeedbackDialog = ({ isOpen, onClose, onSend }: FeedbackDialogProps) => {
  const [formData, setFormData] = useState<FeedbackData>({
    nome: '',
    email: '',
    tipo: 'Sugestão',
    mensagem: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.nome && formData.email && formData.mensagem) {
      onSend(formData);
      setFormData({ nome: '', email: '', tipo: 'Sugestão', mensagem: '' });
    }
  };

  const handleClose = () => {
    setFormData({ nome: '', email: '', tipo: 'Sugestão', mensagem: '' });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Enviar Feedback</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="nome" className="text-base font-medium">Nome</Label>
            <Input
              id="nome"
              value={formData.nome}
              onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
              placeholder="Seu nome"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-base font-medium">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="seu@email.com"
              required
            />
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

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              Enviar Feedback
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};