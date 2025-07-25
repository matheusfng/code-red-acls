import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

interface FeedbackButtonProps {
  onClick: () => void;
}

export const FeedbackButton = ({ onClick }: FeedbackButtonProps) => {
  return (
    <Button
      onClick={onClick}
      size="lg"
      className="fixed bottom-6 right-6 z-50 rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
      aria-label="Enviar feedback"
    >
      <MessageCircle className="h-6 w-6" />
    </Button>
  );
};