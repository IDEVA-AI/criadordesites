import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, Zap, TrendingUp, AlertTriangle } from 'lucide-react';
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

export function CreditStatus() {
  const { data: creditStatus, isLoading, error } = useQuery<CreditStatusData>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Status de Créditos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !creditStatus) {
    return (
      <Card className="w-full border-red-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">Erro ao carregar status de créditos</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (percentage: number) => {
    if (percentage < 20) return 'text-red-600';
    if (percentage < 50) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 20) return 'bg-red-500';
    if (percentage < 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Status de Créditos
          </div>
          <Badge variant={creditStatus.availableCredits < 10 ? "destructive" : "default"}>
            {creditStatus.availableCredits} disponíveis
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Credit Overview */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-green-600">
              {formatNumber(creditStatus.availableCredits)}
            </div>
            <div className="text-xs text-muted-foreground">Disponíveis</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {formatNumber(creditStatus.usedCredits)}
            </div>
            <div className="text-xs text-muted-foreground">Utilizados</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-600">
              {formatNumber(creditStatus.totalCredits)}
            </div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
        </div>

        {/* Usage Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Uso de Créditos</span>
            <span className={getStatusColor(100 - creditStatus.usagePercentage)}>
              {creditStatus.usagePercentage.toFixed(1)}%
            </span>
          </div>
          <Progress 
            value={creditStatus.usagePercentage} 
            className="h-2"
          />
        </div>

        {/* Credit Cost Information */}
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Zap className="h-3 w-3" />
            <span>Custos por operação:</span>
          </div>
          <div className="pl-4 space-y-1">
            <div>• Seção de conteúdo: 1 crédito</div>
            <div>• Variáveis estratégicas: 5 créditos</div>
            <div>• Proposta de negócio: 2 créditos</div>
            <div>• Descrição de negócio: 3 créditos</div>
          </div>
        </div>

        {/* Recent Activity */}
        {creditStatus.recentTransactions && creditStatus.recentTransactions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1 text-sm font-medium">
              <TrendingUp className="h-3 w-3" />
              Atividade Recente
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {creditStatus.recentTransactions.slice(0, 3).map((transaction) => (
                <div 
                  key={transaction.id}
                  className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded"
                >
                  <div>
                    <div className="font-medium">{transaction.description}</div>
                    <div className="text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    -{transaction.creditsUsed}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Low Credit Warning */}
        {creditStatus.availableCredits < 10 && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <div className="text-sm text-yellow-800">
              Seus créditos estão acabando. Entre em contato com o administrador para adicionar mais créditos.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}