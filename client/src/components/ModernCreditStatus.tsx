import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Coins, CheckCircle2, AlertTriangle, Zap, ArrowUp } from "lucide-react";

interface CreditStatus {
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  percentageUsed: number;
  canCreateProject: boolean;
  creditCosts?: {
    strategicVariables: number;
    contentGeneration: number;
    completeProjectFlow: number;
  };
}

export function ModernCreditStatus() {
  const { data: creditStatus, isLoading, error } = useQuery<CreditStatus>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-emerald-200/50 dark:border-slate-700/50 shadow-xl">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-300 rounded"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !creditStatus) {
    return (
      <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
        <CardContent className="p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
          <p className="text-red-700 dark:text-red-300">Erro ao carregar status dos créditos</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = () => {
    if (creditStatus.percentageUsed >= 90) return 'from-red-500 to-rose-600';
    if (creditStatus.percentageUsed >= 70) return 'from-amber-500 to-orange-600';
    return 'from-emerald-500 to-teal-600';
  };

  const getStatusIcon = () => {
    if (!creditStatus.canCreateProject) {
      return <AlertTriangle className="h-5 w-5 text-red-500" />;
    }
    return <CheckCircle2 className="h-5 w-5 text-green-500" />;
  };

  const getStatusMessage = () => {
    const remainingCredits = creditStatus.remainingCredits;
    if (remainingCredits <= 10) {
      return {
        title: "Créditos Baixos",
        message: `Restam apenas ${remainingCredits} créditos este mês. Renovação automática no próximo ciclo.`,
        action: "Ver Detalhes"
      };
    }
    if (remainingCredits <= 25) {
      return {
        title: "Atenção aos Créditos",
        message: `${remainingCredits} créditos restantes este mês. Use com moderação.`,
        action: "Gerenciar Uso"
      };
    }
    return {
      title: "Créditos Mensais Disponíveis",
      message: `${remainingCredits} de 100 créditos disponíveis este mês para seus projetos.`,
      action: "Usar Créditos"
    };
  };

  const statusInfo = getStatusMessage();

  return (
    <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-emerald-200/50 dark:border-slate-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-3 bg-gradient-to-r from-emerald-500/5 to-blue-500/5 dark:from-emerald-500/10 dark:to-blue-500/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-r ${getStatusColor()} text-white shadow-lg`}>
              <Coins className="h-5 w-5" />
            </div>
            <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
              100 créditos
            </span>
          </CardTitle>
          {getStatusIcon()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Credit Progress */}
        <div className="space-y-4 p-4 bg-gradient-to-r from-emerald-50/50 to-blue-50/50 dark:from-slate-800/50 dark:to-slate-700/50 rounded-xl border border-emerald-100/50 dark:border-slate-600/50">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Créditos Mensais
            </span>
            <Badge className="text-xs bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700">
              {creditStatus.remainingCredits} disponíveis
            </Badge>
          </div>
          
          <div className="relative">
            <Progress 
              value={(creditStatus.remainingCredits / creditStatus.totalCredits) * 100} 
              className="h-4 bg-slate-200 dark:bg-slate-700 border border-slate-300/50 dark:border-slate-600/50"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-white drop-shadow-lg">
                {creditStatus.remainingCredits} disponíveis
              </span>
            </div>
          </div>
          
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">0 créditos</span>
            <span className="font-medium">{creditStatus.totalCredits} créditos</span>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center space-y-2 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-slate-800/80 dark:to-slate-700/80 border border-emerald-100 dark:border-slate-600">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            {statusInfo.message}
          </p>
        </div>

        {/* Credit Costs Info */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            Custos por Ação
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-800/30 rounded-lg border border-emerald-200/50 dark:border-emerald-700/50">
              <div className="font-bold text-emerald-800 dark:text-emerald-200">Projeto Completo</div>
              <div className="text-emerald-700 dark:text-emerald-300 font-semibold">{creditStatus.creditCosts?.completeProjectFlow || 25} créditos</div>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg border border-blue-200/50 dark:border-blue-700/50">
              <div className="font-bold text-blue-800 dark:text-blue-200">Por Etapa</div>
              <div className="text-blue-700 dark:text-blue-300 font-semibold">{creditStatus.creditCosts?.strategicVariables || 25} créditos</div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        {!creditStatus.canCreateProject && (
          <Button 
            className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl border-0"
            onClick={() => {
              // Redirect to credits purchase or contact support
              window.open('mailto:suporte@criadordesitesia.com?subject=Solicitação de Créditos', '_blank');
            }}
          >
            <ArrowUp className="h-5 w-5 mr-2" />
            {statusInfo.action}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// Compact version for dashboard
export function CompactCreditStatus() {
  const { data: creditStatus, isLoading } = useQuery<CreditStatus>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000,
  });

  if (isLoading || !creditStatus) {
    return (
      <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200/50 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-emerald-200 rounded w-3/4"></div>
            <div className="h-8 bg-emerald-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200/50 hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-emerald-500 rounded-lg">
            <Coins className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-emerald-700">Créditos Mensais</p>
            <p className="text-2xl font-bold text-emerald-900">
              {creditStatus.remainingCredits} disponíveis
            </p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="relative">
            <Progress 
              value={(creditStatus.remainingCredits / creditStatus.totalCredits) * 100} 
              className="h-3 bg-slate-200 border border-slate-300/50"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-white drop-shadow-md">
                {Math.round((creditStatus.remainingCredits / creditStatus.totalCredits) * 100)}%
              </span>
            </div>
          </div>
          <div className="flex justify-between text-xs text-emerald-600">
            <span>0</span>
            <span>{creditStatus.totalCredits}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}