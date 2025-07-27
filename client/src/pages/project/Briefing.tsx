import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import ProjectHeader from "@/components/layout/ProjectHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { FileText, Zap, ArrowRight, Save } from "lucide-react";
import type { Project, Briefing } from "@/types/project";

export default function BriefingPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);

  const [briefingData, setBriefingData] = useState<Partial<Briefing>>({});
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch project data
  const { data: project, isLoading: projectLoading, error: projectError } = useQuery({
    queryKey: ["/api/projects", projectId],
  });

  // Fetch briefing data
  const { data: briefing, isLoading: briefingLoading, error: briefingError } = useQuery({
    queryKey: ["/api/projects", projectId, "briefing"],
  });

  // Handle errors
  useEffect(() => {
    if (projectError && isUnauthorizedError(projectError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
    if (briefingError && isUnauthorizedError(briefingError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [projectError, briefingError, toast]);

  // Initialize briefing data when loaded
  useEffect(() => {
    if (briefing) {
      setBriefingData(briefing);
    }
  }, [briefing]);

  // Save briefing mutation
  const saveBriefing = useMutation({
    mutationFn: async (data: Partial<Briefing>) => {
      return await apiRequest(`/api/projects/${projectId}/briefing`, {
        method: "POST",
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "briefing"] });
      setHasChanges(false);
      toast({
        title: "Briefing salvo",
        description: "Suas alterações foram salvas com sucesso.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Não foi possível salvar o briefing.",
        variant: "destructive",
      });
    },
  });

  // AI generation mutation
  const generateAI = useMutation({
    mutationFn: async (data: { type: string; context?: any }) => {
      const response = await apiRequest("/api/ai/generate", {
        method: "POST",
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: "Não foi possível gerar o conteúdo com IA.",
        variant: "destructive",
      });
    },
  });

  // Strategic Variables generation mutation
  const generateStrategicVariables = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(`/api/projects/${projectId}/generate-strategic-variables`, {
        method: "POST"
      });
      return response.json();
    },
    onSuccess: (data) => {
      setBriefingData(prev => ({ 
        ...prev, 
        strategicVariables: data.strategicVariables 
      }));
      setHasChanges(true);
      toast({
        title: "Variáveis Estratégicas Geradas",
        description: "As 13 variáveis estratégicas foram geradas com sucesso pela IA.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: "Não foi possível gerar as variáveis estratégicas.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: keyof Briefing, value: string) => {
    setBriefingData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    saveBriefing.mutate(briefingData);
  };

  const handleGenerateCompleteBriefing = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'briefing', 
        context: { 
          companyName: (project as Project)?.companyName,
          segment: (project as Project)?.segment,
          siteType: (project as Project)?.siteType
        } 
      });
      
      setBriefingData(prev => ({ ...prev, ...result.content }));
      setHasChanges(true);
      toast({
        title: "Briefing gerado",
        description: "O briefing foi gerado com sucesso pela IA.",
      });
    } catch (error) {
      console.error("Error generating briefing:", error);
    }
  };

  const handleContinue = async () => {
    if (hasChanges) {
      await saveBriefing.mutateAsync(briefingData);
    }
    setLocation(`/projeto/${projectId}/conteudo`);
  };

  const isValid = briefingData.strategicVariables?.what_i_offer && 
                  briefingData.strategicVariables?.business_sector && 
                  briefingData.strategicVariables?.competitive_differential &&
                  briefingData.strategicVariables?.target_audience &&
                  briefingData.strategicVariables?.audience_challenges &&
                  briefingData.strategicVariables?.strategic_objective &&
                  briefingData.strategicVariables?.final_promise;

  if (projectLoading || briefingLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Carregando projeto...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Projeto não encontrado</p>
          <Button onClick={() => setLocation('/')} className="mt-4">
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ProjectHeader project={project as Project} currentStep={1} />

      <main className="max-w-4xl mx-auto p-6">
        <Card className="shadow-sm border border-gray-200">
          <CardContent className="p-8">
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Briefing Estratégico</h2>
                  <p className="text-gray-600">Defina os objetivos e diretrizes do projeto</p>
                </div>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                <p className="text-blue-800 text-sm">
                  <strong>Dica:</strong> Seja específico e detalhado nas suas respostas. Quanto mais informações você fornecer, melhor será o resultado final do seu site.
                </p>
              </div>
            </div>

            <div className="space-y-8">
              {/* Strategic Variables Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="what_i_offer" className="text-sm font-semibold text-gray-900 mb-3 block">
                    O que eu ofereço *
                    <span className="text-gray-500 font-normal ml-1">- Descrição dos serviços/produtos</span>
                  </Label>
                  <Textarea
                    id="what_i_offer"
                    placeholder="Ex: Serviços veterinários especializados e produtos de qualidade para pets..."
                    rows={3}
                    value={briefingData.strategicVariables?.what_i_offer || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          what_i_offer: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="business_sector" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Setor de atuação *
                    <span className="text-gray-500 font-normal ml-1">- Área específica de mercado</span>
                  </Label>
                  <Input
                    id="business_sector"
                    placeholder="Ex: Saúde Animal e Pet Care, Tecnologia, Medicina..."
                    value={briefingData.strategicVariables?.business_sector || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          business_sector: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="competitive_differential" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Diferencial competitivo principal *
                  <span className="text-gray-500 font-normal ml-1">- O que nos torna únicos</span>
                </Label>
                <Textarea
                  id="competitive_differential"
                  placeholder="Ex: Atendimento personalizado com foco no bem-estar animal e orientação aos tutores..."
                  rows={3}
                  value={briefingData.strategicVariables?.competitive_differential || ""}
                  onChange={(e) => {
                    setBriefingData(prev => ({
                      ...prev,
                      strategicVariables: {
                        ...prev.strategicVariables,
                        competitive_differential: e.target.value
                      }
                    }));
                    setHasChanges(true);
                  }}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="target_audience" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Público-alvo *
                    <span className="text-gray-500 font-normal ml-1">- Perfis e segmentos</span>
                  </Label>
                  <Textarea
                    id="target_audience"
                    placeholder="Ex: Tutores de pets que buscam cuidados de qualidade para seus animais..."
                    rows={3}
                    value={briefingData.strategicVariables?.target_audience || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          target_audience: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="audience_challenges" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Desafios do público *
                    <span className="text-gray-500 font-normal ml-1">- Dores e problemas</span>
                  </Label>
                  <Textarea
                    id="audience_challenges"
                    placeholder="Ex: Dificuldade em encontrar veterinários de confiança, preocupação com a saúde dos pets..."
                    rows={3}
                    value={briefingData.strategicVariables?.audience_challenges || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          audience_challenges: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="audience_aspirations" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Aspirações do público
                    <span className="text-gray-500 font-normal ml-1">- Desejos e objetivos</span>
                  </Label>
                  <Textarea
                    id="audience_aspirations"
                    placeholder="Ex: Garantir vida longa e saudável para seus pets, ter um veterinário de confiança..."
                    rows={3}
                    value={briefingData.strategicVariables?.audience_aspirations || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          audience_aspirations: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="brand_voice" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Tom de voz
                    <span className="text-gray-500 font-normal ml-1">- Personalidade da marca</span>
                  </Label>
                  <Textarea
                    id="brand_voice"
                    placeholder="Ex: Cuidadoso, profissional e empático, com linguagem acessível mas técnica..."
                    rows={3}
                    value={briefingData.strategicVariables?.brand_voice || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          brand_voice: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="strategic_objective" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Objetivo estratégico *
                  <span className="text-gray-500 font-normal ml-1">- Posicionamento pretendido</span>
                </Label>
                <Textarea
                  id="strategic_objective"
                  placeholder="Ex: Ser a referência em cuidados veterinários na região, reconhecida pela qualidade..."
                  rows={3}
                  value={briefingData.strategicVariables?.strategic_objective || ""}
                  onChange={(e) => {
                    setBriefingData(prev => ({
                      ...prev,
                      strategicVariables: {
                        ...prev.strategicVariables,
                        strategic_objective: e.target.value
                      }
                    }));
                    setHasChanges(true);
                  }}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="core_philosophy" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Filosofia central
                    <span className="text-gray-500 font-normal ml-1">- Crença norteadora</span>
                  </Label>
                  <Textarea
                    id="core_philosophy"
                    placeholder="Ex: Cada animal merece cuidados de excelência e tutores bem orientados..."
                    rows={3}
                    value={briefingData.strategicVariables?.core_philosophy || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          core_philosophy: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="delivery_model" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Modelo de entrega
                    <span className="text-gray-500 font-normal ml-1">- Abordagem metodológica</span>
                  </Label>
                  <Textarea
                    id="delivery_model"
                    placeholder="Ex: Consultas presenciais com acompanhamento preventivo, orientação personalizada..."
                    rows={3}
                    value={briefingData.strategicVariables?.delivery_model || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          delivery_model: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="social_proof" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Prova social
                    <span className="text-gray-500 font-normal ml-1">- Validação e resultados</span>
                  </Label>
                  <Textarea
                    id="social_proof"
                    placeholder="Ex: Anos de experiência, casos de sucesso em tratamentos, depoimentos..."
                    rows={3}
                    value={briefingData.strategicVariables?.social_proof || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          social_proof: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="non_negotiable_values" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Valores inegociáveis
                    <span className="text-gray-500 font-normal ml-1">- O que não fazemos</span>
                  </Label>
                  <Textarea
                    id="non_negotiable_values"
                    placeholder="Ex: Nunca comprometemos a qualidade do atendimento por questões comerciais..."
                    rows={3}
                    value={briefingData.strategicVariables?.non_negotiable_values || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          non_negotiable_values: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="market_context" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Contexto de mercado
                    <span className="text-gray-500 font-normal ml-1">- Tendência externa</span>
                  </Label>
                  <Textarea
                    id="market_context"
                    placeholder="Ex: Crescimento do mercado pet e humanização dos animais aumenta demanda..."
                    rows={3}
                    value={briefingData.strategicVariables?.market_context || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          market_context: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="final_promise" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Promessa final *
                    <span className="text-gray-500 font-normal ml-1">- Transformação oferecida</span>
                  </Label>
                  <Textarea
                    id="final_promise"
                    placeholder="Ex: Transformar a relação entre tutores e pets através de cuidados veterinários..."
                    rows={3}
                    value={briefingData.strategicVariables?.final_promise || ""}
                    onChange={(e) => {
                      setBriefingData(prev => ({
                        ...prev,
                        strategicVariables: {
                          ...prev.strategicVariables,
                          final_promise: e.target.value
                        }
                      }));
                      setHasChanges(true);
                    }}
                    className="resize-none"
                  />
                </div>
              </div>



              {/* AI Generation Section */}
              <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Análise Estratégica com IA</h3>
                      <p className="text-sm text-gray-600">Preencha automaticamente as 13 variáveis baseado nos dados da sua empresa</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => generateStrategicVariables.mutate()}
                    disabled={generateStrategicVariables.isPending}
                    className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90"
                  >
                    {generateStrategicVariables.isPending ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Analisando...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Gerar Briefing Completo
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-8">
          <Button 
            variant="outline" 
            onClick={handleSave}
            disabled={saveBriefing.isPending || !hasChanges}
          >
            {saveBriefing.isPending ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {hasChanges ? 'Salvar Rascunho' : 'Salvo'}
              </>
            )}
          </Button>

          <Button 
            onClick={handleContinue}
            disabled={!isValid || saveBriefing.isPending}
            className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90"
          >
            Continuar para Conteúdo
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
