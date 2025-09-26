import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Sparkles, 
  Zap, 
  Gift, 
  Info, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useState } from 'react';
import { formatNumber } from '@/lib/formatters';

interface CreditStatusData {
  availableCredits: number;
  usedCredits: number;
  totalCredits: number;
  usagePercentage: number;
  recentTransactions: Array<{
    id: number;
    creditsUsed: number;
    operationType: string;
    description: string;
    createdAt: string;
  }>;
}

export function CreditStatusFriendly() {
  const [showDetails, setShowDetails] = useState(false);
  
  const { data: creditStatus, isLoading, error } = useQuery<CreditStatusData>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <Card className="w-full bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-200 rounded-full animate-pulse"></div>
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-blue-200 rounded w-3/4 animate-pulse"></div>
              <div className="h-3 bg-blue-100 rounded w-1/2 animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !creditStatus) {
    return (
      <Card className="w-full bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 text-yellow-700">
            <Gift className="h-6 w-6" />
            <div>
              <div className="font-medium">Créditos IA Disponíveis</div>
              <div className="text-sm opacity-75">Conectando ao sistema...</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getCreditColor = (credits: number) => {
    if (credits >= 50) return 'text-green-600';
    if (credits >= 20) return 'text-blue-600';
    if (credits >= 10) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCreditBadgeVariant = (credits: number) => {
    if (credits >= 20) return 'default';
    if (credits >= 10) return 'secondary';
    return 'destructive';
  };

  const getMotivationalMessage = (credits: number) => {
    if (credits >= 50) return 'Você está com muitos créditos! 🚀';
    if (credits >= 20) return 'Ótima quantidade de créditos disponíveis!';
    if (credits >= 10) return 'Você ainda tem bons créditos para usar';
    if (credits >= 5) return 'Seus créditos estão ficando baixos';
    return 'Hora de recarregar seus créditos!';
  };

  return (
    <Card className="w-full bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Seus Créditos IA
            </span>
          </div>
          <Badge variant={getCreditBadgeVariant(creditStatus.availableCredits)} className="px-3 py-1">
            {formatNumber(creditStatus.availableCredits)} créditos
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Main Credit Display */}
        <div className="text-center space-y-2">
          <div className={`text-3xl font-bold ${getCreditColor(creditStatus.availableCredits)}`}>
            {formatNumber(creditStatus.availableCredits)}
          </div>
          <div className="text-sm text-gray-600">
            {getMotivationalMessage(creditStatus.availableCredits)}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Usado: {formatNumber(creditStatus.usedCredits)}</span>
            <span>Total: {formatNumber(creditStatus.totalCredits)}</span>
          </div>
          <Progress 
            value={100 - creditStatus.usagePercentage} 
            className="h-2 bg-gray-200"
          />
        </div>

        {/* Quick Info */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 p-2 bg-blue-100 rounded-lg">
            <Zap className="h-4 w-4 text-blue-600" />
            <div>
              <div className="font-medium text-blue-800">Conteúdo</div>
              <div className="text-blue-600">1 crédito</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-purple-100 rounded-lg">
            <TrendingUp className="h-4 w-4 text-purple-600" />
            <div>
              <div className="font-medium text-purple-800">Estratégia</div>
              <div className="text-purple-600">5 créditos</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full text-xs h-8"
            onClick={() => setShowDetails(!showDetails)}
          >
            <Info className="h-3 w-3 mr-1" />
            {showDetails ? 'Ocultar Detalhes' : 'Ver Detalhes'}
          </Button>
          
          {creditStatus.availableCredits < 10 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div className="text-xs text-yellow-800">
                  <div className="font-medium mb-1">Créditos baixos!</div>
                  <div>Entre em contato com o suporte para recarregar seus créditos e continuar usando a IA.</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Detailed View */}
        {showDetails && (
          <div className="space-y-3 pt-3 border-t border-blue-200">
            <div className="text-sm font-medium text-gray-700">Como funcionam os créditos:</div>
            
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Cada operação de IA consome créditos</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Gerar seção de conteúdo: 1 crédito</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Criar variáveis estratégicas: 5 créditos</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Proposta de negócio: 2 créditos</span>
              </div>
            </div>

            {/* Recent Activity */}
            {creditStatus.recentTransactions && creditStatus.recentTransactions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
                  <Clock className="h-3 w-3" />
                  Atividade Recente
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {creditStatus.recentTransactions.slice(0, 2).map((transaction) => (
                    <div 
                      key={transaction.id}
                      className="flex justify-between items-center text-xs p-2 bg-white rounded border"
                    >
                      <div className="truncate flex-1 mr-2">
                        {transaction.description}
                      </div>
                      <div className="text-red-600 font-medium">
                        -{transaction.creditsUsed}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}