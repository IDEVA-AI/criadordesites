import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Building, User, GraduationCap, Zap, Sparkles, Bot } from "lucide-react";
import { useCreateProject } from "@/hooks/useProjects";
import { useLocation } from "wouter";
import { SITE_TYPES, SEGMENTS, type CreateProjectData } from "@/types/project";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateProjectModal({ open, onOpenChange }: CreateProjectModalProps) {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSiteType, setSelectedSiteType] = useState<string>("");
  const [projectData, setProjectData] = useState<Partial<CreateProjectData>>({});
  const [customSegment, setCustomSegment] = useState<string>("");

  // Função para calcular o número de linhas baseado no conteúdo
  const calculateRows = (text: string, minRows: number = 3, maxRows: number = 8): number => {
    if (!text) return minRows;
    
    const lines = text.split('\n');
    const averageCharsPerLine = 80; // Aproximadamente 80 caracteres por linha
    let totalLines = 0;
    
    lines.forEach(line => {
      if (line.length === 0) {
        totalLines += 1;
      } else {
        totalLines += Math.ceil(line.length / averageCharsPerLine);
      }
    });
    
    return Math.min(Math.max(totalLines, minRows), maxRows);
  };
  
  const createProject = useCreateProject();

  const generateAI = useMutation({
    mutationFn: async (data: { type: string; context?: any }) => {
      const response = await apiRequest("/api/ai/generate", {
        method: "POST",
        body: JSON.stringify(data)
      });
      return response.json();
    }
  });

  const handleSiteTypeSelect = (siteType: string) => {
    setSelectedSiteType(siteType);
    setProjectData(prev => ({ ...prev, siteType: siteType as any }));
    // Auto-advance to step 2
    setTimeout(() => {
      setCurrentStep(2);
    }, 300);
  };

  const handleNext = () => {
    if (currentStep === 1 && selectedSiteType) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
      // Auto-generate business proposal when entering step 3
      setTimeout(() => {
        handleGenerateBusinessProposal();
      }, 500);
    } else if (currentStep === 3) {
      handleCreateProject();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreateProject = async () => {
    // Validação considerando segmento personalizado
    const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
    
    if (!projectData.companyName || !finalSegment || !projectData.location || 
        !projectData.whatsapp || !projectData.businessProposal || !projectData.businessDescription || !projectData.siteObjectives) {
      return;
    }

    // Validação específica para segmento personalizado
    if (projectData.segment === "Outro" && !customSegment.trim()) {
      return;
    }

    try {
      // Generate analytical JSON pattern before creating project
      const analysisResult = await generateAI.mutateAsync({ 
        type: 'company_analysis', 
        context: { 
          companyName: projectData.companyName,
          segment: finalSegment,
          location: projectData.location,
          siteType: selectedSiteType,
          businessSummary: projectData.businessSummary,
          businessProposal: projectData.businessProposal,
          businessDescription: projectData.businessDescription,
          siteObjectives: projectData.siteObjectives,
          whatsapp: projectData.whatsapp
        } 
      });

      // Use company name as both project name and client name
      const finalProjectData = {
        ...projectData,
        segment: finalSegment, // Usar o segmento final (personalizado se "Outro")
        name: projectData.companyName,
        clientName: projectData.companyName,
        businessSummary: projectData.businessSummary,
        businessProposal: projectData.businessProposal,
        companyAnalysis: analysisResult.content
      } as CreateProjectData & { companyAnalysis: string };

      const newProject = await createProject.mutateAsync(finalProjectData);
      onOpenChange(false);
      resetModal();
      setLocation(`/projeto/${newProject.id}/briefing`);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };

  const resetModal = () => {
    setCurrentStep(1);
    setSelectedSiteType("");
    setProjectData({});
    setCustomSegment("");
  };

  const handleGenerateBusinessProposal = async () => {
    // Não sobrescrever se o usuário já preencheu manualmente
    if (projectData.businessProposal && projectData.businessProposal.trim()) {
      return;
    }
    
    const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_proposal', 
        context: { 
          companyName: projectData.companyName,
          segment: finalSegment,
          location: projectData.location,
          siteType: selectedSiteType,
          businessSummary: projectData.businessSummary
        } 
      });
      setProjectData(prev => ({ ...prev, businessProposal: result.content }));
    } catch (error) {
      console.error("Error generating business proposal:", error);
    }
  };

  const handleGenerateBusinessDescription = async (force = false) => {
    // Não sobrescrever se o usuário já preencheu manualmente (exceto se forçado pelo botão)
    if (!force && projectData.businessDescription && projectData.businessDescription.trim()) {
      return;
    }
    
    const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_description', 
        context: { 
          companyName: projectData.companyName,
          segment: finalSegment,
          location: projectData.location,
          siteType: selectedSiteType,
          businessSummary: projectData.businessSummary,
          businessProposal: projectData.businessProposal
        } 
      });
      setProjectData(prev => ({ ...prev, businessDescription: result.content }));
    } catch (error) {
      console.error("Error generating business description:", error);
    }
  };

  const handleGenerateSiteObjectives = async (force = false) => {
    // Não sobrescrever se o usuário já preencheu manualmente (exceto se forçado pelo botão)
    if (!force && projectData.siteObjectives && projectData.siteObjectives.trim()) {
      return;
    }
    
    const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'site_objectives', 
        context: { 
          companyName: projectData.companyName,
          siteType: selectedSiteType, 
          segment: finalSegment,
          location: projectData.location,
          businessSummary: projectData.businessSummary,
          businessProposal: projectData.businessProposal,
          businessDescription: projectData.businessDescription
        } 
      });
      setProjectData(prev => ({ ...prev, siteObjectives: result.content }));
    } catch (error) {
      console.error("Error generating site objectives:", error);
    }
  };

  const handleGenerateBusinessSummary = async () => {
    // Salvar o input do usuário antes de gerar
    const userInput = projectData.businessSummary;
    
    const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_summary', 
        context: { 
          companyName: projectData.companyName,
          segment: finalSegment,
          location: projectData.location,
          siteType: selectedSiteType,
          userInput: userInput
        } 
      });
      setProjectData(prev => ({ ...prev, businessSummary: result.content }));
    } catch (error) {
      console.error("Error generating business summary:", error);
    }
  };

  const getIcon = (iconName: string) => {
    const icons = {
      building: Building,
      user: User,
      'graduation-cap': GraduationCap
    };
    return icons[iconName as keyof typeof icons] || Building;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Novo Projeto</DialogTitle>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="px-6 py-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium ${currentStep >= 1 ? 'text-gray-900' : 'text-gray-500'}`}>
                Tipo do Site
              </span>
            </div>
            <div className="w-12 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                2
              </div>
              <span className={`text-sm ${currentStep >= 2 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Dados da Empresa
              </span>
            </div>
            <div className="w-12 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 3 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                3
              </div>
              <span className={`text-sm ${currentStep >= 3 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Descrição & Objetivos
              </span>
            </div>
          </div>
        </div>

        {/* Step 1: Site Type Selection */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Selecione o tipo de site</h4>
              <p className="text-gray-600">Escolha a categoria que melhor descreve o projeto</p>
            </div>

            <div className="space-y-4">
              {SITE_TYPES.map((siteType) => {
                const Icon = getIcon(siteType.icon);
                const isSelected = selectedSiteType === siteType.id;
                const isBlocked = siteType.id === 'curso_online';
                
                return (
                  <Card 
                    key={siteType.id}
                    className={`transition-all duration-200 ${
                      isBlocked 
                        ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed' 
                        : isSelected 
                          ? 'border-primary bg-primary/5 shadow-md cursor-pointer' 
                          : 'border-gray-200 hover:border-primary/30 hover:bg-primary/5 cursor-pointer'
                    }`}
                    onClick={() => !isBlocked && handleSiteTypeSelect(siteType.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          siteType.id === 'corporativo' ? 'bg-blue-50' :
                          siteType.id === 'servicos' ? 'bg-purple-50' : 'bg-green-50'
                        }`}>
                          <Icon className={`w-6 h-6 ${
                            siteType.id === 'corporativo' ? 'text-blue-600' :
                            siteType.id === 'servicos' ? 'text-purple-600' : 'text-green-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-semibold text-gray-900">{siteType.title}</h5>
                            {isBlocked && (
                              <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                Em breve
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{siteType.subtitle}</p>
                          <p className="text-gray-600 mb-3">{siteType.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {siteType.sections.slice(0, 4).map(section => (
                              <Badge key={section} variant="secondary" className="text-xs">
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Company Data */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Dados da Empresa</h4>
              <p className="text-gray-600">Preencha as informações básicas do seu projeto</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Nome da Empresa *</Label>
                  <Input
                    id="companyName"
                    placeholder="Ex: Clínica Bem Estar"
                    value={projectData.companyName || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, companyName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="segment">Segmento *</Label>
                  <Select 
                    value={projectData.segment || ""} 
                    onValueChange={(value) => {
                      setProjectData(prev => ({ ...prev, segment: value }));
                      if (value !== "Outro") {
                        setCustomSegment("");
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o segmento" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEGMENTS.map(segment => (
                        <SelectItem key={segment} value={segment}>{segment}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {/* Campo personalizado quando "Outro" for selecionado */}
                  {projectData.segment === "Outro" && (
                    <div className="mt-3">
                      <Label htmlFor="customSegment">Especifique o segmento *</Label>
                      <Input
                        id="customSegment"
                        placeholder="Digite o segmento da sua empresa"
                        value={customSegment}
                        onChange={(e) => setCustomSegment(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Endereço *</Label>
                  <Input
                    id="location"
                    placeholder="Ex: São Paulo, SP"
                    value={projectData.location || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="whatsapp">WhatsApp *</Label>
                  <Input
                    id="whatsapp"
                    placeholder="(11) 99999-9999"
                    value={projectData.whatsapp || ""}
                    onChange={(e) => {
                      // Auto-formatar WhatsApp
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 11) {
                        if (value.length > 6) {
                          value = `(${value.slice(0,2)}) ${value.slice(2,7)}-${value.slice(7)}`;
                        } else if (value.length > 2) {
                          value = `(${value.slice(0,2)}) ${value.slice(2)}`;
                        } else if (value.length > 0) {
                          value = `(${value}`;
                        }
                      }
                      setProjectData(prev => ({ ...prev, whatsapp: value }));
                    }}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contato@empresa.com"
                  value={projectData.email || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="businessSummary">Resumo do Negócio *</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 bg-gradient-to-r from-green-500 to-blue-500 text-white hover:opacity-90 border-0"
                    onClick={handleGenerateBusinessSummary}
                    disabled={
                      generateAI.isPending || 
                      !projectData.companyName || 
                      !projectData.segment || 
                      !projectData.location ||
                      (projectData.segment === "Outro" && !customSegment.trim())
                    }
                  >
                    {generateAI.isPending ? (
                      <>
                        <Spinner size="sm" className="mr-1" />
                        Gerando...
                      </>
                    ) : (
                      <>
                        <Bot className="w-4 h-4 mr-1" />
                        Ajuda A.I
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="businessSummary"
                  placeholder="Descreva brevemente o que a empresa faz, os serviços que presta e outros detalhes importantes..."
                  rows={4}
                  value={projectData.businessSummary || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessSummary: e.target.value }))}
                  className={generateAI.isPending ? "animate-pulse" : ""}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Este resumo será usado pela IA para gerar a descrição detalhada do negócio e os objetivos do site.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: AI-Powered Final Configuration */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Configuração Final Inteligente</h4>
              <p className="text-gray-600">Nossa IA criará automaticamente a proposta e conteúdo otimizado para seu negócio</p>
            </div>

            <div className="space-y-6">
              {/* Auto-Generated Business Proposal */}
              <div>
                <Label htmlFor="businessProposal">Proposta do Negócio *</Label>
                <Textarea
                  id="businessProposal"
                  placeholder="Proposta gerada automaticamente baseada nos dados fornecidos..."
                  rows={calculateRows(projectData.businessProposal || "", 3, 6)}
                  value={projectData.businessProposal || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessProposal: e.target.value }))}
                  className={`resize-none transition-all duration-200 ${generateAI.isPending && !projectData.businessProposal ? "animate-pulse" : ""}`}
                />
                {generateAI.isPending && !projectData.businessProposal && (
                  <p className="text-xs text-blue-600 mt-1 flex items-center">
                    <Spinner size="sm" className="mr-2" />
                    Gerando proposta automaticamente...
                  </p>
                )}
              </div>

              {/* Business Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="businessDescription">Descrição Detalhada do Negócio *</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 bg-gradient-to-r from-green-500 to-blue-500 text-white hover:opacity-90 border-0"
                    onClick={() => handleGenerateBusinessDescription(true)}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    {projectData.businessDescription ? 'Regerar' : 'Gerar com IA'}
                  </Button>
                </div>
                <Textarea
                  id="businessDescription"
                  placeholder="Descrição profissional será gerada usando a proposta e dados anteriores..."
                  rows={calculateRows(projectData.businessDescription || "", 4, 8)}
                  value={projectData.businessDescription || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessDescription: e.target.value }))}
                  className="resize-none transition-all duration-200"
                />
              </div>

              {/* Site Objectives */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="siteObjectives">Objetivos do Site *</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 border-0"
                    onClick={() => handleGenerateSiteObjectives(true)}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    {projectData.siteObjectives ? 'Regerar' : 'Gerar com IA'}
                  </Button>
                </div>
                <Textarea
                  id="siteObjectives"
                  placeholder="Objetivos estratégicos serão criados com base em todo o contexto coletado..."
                  rows={calculateRows(projectData.siteObjectives || "", 4, 6)}
                  value={projectData.siteObjectives || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, siteObjectives: e.target.value }))}
                  className="resize-none transition-all duration-200"
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t">
          {currentStep > 1 ? (
            <Button variant="outline" onClick={handleBack}>
              ← Voltar
            </Button>
          ) : (
            <div />
          )}
          
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleNext}
              disabled={
                (currentStep === 1 && !selectedSiteType) ||
                (currentStep === 2 && (
                  !projectData.companyName || 
                  !projectData.segment || 
                  !projectData.location || 
                  !projectData.whatsapp || 
                  !projectData.businessSummary ||
                  (projectData.segment === "Outro" && !customSegment.trim())
                )) ||
                (currentStep === 3 && (!projectData.businessProposal || !projectData.businessDescription || !projectData.siteObjectives)) ||
                createProject.isPending
              }
              className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90"
            >
              {createProject.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Criando...
                </>
              ) : (
                currentStep === 3 ? 'Criar Projeto' : 'Continuar →'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
