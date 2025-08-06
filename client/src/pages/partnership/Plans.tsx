import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useNotification } from "@/hooks/use-notification";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Check, Crown, Zap, Rocket, ArrowLeft } from "lucide-react";

// Badge component inline definition since it might not exist
const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
    {children}
  </span>
);

interface Plan {
  id: number;
  planName: string;
  creditsAmount: number;
  originalPriceCents: number;
  partnershipPriceCents: number;
  description: string;
}

interface UserData {
  id: number;
  name: string;
  email: string;
}

export default function PartnershipPlans() {
  const [, setLocation] = useLocation();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>("smart");
  const { toast } = useToast();
  const { showSuccess, showError } = useNotification();

  const { data: plans, isLoading } = useQuery({
    queryKey: ["/api/partnership/plans"],
    queryFn: async () => {
      const response = await apiRequest("/api/partnership/plans");
      return response.json();
    },
  });

  useEffect(() => {
    // Recupera dados do usuário criado
    const storedData = sessionStorage.getItem('partnershipUser');
    if (storedData) {
      const data = JSON.parse(storedData);
      setUserData(data);
    } else {
      // Se não há dados do usuário, redireciona
      showError("Sessão expirada", "Faça o cadastro novamente.");
      setLocation("/partnership/validation");
    }
  }, [setLocation, toast]);

  const confirmPlanMutation = useMutation({
    mutationFn: async (planName: string) => {
      if (!userData) throw new Error("Dados do usuário não encontrados");
      
      const response = await apiRequest("/api/partnership/confirm-plan", {
        method: "POST",
        body: JSON.stringify({
          userId: userData.id,
          planName: planName,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        // Limpa dados temporários
        sessionStorage.removeItem('partnershipValidation');
        sessionStorage.removeItem('partnershipUser');
        
        showSuccess(
          "Plano confirmado!",
          "Sua conta foi ativada com sucesso. Redirecionando para o login..."
        );
        setTimeout(() => setLocation("/partnership/login"), 3000);
      } else {
        showError("Erro ao confirmar plano", data.error);
      }
    },
    onError: (error: any) => {
      showError(
        "Erro ao confirmar plano", 
        error.message || "Erro interno do sistema."
      );
    },
  });

  const handleConfirmPlan = () => {
    confirmPlanMutation.mutate(selectedPlan);
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  const getPlanIcon = (planName: string) => {
    switch (planName) {
      case 'smart': return <Zap className="h-6 w-6" />;
      case 'pro': return <Crown className="h-6 w-6" />;
      case 'plus': return <Rocket className="h-6 w-6" />;
      default: return <Zap className="h-6 w-6" />;
    }
  };

  if (isLoading || !userData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Seleção de Plano
          </h2>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Olá, <strong>{userData.name}</strong>! Escolha seu plano da parceria
          </p>
          <div className="mt-6 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 max-w-3xl mx-auto">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-1 mt-0.5">
                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1 text-sm">
                <p className="text-blue-700 dark:text-blue-300 font-medium mb-1">
                  Bolsa de Estudo Ativa
                </p>
                <p className="text-blue-600 dark:text-blue-400 leading-relaxed">
                  Como estudante validado, você tem acesso gratuito ao <strong>Plano Smart</strong> enquanto mantiver sua matrícula ativa na escola de negócios. Este benefício é parte da nossa parceria educacional.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {plans?.map((plan: Plan) => (
            <Card
              key={plan.id}
              className={`relative cursor-pointer transition-all ${
                selectedPlan === plan.planName
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'hover:shadow-md'
              } ${plan.planName === 'smart' ? 'border-green-200 bg-green-50 dark:bg-green-950' : ''}`}
              onClick={() => setSelectedPlan(plan.planName)}
            >
              {plan.planName === 'smart' && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-green-600 text-white">
                  Parceria Escola
                </Badge>
              )}
              
              <CardHeader className="text-center">
                <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                  plan.planName === 'smart' ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400' :
                  plan.planName === 'pro' ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400' :
                  'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400'
                }`}>
                  {getPlanIcon(plan.planName)}
                </div>
                
                <CardTitle className="capitalize">
                  Plano {plan.planName}
                </CardTitle>
                
                <div className="space-y-1">
                  {plan.partnershipPriceCents < plan.originalPriceCents ? (
                    <>
                      <p className="text-lg text-gray-500 line-through">
                        {formatPrice(plan.originalPriceCents)}
                      </p>
                      {plan.partnershipPriceCents === 0 ? (
                        <div className="space-y-1">
                          <p className="text-3xl font-bold text-green-600 animate-pulse">
                            R$ 0,00
                          </p>
                          <div className="bg-green-100 dark:bg-green-900 px-3 py-1 rounded-full">
                            <p className="text-xs font-semibold text-green-700 dark:text-green-300">
                              🎓 BENEFÍCIO ESTUDANTE
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-2xl font-bold text-blue-600">
                          {formatPrice(plan.partnershipPriceCents)}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatPrice(plan.originalPriceCents)}
                    </p>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <CardDescription className="text-center mb-4">
                  {plan.description}
                </CardDescription>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{plan.creditsAmount} créditos mensais</span>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{Math.floor(plan.creditsAmount / 40)} requisições completas</span>
                  </div>
                  
                  {plan.planName === 'smart' && (
                    <div className="flex items-center justify-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Bolsa de estudo ativa</span>
                    </div>
                  )}
                </div>

                {selectedPlan === plan.planName && (
                  <div className="mt-4 p-2 bg-blue-50 dark:bg-blue-950 rounded-md">
                    <p className="text-xs text-blue-600 dark:text-blue-400 text-center">
                      ✓ Plano selecionado
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center space-y-4">
          <Button
            onClick={handleConfirmPlan}
            disabled={confirmPlanMutation.isPending}
            size="lg"
            className="px-8"
          >
            {confirmPlanMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Confirmando...
              </>
            ) : (
              "Confirmar Plano"
            )}
          </Button>

          <div>
            <Button
              variant="ghost"
              onClick={() => setLocation("/partnership/register")}
              className="text-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao cadastro
            </Button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Após confirmar o plano, você poderá fazer login e começar a usar o sistema.
            <br />
            O Plano Smart é gratuito exclusivamente para alunos da escola parceira.
          </p>
        </div>
      </div>
    </div>
  );
}