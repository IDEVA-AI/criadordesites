import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Zap, Info } from 'lucide-react';

interface CreditIndicatorProps {
  operation: string;
  cost: number;
  available?: number;
  variant?: 'default' | 'compact' | 'inline';
}

export function CreditIndicator({ 
  operation, 
  cost, 
  available, 
  variant = 'default' 
}: CreditIndicatorProps) {
  const canAfford = available === undefined || available >= cost;
  
  if (variant === 'compact') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant={canAfford ? "secondary" : "destructive"} 
            className="text-xs h-5 px-2"
          >
            <Zap className="h-3 w-3 mr-1" />
            {cost}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>{operation}: {cost} crédito{cost > 1 ? 's' : ''}</p>
          {available && (
            <p className="text-xs opacity-75">
              Você tem {available} créditos disponíveis
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    );
  }

  if (variant === 'inline') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-gray-600">
        <Zap className="h-3 w-3" />
        {cost} crédito{cost > 1 ? 's' : ''}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${
      canAfford 
        ? 'bg-blue-50 border-blue-200 text-blue-800' 
        : 'bg-red-50 border-red-200 text-red-800'
    }`}>
      <div className="flex items-center gap-1">
        <Zap className="h-4 w-4" />
        <span className="font-medium">{cost} crédito{cost > 1 ? 's' : ''}</span>
      </div>
      
      <div className="text-sm opacity-75">
        para {operation.toLowerCase()}
      </div>
      
      {available && (
        <div className="text-xs">
          ({available} disponíveis)
        </div>
      )}
      
      {!canAfford && (
        <div className="text-xs font-medium">
          Créditos insuficientes
        </div>
      )}
    </div>
  );
}

// Componente para mostrar custo de operações específicas
export function OperationCostBadge({ operation }: { operation: 'content' | 'strategic' | 'proposal' | 'description' }) {
  const costs = {
    content: { label: 'Gerar Conteúdo', cost: 1 },
    strategic: { label: 'Variáveis Estratégicas', cost: 5 },
    proposal: { label: 'Proposta de Negócio', cost: 2 },
    description: { label: 'Descrição de Negócio', cost: 3 }
  };

  const { label, cost } = costs[operation];
  
  return <CreditIndicator operation={label} cost={cost} variant="compact" />;
}