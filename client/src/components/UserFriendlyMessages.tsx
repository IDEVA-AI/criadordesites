import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  Zap,
  Gift,
  Heart
} from 'lucide-react';

interface MessageProps {
  type: 'success' | 'warning' | 'info' | 'error';
  children: React.ReactNode;
}

export function FriendlyMessage({ type, children }: MessageProps) {
  const icons = {
    success: <CheckCircle className="h-4 w-4 text-green-600" />,
    warning: <AlertTriangle className="h-4 w-4 text-yellow-600" />,
    info: <Info className="h-4 w-4 text-blue-600" />,
    error: <AlertTriangle className="h-4 w-4 text-red-600" />
  };

  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    error: 'bg-red-50 border-red-200 text-red-800'
  };

  return (
    <Alert className={styles[type]}>
      <div className="flex items-start gap-2">
        {icons[type]}
        <AlertDescription className="flex-1">
          {children}
        </AlertDescription>
      </div>
    </Alert>
  );
}

// Componentes específicos para diferentes situações
export function CreditLowWarning({ creditsLeft }: { creditsLeft: number }) {
  return (
    <FriendlyMessage type="warning">
      <div className="space-y-2">
        <div className="font-medium">Seus créditos estão acabando!</div>
        <div className="text-sm">
          Você ainda tem <Badge variant="outline">{creditsLeft} créditos</Badge> disponíveis.
          Entre em contato com o suporte para recarregar e continuar criando conteúdo incrível com IA.
        </div>
      </div>
    </FriendlyMessage>
  );
}

export function CreditSuccessMessage({ operation, creditsUsed }: { operation: string; creditsUsed: number }) {
  return (
    <FriendlyMessage type="success">
      <div className="space-y-1">
        <div className="font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          Conteúdo gerado com sucesso!
        </div>
        <div className="text-sm">
          {operation} criado usando {creditsUsed} crédito{creditsUsed > 1 ? 's' : ''}. 
          Continue criando projetos incríveis!
        </div>
      </div>
    </FriendlyMessage>
  );
}

export function WelcomeCreditsMessage() {
  return (
    <FriendlyMessage type="info">
      <div className="space-y-2">
        <div className="font-medium flex items-center gap-2">
          <Gift className="h-4 w-4" />
          Bem-vindo ao sistema de créditos IA!
        </div>
        <div className="text-sm space-y-1">
          <div>• Use créditos para gerar conteúdo profissional com IA</div>
          <div>• Cada operação tem um custo específico em créditos</div>
          <div>• Monitore seu uso no painel de controle</div>
        </div>
      </div>
    </FriendlyMessage>
  );
}

export function CreditExhaustedMessage() {
  return (
    <FriendlyMessage type="error">
      <div className="space-y-3">
        <div className="font-medium flex items-center gap-2">
          <Zap className="h-4 w-4" />
          Ops! Seus créditos acabaram
        </div>
        <div className="text-sm">
          Não se preocupe! Entre em contato com nosso suporte para recarregar seus créditos 
          e continuar criando conteúdo incrível para seus projetos.
        </div>
        <Button size="sm" className="mt-2" onClick={() => alert('Funcionalidade de contato em desenvolvimento')}>
          <Heart className="h-3 w-3 mr-1" />
          Falar com Suporte
        </Button>
      </div>
    </FriendlyMessage>
  );
}

export function OperationCostInfo({ operation, cost }: { operation: string; cost: number }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
      <Zap className="h-3 w-3" />
      <span>{operation}: {cost} crédito{cost > 1 ? 's' : ''}</span>
    </div>
  );
}