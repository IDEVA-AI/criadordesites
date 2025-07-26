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
import { Building, User, GraduationCap, Zap } from "lucide-react";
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
  const [projectData, setProjectData] = useState<Partial<CreateProjectData & { 
    businessSummary: string; 
    businessProposal: string;
    // Template variables expandidas
    tempoMercado: string;
    publicoAlvo: string;
    diferencialPrincipal: string;
    propostaValor: string;
    // Específicas para empresas
    anoFundacao: string;
    principaisServicos: string;
    numeroClientes: string;
    principalReconhecimento: string;
    // Específicas para profissionais
    formacaoPrincipal: string;
    areaEspecializacao: string;
    motivacaoInicial: string;
    propositoPessoal: string;
    // Específicas para cursos
    nomeCurso: string;
    tempoCurso: string;
    nomeMetodo: string;
    limitacaoInicial: string;
    numeroAlunos: string;
    taxaSucesso: string;
  }>>({});
  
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
    } else if (currentStep === 3) {
      setCurrentStep(4);
      // Auto-generate business proposal when entering step 4
      setTimeout(() => {
        handleGenerateBusinessProposal();
      }, 500);
    } else if (currentStep === 4) {
      handleCreateProject();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreateProject = async () => {
    // Validation with required contextual fields
    if (!projectData.companyName || !projectData.segment || !projectData.location || 
        !projectData.whatsapp || !projectData.businessProposal || 
        !projectData.businessDescription || !projectData.siteObjectives ||
        !projectData.tempoMercado || !projectData.publicoAlvo || 
        !projectData.diferencialPrincipal || !projectData.propostaValor) {
      return;
    }

    try {
      // Create comprehensive template variables object
      const templateVariables = {
        // Basic data
        tipo_site: selectedSiteType,
        nome_entidade: projectData.companyName,
        segmento: projectData.segment,
        localizacao: projectData.location,
        tempo_mercado: projectData.tempoMercado,
        publico_alvo: projectData.publicoAlvo,
        diferencial_principal: projectData.diferencialPrincipal,
        proposta_valor: projectData.propostaValor,
        
        // Company-specific fields
        ...(selectedSiteType === 'corporativo' && {
          ano_fundacao: projectData.anoFundacao,
          principais_servicos: projectData.principaisServicos,
          numero_clientes: projectData.numeroClientes,
          principal_reconhecimento: projectData.principalReconhecimento
        }),

        // Professional-specific fields
        ...(selectedSiteType === 'servicos' && {
          formacao_principal: projectData.formacaoPrincipal,
          area_especializacao: projectData.areaEspecializacao,
          motivacao_inicial: projectData.motivacaoInicial,
          proposito_pessoal: projectData.propositoPessoal
        }),

        // Course-specific fields
        ...(selectedSiteType === 'curso_online' && {
          nome_curso: projectData.nomeCurso,
          tempo_curso: projectData.tempoCurso,
          nome_metodo: projectData.nomeMetodo,
          limitacao_inicial: projectData.limitacaoInicial,
          numero_alunos: projectData.numeroAlunos,
          taxa_sucesso: projectData.taxaSucesso
        })
      };

      // Generate analytical JSON pattern with all context
      const analysisResult = await generateAI.mutateAsync({ 
        type: 'company_analysis', 
        context: { 
          companyName: projectData.companyName,
          segment: projectData.segment,
          location: projectData.location,
          siteType: selectedSiteType,
          businessSummary: projectData.businessSummary,
          businessProposal: projectData.businessProposal,
          businessDescription: projectData.businessDescription,
          siteObjectives: projectData.siteObjectives,
          whatsapp: projectData.whatsapp,
          templateVariables: templateVariables
        } 
      });

      // Use company name as both project name and client name
      const finalProjectData = {
        ...projectData,
        name: projectData.companyName,
        clientName: projectData.companyName,
        companyAnalysis: analysisResult.content,
        templateVariables: JSON.stringify(templateVariables)
      } as CreateProjectData & { businessProposal: string; companyAnalysis: string; templateVariables: string };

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
  };

  const handleGenerateBusinessProposal = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_proposal', 
        context: { 
          companyName: projectData.companyName,
          segment: projectData.segment,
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

  const handleGenerateBusinessDescription = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_description', 
        context: { 
          companyName: projectData.companyName,
          segment: projectData.segment,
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

  const handleGenerateSiteObjectives = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'site_objectives', 
        context: { 
          companyName: projectData.companyName,
          siteType: selectedSiteType, 
          segment: projectData.segment,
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
          <div className="flex items-center justify-center space-x-2">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium ${currentStep >= 1 ? 'text-gray-900' : 'text-gray-500'}`}>
                Tipo
              </span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                2
              </div>
              <span className={`text-sm ${currentStep >= 2 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Básico
              </span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 3 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                3
              </div>
              <span className={`text-sm ${currentStep >= 3 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Contexto
              </span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 4 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                4
              </div>
              <span className={`text-sm ${currentStep >= 4 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Geração IA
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
                
                return (
                  <Card 
                    key={siteType.id}
                    className={`cursor-pointer transition-all duration-200 ${
                      isSelected 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-gray-200 hover:border-primary/30 hover:bg-primary/5'
                    }`}
                    onClick={() => handleSiteTypeSelect(siteType.id)}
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
                          <h5 className="font-semibold text-gray-900 mb-1">{siteType.title}</h5>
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
                  <Select value={projectData.segment || ""} onValueChange={(value) => setProjectData(prev => ({ ...prev, segment: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o segmento" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEGMENTS.map(segment => (
                        <SelectItem key={segment} value={segment}>{segment}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Localização *</Label>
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
                    onChange={(e) => setProjectData(prev => ({ ...prev, whatsapp: e.target.value }))}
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
                <Label htmlFor="businessSummary">Resumo do Negócio *</Label>
                <Textarea
                  id="businessSummary"
                  placeholder="Descreva brevemente o que a empresa faz, os serviços que presta e outros detalhes importantes..."
                  rows={4}
                  value={projectData.businessSummary || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessSummary: e.target.value }))}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Este resumo será usado pela IA para gerar a descrição detalhada do negócio e os objetivos do site.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Template Context Variables */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Variáveis Contextuais</h4>
              <p className="text-gray-600">Preencha informações específicas para personalizar o conteúdo do seu site</p>
            </div>

            <div className="space-y-4">
              {/* Campos universais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tempoMercado">Tempo no Mercado *</Label>
                  <Input
                    id="tempoMercado"
                    placeholder="Ex: 5 anos, desde 2019"
                    value={projectData.tempoMercado || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, tempoMercado: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="numeroClientes">Número de Clientes</Label>
                  <Input
                    id="numeroClientes"
                    placeholder="Ex: 500+, mais de 1000"
                    value={projectData.numeroClientes || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, numeroClientes: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="publicoAlvo">Público-Alvo *</Label>
                <Textarea
                  id="publicoAlvo"
                  placeholder="Ex: Empresários de 30-50 anos que buscam consultoria financeira para crescimento do negócio..."
                  rows={3}
                  value={projectData.publicoAlvo || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, publicoAlvo: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="diferencialPrincipal">Principal Diferencial *</Label>
                <Textarea
                  id="diferencialPrincipal"
                  placeholder="Ex: Metodologia exclusiva com acompanhamento personalizado e resultados garantidos..."
                  rows={3}
                  value={projectData.diferencialPrincipal || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, diferencialPrincipal: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="propostaValor">Como Você Ajuda o Cliente *</Label>
                <Textarea
                  id="propostaValor"
                  placeholder="Ex: Transformo pequenas empresas em negócios lucrativos através de estratégias personalizadas..."
                  rows={3}
                  value={projectData.propostaValor || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, propostaValor: e.target.value }))}
                />
              </div>

              {/* Campos específicos para empresas */}
              {selectedSiteType === 'corporativo' && (
                <div className="border-t pt-4 space-y-4">
                  <h5 className="font-medium text-gray-900">Informações Empresariais</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="anoFundacao">Ano de Fundação</Label>
                      <Input
                        id="anoFundacao"
                        placeholder="Ex: 2019"
                        value={projectData.anoFundacao || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, anoFundacao: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="principalReconhecimento">Principal Reconhecimento</Label>
                      <Input
                        id="principalReconhecimento"
                        placeholder="Ex: Empresa do ano 2023"
                        value={projectData.principalReconhecimento || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, principalReconhecimento: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="principaisServicos">Principais Serviços</Label>
                    <Textarea
                      id="principaisServicos"
                      placeholder="Ex: Consultoria empresarial, auditoria financeira, planejamento estratégico..."
                      rows={2}
                      value={projectData.principaisServicos || ""}
                      onChange={(e) => setProjectData(prev => ({ ...prev, principaisServicos: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {/* Campos específicos para profissionais */}
              {selectedSiteType === 'servicos' && (
                <div className="border-t pt-4 space-y-4">
                  <h5 className="font-medium text-gray-900">Informações Profissionais</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="formacaoPrincipal">Formação Principal</Label>
                      <Input
                        id="formacaoPrincipal"
                        placeholder="Ex: Psicólogo, Nutricionista"
                        value={projectData.formacaoPrincipal || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, formacaoPrincipal: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="areaEspecializacao">Área de Especialização</Label>
                      <Input
                        id="areaEspecializacao"
                        placeholder="Ex: Terapia cognitiva comportamental"
                        value={projectData.areaEspecializacao || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, areaEspecializacao: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="motivacaoInicial">Motivação Inicial</Label>
                    <Textarea
                      id="motivacaoInicial"
                      placeholder="Ex: Sempre tive paixão por ajudar pessoas a superar seus desafios..."
                      rows={2}
                      value={projectData.motivacaoInicial || ""}
                      onChange={(e) => setProjectData(prev => ({ ...prev, motivacaoInicial: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="propositoPessoal">Propósito Pessoal</Label>
                    <Textarea
                      id="propositoPessoal"
                      placeholder="Ex: Fazer a diferença na vida das pessoas através do meu conhecimento..."
                      rows={2}
                      value={projectData.propositoPessoal || ""}
                      onChange={(e) => setProjectData(prev => ({ ...prev, propositoPessoal: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {/* Campos específicos para cursos */}
              {selectedSiteType === 'curso_online' && (
                <div className="border-t pt-4 space-y-4">
                  <h5 className="font-medium text-gray-900">Informações do Curso</h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="nomeCurso">Nome do Curso</Label>
                      <Input
                        id="nomeCurso"
                        placeholder="Ex: Marketing Digital Pro"
                        value={projectData.nomeCurso || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, nomeCurso: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="tempoCurso">Duração do Curso</Label>
                      <Input
                        id="tempoCurso"
                        placeholder="Ex: 8 semanas, 40 horas"
                        value={projectData.tempoCurso || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, tempoCurso: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="nomeMetodo">Nome da Metodologia</Label>
                      <Input
                        id="nomeMetodo"
                        placeholder="Ex: Método SMART"
                        value={projectData.nomeMetodo || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, nomeMetodo: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="numeroAlunos">Número de Alunos</Label>
                      <Input
                        id="numeroAlunos"
                        placeholder="Ex: 2500+, mais de 5000"
                        value={projectData.numeroAlunos || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, numeroAlunos: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="taxaSucesso">Taxa de Aproveitamento</Label>
                      <Input
                        id="taxaSucesso"
                        placeholder="Ex: 95%, mais de 90%"
                        value={projectData.taxaSucesso || ""}
                        onChange={(e) => setProjectData(prev => ({ ...prev, taxaSucesso: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="limitacaoInicial">Limitação que o Curso Resolve</Label>
                    <Textarea
                      id="limitacaoInicial"
                      placeholder="Ex: mesmo que você nunca tenha trabalhado com marketing online..."
                      rows={2}
                      value={projectData.limitacaoInicial || ""}
                      onChange={(e) => setProjectData(prev => ({ ...prev, limitacaoInicial: e.target.value }))}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4: AI-Powered Final Configuration */}
        {currentStep === 4 && (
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
                  rows={3}
                  value={projectData.businessProposal || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessProposal: e.target.value }))}
                  className={generateAI.isPending && !projectData.businessProposal ? "animate-pulse" : ""}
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
                    onClick={handleGenerateBusinessDescription}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    Gerar com IA
                  </Button>
                </div>
                <Textarea
                  id="businessDescription"
                  placeholder="Descrição profissional será gerada usando a proposta e dados anteriores..."
                  rows={4}
                  value={projectData.businessDescription || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, businessDescription: e.target.value }))}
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
                    onClick={handleGenerateSiteObjectives}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    Gerar com IA
                  </Button>
                </div>
                <Textarea
                  id="siteObjectives"
                  placeholder="Objetivos estratégicos serão criados com base em todo o contexto coletado..."
                  rows={4}
                  value={projectData.siteObjectives || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, siteObjectives: e.target.value }))}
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
                (currentStep === 2 && (!projectData.companyName || !projectData.segment || !projectData.location || !projectData.whatsapp || !projectData.businessSummary)) ||
                (currentStep === 3 && (!projectData.tempoMercado || !projectData.publicoAlvo || !projectData.diferencialPrincipal || !projectData.propostaValor)) ||
                (currentStep === 4 && (!projectData.businessProposal || !projectData.businessDescription || !projectData.siteObjectives)) ||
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
                currentStep === 4 ? 'Criar Projeto' : 'Continuar →'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
