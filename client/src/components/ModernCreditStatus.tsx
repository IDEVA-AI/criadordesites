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
    if (creditStatus.percentageUsed >= 90) return 'from-red-500 to-red-600';
    if (creditStatus.percentageUsed >= 70) return 'from-orange-500 to-orange-600';
    return 'from-green-500 to-green-600';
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
    <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <div className={`p-2 rounded-full bg-gradient-to-r ${getStatusColor()} text-white`}>
              <Coins className="h-4 w-4" />
            </div>
            Status dos Créditos
          </CardTitle>
          {getStatusIcon()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Credit Progress */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
              Créditos Utilizados
            </span>
            <Badge variant="outline" className="text-xs">
              {creditStatus.usedCredits}/{creditStatus.totalCredits}
            </Badge>
          </div>
          
          <div className="relative">
            <Progress 
              value={creditStatus.percentageUsed} 
              className="h-3 bg-gray-200 dark:bg-gray-700"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-white drop-shadow-sm">
                {creditStatus.percentageUsed}%
              </span>
            </div>
          </div>
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>0</span>
            <span className="font-semibold text-lg text-gray-900 dark:text-white">
              {creditStatus.remainingCredits} restantes
            </span>
            <span>{creditStatus.totalCredits}</span>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center space-y-2 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {statusInfo.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {statusInfo.message}
          </p>
        </div>

        {/* Credit Costs Info */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Custos por Ação
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
              <div className="font-medium text-blue-700 dark:text-blue-300">Projeto Completo</div>
              <div className="text-blue-600 dark:text-blue-400">{creditStatus.creditCosts?.completeProjectFlow || 25} créditos</div>
            </div>
            <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded">
              <div className="font-medium text-green-700 dark:text-green-300">Por Etapa</div>
              <div className="text-green-600 dark:text-green-400">{creditStatus.creditCosts?.strategicVariables || 25} créditos</div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        {!creditStatus.canCreateProject && (
          <Button 
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-105"
            onClick={() => {
              // Redirect to credits purchase or contact support
              window.open('mailto:suporte@criadordesitesia.com?subject=Solicitação de Créditos', '_blank');
            }}
          >
            <ArrowUp className="h-4 w-4 mr-2" />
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
    <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-100 dark:from-gray-700 dark:to-gray-800 rounded-lg">
      <Coins className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {creditStatus.remainingCredits} créditos
      </span>
      <Badge 
        variant={creditStatus.canCreateProject ? "default" : "destructive"}
        className="text-xs"
      >
        {creditStatus.canCreateProject ? "Ativo" : "Baixo"}
      </Badge>
    </div>
  );
}