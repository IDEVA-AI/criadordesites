import { ModernCreditStatus, CompactCreditStatus } from '@/components/ModernCreditStatus';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { ArrowLeft, TestTube2 } from 'lucide-react';

export default function CreditTest() {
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
        
        <Card className="max-w-4xl mx-auto mb-8">
          <CardHeader>
            <CardTitle className="text-center text-2xl flex items-center justify-center gap-2">
              <TestTube2 className="h-6 w-6" />
              Teste do Sistema de Créditos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold">Sistema de Créditos Simplificado</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-700 mb-2">✓ Créditos Iniciais</h4>
                  <p className="text-blue-600">100 créditos automáticos para novos usuários</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-700 mb-2">✓ Fluxo Completo</h4>
                  <p className="text-green-600">25 créditos por projeto completo (briefing → prompt)</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-700 mb-2">✓ Etapas Individuais</h4>
                  <p className="text-purple-600">25 créditos se executadas separadamente</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <h4 className="font-semibold text-orange-700 mb-2">✓ Projetos Mensais</h4>
                  <p className="text-orange-600">5 projetos gratuitos por mês + créditos extras</p>
                </div>
              </div>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* Full Credit Status */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Status Completo dos Créditos</h3>
                <ModernCreditStatus />
              </div>
              
              {/* Compact Credit Status */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Status Compacto (para Dashboard)</h3>
                  <CompactCreditStatus />
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Informações Técnicas</h3>
                  <div className="text-sm space-y-2 p-4 bg-gray-100 rounded-lg">
                    <p><strong>Endpoint:</strong> /api/credits/status</p>
                    <p><strong>Atualização:</strong> Automática a cada 30 segundos</p>
                    <p><strong>Cálculo:</strong> remainingCredits = totalCredits - usedCredits</p>
                    <p><strong>Projetos Possíveis:</strong> Math.floor(remainingCredits / 25)</p>
                  </div>
                  
                  <div className="text-sm space-y-2 p-4 bg-blue-100 rounded-lg">
                    <h4 className="font-semibold text-blue-700">Sistema Simplificado</h4>
                    <p><strong>Antes:</strong> Créditos segmentados por tipo de ação</p>
                    <p><strong>Agora:</strong> 20-25 créditos por fluxo completo do usuário</p>
                    <p><strong>Benefício:</strong> Mais simples de entender e calcular</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-gray-600 text-sm">
                O sistema agora oferece 100 créditos iniciais e cobra 25 créditos por projeto completo,
                permitindo que cada usuário crie aproximadamente 4 projetos completos com os créditos iniciais.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}