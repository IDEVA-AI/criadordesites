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
  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ["/api/projects", projectId],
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
      }
    },
  });

  // Fetch briefing data
  const { data: briefing, isLoading: briefingLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "briefing"],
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
      }
    },
  });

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
          companyName: project?.companyName,
          segment: project?.segment,
          siteType: project?.siteType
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

  const isValid = briefingData.siteObjective && briefingData.targetAudience && briefingData.differentials &&
                  briefingData.siteObjective.length >= 50 && briefingData.targetAudience.length >= 50 && 
                  briefingData.differentials.length >= 50;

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
              <div>
                <Label htmlFor="siteObjective" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Objetivo do Site *
                  <span className="text-gray-500 font-normal ml-1">- O que o site deve alcançar?</span>
                </Label>
                <Textarea
                  id="siteObjective"
                  placeholder="Ex: Gerar leads qualificados para serviços de fotografia, mostrar portfólio profissional, aumentar credibilidade no mercado..."
                  rows={4}
                  value={briefingData.siteObjective || ""}
                  onChange={(e) => handleInputChange('siteObjective', e.target.value)}
                  className="resize-none"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Mínimo 50 caracteres ({(briefingData.siteObjective || "").length}/50)
                </div>
              </div>

              <div>
                <Label htmlFor="targetAudience" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Público-Alvo *
                  <span className="text-gray-500 font-normal ml-1">- Quem vai usar o site?</span>
                </Label>
                <Textarea
                  id="targetAudience"
                  placeholder="Ex: Noivos que buscam fotógrafo para casamento, empresas que precisam de fotos corporativas, pessoas de 25-45 anos, classe A/B..."
                  rows={4}
                  value={briefingData.targetAudience || ""}
                  onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                  className="resize-none"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Mínimo 50 caracteres ({(briefingData.targetAudience || "").length}/50)
                </div>
              </div>

              <div>
                <Label htmlFor="differentials" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Diferenciais *
                  <span className="text-gray-500 font-normal ml-1">- O que torna a empresa única?</span>
                </Label>
                <Textarea
                  id="differentials"
                  placeholder="Ex: 10 anos de experiência, especialização em fotografia natural, entrega em 48h, atendimento personalizado..."
                  rows={4}
                  value={briefingData.differentials || ""}
                  onChange={(e) => handleInputChange('differentials', e.target.value)}
                  className="resize-none"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Mínimo 50 caracteres ({(briefingData.differentials || "").length}/50)
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="preferredColors" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Cores Preferidas
                    <span className="text-gray-500 font-normal ml-1">- Paleta de cores</span>
                  </Label>
                  <Input
                    id="preferredColors"
                    placeholder="Ex: Azul e branco, tons terrosos, cores vibrantes..."
                    value={briefingData.preferredColors || ""}
                    onChange={(e) => handleInputChange('preferredColors', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="visualStyle" className="text-sm font-semibold text-gray-900 mb-3 block">
                    Estilo Visual
                    <span className="text-gray-500 font-normal ml-1">- Personalidade do site</span>
                  </Label>
                  <Input
                    id="visualStyle"
                    placeholder="Ex: Moderno e minimalista, elegante, despojado..."
                    value={briefingData.visualStyle || ""}
                    onChange={(e) => handleInputChange('visualStyle', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="features" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Funcionalidades Necessárias
                  <span className="text-gray-500 font-normal ml-1">- Recursos especiais</span>
                </Label>
                <Textarea
                  id="features"
                  placeholder="Ex: Galeria de fotos, formulário de orçamento, integração WhatsApp, blog..."
                  rows={3}
                  value={briefingData.features || ""}
                  onChange={(e) => handleInputChange('features', e.target.value)}
                  className="resize-none"
                />
              </div>

              <div>
                <Label htmlFor="references" className="text-sm font-semibold text-gray-900 mb-3 block">
                  Sites de Referência
                  <span className="text-gray-500 font-normal ml-1">- Inspirações e exemplos</span>
                </Label>
                <Textarea
                  id="references"
                  placeholder="Ex: www.exemplo1.com, www.exemplo2.com - gosto do layout limpo e galeria de fotos..."
                  rows={3}
                  value={briefingData.references || ""}
                  onChange={(e) => handleInputChange('references', e.target.value)}
                  className="resize-none"
                />
              </div>

              {/* Strategic Variables Section */}
              <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Análise Estratégica com IA</h3>
                      <p className="text-sm text-gray-600">Gere 13 variáveis estratégicas baseadas nos dados da sua empresa</p>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => generateStrategicVariables.mutate()}
                    disabled={generateStrategicVariables.isPending}
                    className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 mb-4"
                  >
                    {generateStrategicVariables.isPending ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Analisando...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Gerar Análise Estratégica
                      </>
                    )}
                  </Button>

                  {briefingData.strategicVariables && (
                    <div className="space-y-4 mt-6">
                      <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
                        Variáveis Estratégicas Geradas
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">O que oferece:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.what_i_offer}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Setor:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.business_sector}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Diferencial:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.competitive_differential}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Público-alvo:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.target_audience}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Desafios:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.audience_challenges}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Aspirações:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.audience_aspirations}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Tom de voz:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.brand_voice}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Objetivo:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.strategic_objective}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Filosofia:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.core_philosophy}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Modelo:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.delivery_model}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Prova social:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.social_proof}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Valores:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.non_negotiable_values}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Contexto:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.market_context}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg">
                            <strong className="text-gray-700">Promessa final:</strong>
                            <p className="text-gray-600 mt-1">{briefingData.strategicVariables.final_promise}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* AI Generation Section */}
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Geração Automática com IA</h3>
                      <p className="text-sm text-gray-600">Preencha automaticamente baseado nos dados da sua empresa</p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleGenerateCompleteBriefing}
                    disabled={generateAI.isPending}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
                  >
                    {generateAI.isPending ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Gerando...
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
