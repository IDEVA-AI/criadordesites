import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Sparkles, 
  ChevronRight, 
  Zap, 
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useState } from 'react';

interface CreditStatusData {
  availableCredits: number;
  usedCredits: number;
  totalCredits: number;
  usagePercentage: number;
  dailyUsage: number;
  recentTransactions: Array<{
    id: number;
    creditsUsed: number;
    operationType: string;
    description: string;
    createdAt: string;
  }>;
}

export function ModernCreditStatus() {
  const [showDetails, setShowDetails] = useState(false);
  
  const { data: creditStatus, isLoading, error } = useQuery<CreditStatusData>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <Card className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white border-gray-700">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-6 bg-gray-700 rounded w-20 animate-pulse"></div>
              <div className="h-6 bg-gray-700 rounded w-24 animate-pulse"></div>
            </div>
            <div className="h-3 bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4 animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !creditStatus) {
    return (
      <Card className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white border-gray-700">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <span className="text-lg font-medium">Créditos</span>
            </div>
            <div className="flex items-center gap-2 text-blue-400">
              <span className="text-sm">Carregando...</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const progressPercentage = Math.max(0, 100 - creditStatus.usagePercentage);
  const isLowCredits = creditStatus.availableCredits < 10;
  const isDailyLimitHigh = creditStatus.dailyUsage > 20;

  return (
    <Card className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white border-gray-700 hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <span className="text-lg font-medium">Créditos</span>
            </div>
            <div 
              className="flex items-center gap-2 text-blue-400 cursor-pointer hover:text-blue-300 transition-colors"
              onClick={() => setShowDetails(!showDetails)}
            >
              <span className="text-sm font-medium">{creditStatus.availableCredits} restantes</span>
              <ChevronRight className={`h-4 w-4 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Progress 
              value={progressPercentage} 
              className={`h-2 ${
                isLowCredits 
                  ? 'bg-red-900 [&>div]:bg-red-500' 
                  : 'bg-blue-900 [&>div]:bg-gradient-to-r [&>div]:from-blue-500 [&>div]:to-blue-400'
              }`}
            />
            
            {/* Status Message */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                {isLowCredits ? (
                  <>
                    <AlertCircle className="h-3 w-3 text-red-400" />
                    <span className="text-red-300">Créditos baixos - recarregue em breve</span>
                  </>
                ) : isDailyLimitHigh ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-yellow-400" />
                    <span className="text-yellow-300">Uso alto hoje - {creditStatus.dailyUsage} créditos</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-3 w-3 text-green-400" />
                    <span className="text-green-300">Créditos diários usados primeiro</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Detailed View */}
          {showDetails && (
            <div className="space-y-4 pt-4 border-t border-gray-700">
              {/* Usage Stats */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <div className="text-xl font-bold text-green-400">
                    {creditStatus.availableCredits}
                  </div>
                  <div className="text-xs text-gray-400">Disponíveis</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xl font-bold text-blue-400">
                    {creditStatus.usedCredits}
                  </div>
                  <div className="text-xs text-gray-400">Utilizados</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xl font-bold text-purple-400">
                    {creditStatus.dailyUsage || 0}
                  </div>
                  <div className="text-xs text-gray-400">Hoje</div>
                </div>
              </div>

              {/* Cost Information */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-300">Custos por operação:</div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center justify-between p-2 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Zap className="h-3 w-3 text-blue-400" />
                      <span className="text-xs">Conteúdo</span>
                    </div>
                    <Badge variant="secondary" className="bg-blue-900 text-blue-300 text-xs">
                      1 crédito
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-3 w-3 text-purple-400" />
                      <span className="text-xs">Estratégias</span>
                    </div>
                    <Badge variant="secondary" className="bg-purple-900 text-purple-300 text-xs">
                      5 créditos
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3 w-3 text-green-400" />
                      <span className="text-xs">Propostas</span>
                    </div>
                    <Badge variant="secondary" className="bg-green-900 text-green-300 text-xs">
                      2 créditos
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-yellow-400" />
                      <span className="text-xs">Descrições</span>
                    </div>
                    <Badge variant="secondary" className="bg-yellow-900 text-yellow-300 text-xs">
                      3 créditos
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              {creditStatus.recentTransactions && creditStatus.recentTransactions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-300">Atividade recente:</div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {creditStatus.recentTransactions.slice(0, 3).map((transaction) => (
                      <div 
                        key={transaction.id}
                        className="flex justify-between items-center text-xs p-2 bg-gray-800 rounded"
                      >
                        <div className="flex-1 truncate">
                          <div className="text-white">{transaction.description}</div>
                          <div className="text-gray-400">
                            {new Date(transaction.createdAt).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-red-900 text-red-300 border-red-700 text-xs ml-2">
                          -{transaction.creditsUsed}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              {isLowCredits && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full border-blue-600 text-blue-400 hover:bg-blue-900 hover:text-blue-300"
                  onClick={() => alert('Entre em contato com o suporte para recarregar seus créditos')}
                >
                  Recarregar Créditos
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}