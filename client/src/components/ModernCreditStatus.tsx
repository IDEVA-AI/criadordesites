import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Coins, Zap, ArrowUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface CreditStatus {
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  canCreateProject: boolean;
  percentageUsed: number;
  creditCosts: {
    completeProjectFlow: number;
    strategicVariables: number;
    contentGeneration: number;
    promptGeneration: number;
  };
}

export function ModernCreditStatus() {
  const { data: creditStatus, isLoading, error } = useQuery<CreditStatus>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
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
    if (!creditStatus.canCreateProject) {
      return {
        title: "Créditos Insuficientes",
        message: "Você precisa de mais créditos para criar projetos",
        action: "Adquirir Créditos"
      };
    }
    
    if (creditStatus.percentageUsed >= 80) {
      return {
        title: "Poucos Créditos Restantes",
        message: `Você pode criar mais ${Math.floor(creditStatus.remainingCredits / 25)} projeto(s)`,
        action: "Considere Adquirir Mais"
      };
    }
    
    return {
      title: "Créditos Disponíveis",
      message: `Você pode criar ${Math.floor(creditStatus.remainingCredits / 25)} projeto(s) completo(s)`,
      action: "Criar Projeto"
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
              Status dos Créditos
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
              Créditos Utilizados
            </span>
            <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-700 dark:border-emerald-700 dark:text-emerald-300">
              {creditStatus.usedCredits}/{creditStatus.totalCredits}
            </Badge>
          </div>
          
          <div className="relative">
            <Progress 
              value={creditStatus.percentageUsed} 
              className="h-4 bg-slate-200 dark:bg-slate-700 border border-slate-300/50 dark:border-slate-600/50"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-white drop-shadow-lg">
                {creditStatus.percentageUsed}%
              </span>
            </div>
          </div>
          
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">0</span>
            <span className="font-bold text-xl bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
              {creditStatus.remainingCredits} restantes
            </span>
            <span className="font-medium">{creditStatus.totalCredits}</span>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center space-y-3 p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-slate-800/80 dark:to-slate-700/80 border border-emerald-100 dark:border-slate-600">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
            {statusInfo.title}
          </h3>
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
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <Coins className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-500">Carregando...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-emerald-50 via-white to-blue-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 rounded-xl border border-emerald-200/50 dark:border-slate-600/50 shadow-md">
      <Coins className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
        {creditStatus.remainingCredits} créditos
      </span>
      <Badge 
        variant={creditStatus.canCreateProject ? "default" : "destructive"}
        className={`text-xs font-semibold ${
          creditStatus.canCreateProject 
            ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700" 
            : "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700"
        }`}
      >
        {creditStatus.canCreateProject ? "Ativo" : "Baixo"}
      </Badge>
    </div>
  );
}