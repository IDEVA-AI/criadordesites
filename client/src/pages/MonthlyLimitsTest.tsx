import { ProjectCreationLimitCheck } from '@/components/ProjectCreationLimitCheck';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';

export default function MonthlyLimitsTest() {
  const handleProceed = () => {
    console.log('Creating project...');
    // Here you would navigate to project creation
  };

  const handleUpgrade = () => {
    console.log('Contacting support for upgrade...');
    // Here you would open support contact
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Dashboard
            </Button>
          </Link>
        </div>
        
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              Teste do Sistema de Limites Mensais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold">Verificação de Limites para Criação de Projeto</h3>
              <p className="text-gray-600">
                Este componente verifica se o usuário pode criar projetos gratuitos este mês.
                O sistema permite até 5 projetos gratuitos por mês.
              </p>
            </div>
            
            <ProjectCreationLimitCheck 
              onProceed={handleProceed}
              onUpgrade={handleUpgrade}
            />
            
            <div className="text-sm text-gray-500 text-center">
              <p>• Limite padrão: 5 projetos gratuitos por mês</p>
              <p>• Contagem reinicia automaticamente no primeiro dia de cada mês</p>
              <p>• Usuários podem solicitar aumento de limite via suporte</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}