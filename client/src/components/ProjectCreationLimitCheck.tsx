import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  CheckCircle, 
  Sparkles, 
  Calendar,
  Gift,
  Crown
} from 'lucide-react';

interface MonthlyLimitData {
  currentMonth: string;
  projectsCreated: number;
  projectsRemaining: number;
  freeProjectsLimit: number;
  canCreateFreeProject: boolean;
  resetDate: string;
  isFreeTier: boolean;
}

interface ProjectCreationLimitCheckProps {
  onProceed?: () => void;
  onUpgrade?: () => void;
}

export function ProjectCreationLimitCheck({ onProceed, onUpgrade }: ProjectCreationLimitCheckProps) {
  const { data: limitData, isLoading, error } = useQuery<MonthlyLimitData>({
    queryKey: ['/api/monthly-limits/status'],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
              <div className="h-3 bg-gray-100 rounded w-1/2 animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !limitData) {
    return (
      <Alert className="max-w-md mx-auto">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Não foi possível verificar seus limites mensais. Você pode continuar criando o projeto.
        </AlertDescription>
      </Alert>
    );
  }

  const progressPercentage = (limitData.projectsCreated / limitData.freeProjectsLimit) * 100;
  const isNearLimit = limitData.projectsRemaining <= 1;
  const isAtLimit = !limitData.canCreateFreeProject;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="h-5 w-5 text-blue-600" />
          <span>Projetos Gratuitos</span>
          <Badge variant={isAtLimit ? "destructive" : isNearLimit ? "secondary" : "default"} className="ml-auto">
            {limitData.projectsRemaining} restantes
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Section */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Projetos criados</span>
            <span>{limitData.projectsCreated} de {limitData.freeProjectsLimit}</span>
          </div>
          <Progress 
            value={progressPercentage} 
            className={`h-2 ${
              isAtLimit 
                ? 'bg-red-100 [&>div]:bg-red-500' 
                : isNearLimit 
                  ? 'bg-yellow-100 [&>div]:bg-yellow-500'
                  : 'bg-green-100 [&>div]:bg-green-500'
            }`}
          />
        </div>

        {/* Status Message */}
        {isAtLimit ? (
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <div className="font-medium mb-1">Limite mensal atingido!</div>
              <div className="text-sm">
                Você já criou {limitData.freeProjectsLimit} projetos este mês. 
                Entre em contato com o suporte para aumentar seu limite ou aguarde até{' '}
                {new Date(limitData.resetDate).toLocaleDateString('pt-BR')}.
              </div>
            </AlertDescription>
          </Alert>
        ) : isNearLimit ? (
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <div className="font-medium mb-1">Quase no limite!</div>
              <div className="text-sm">
                Você pode criar apenas {limitData.projectsRemaining} projeto{limitData.projectsRemaining > 1 ? 's' : ''} gratuito{limitData.projectsRemaining > 1 ? 's' : ''} este mês.
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <div className="font-medium mb-1">Tudo certo para criar!</div>
              <div className="text-sm">
                Você ainda pode criar {limitData.projectsRemaining} projetos gratuitos este mês.
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Free Tier Benefits */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Gift className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Plano Gratuito Mensal</span>
          </div>
          <div className="text-xs text-blue-700 space-y-1">
            <div>• {limitData.freeProjectsLimit} projetos por mês</div>
            <div>• 100 créditos IA inclusos</div>
            <div>• Renovação automática todo mês</div>
            <div>• Próxima renovação: {new Date(limitData.resetDate).toLocaleDateString('pt-BR')}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {limitData.canCreateFreeProject ? (
            <Button 
              onClick={onProceed}
              className="w-full"
              size="lg"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Criar Projeto Gratuito
            </Button>
          ) : (
            <Button 
              onClick={onUpgrade}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Crown className="h-4 w-4 mr-2" />
              Falar com Suporte
            </Button>
          )}
          
          {isNearLimit && limitData.canCreateFreeProject && (
            <div className="text-xs text-center text-gray-600">
              Considere entrar em contato com o suporte se precisar criar mais projetos este mês.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}