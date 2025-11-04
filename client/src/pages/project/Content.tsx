import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import ProjectHeader from "@/components/layout/ProjectHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { FileText, Zap, ArrowRight, ArrowLeft, Save, Smartphone, Monitor, Edit3, Check, X } from "lucide-react";
import { SITE_TYPES } from "@/types/project";
import type { Project, ContentSection } from "@/types/project";

export default function ContentPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);
  
  const [contentData, setContentData] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState<string>("");
  const [hasChanges, setHasChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [editingSections, setEditingSections] = useState<Set<string>>(new Set());

  // Fetch project data
  const { data: project = {}, isLoading: projectLoading } = useQuery({
    queryKey: ["/api/projects", projectId],
  });

  // Fetch content sections
  const { data: sections = [], isLoading: sectionsLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "content"],
  });

  // Fetch briefing data for strategic variables
  const { data: briefing } = useQuery({
    queryKey: ["/api/projects", projectId, "briefing"],
  });

  // Get sections based on site type
  const siteTypeConfig = SITE_TYPES.find(type => type.id === (project as any)?.siteType);
  const availableSections = siteTypeConfig?.sections || [];

  // Initialize content data
  useEffect(() => {
    if (Array.isArray(sections) && sections.length > 0) {
      const contentMap: Record<string, string> = {};
      sections.forEach((section: ContentSection) => {
        contentMap[section.sectionKey] = section.content || "";
      });
      setContentData(contentMap);
    }
  }, [sections]);

  // Initialize active section only once
  useEffect(() => {
    if (availableSections.length > 0 && !activeSection) {
      setActiveSection(availableSections[0] || "");
    }
  }, [availableSections, activeSection]);

  // Save content section mutation
  const saveContentSection = useMutation({
    mutationFn: async ({ sectionKey, content }: { sectionKey: string; content: string }) => {
      const sectionName = getSectionDisplayName(sectionKey);
      const response = await apiRequest(`/api/projects/${projectId}/content`, {
        method: "POST",
        body: JSON.stringify({
          sectionKey,
          sectionName,
          content
        })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "content"] });
      setHasChanges(false);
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
        description: "Não foi possível salvar a seção.",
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

  const getSectionDisplayName = (sectionKey: string) => {
    const sectionNames: Record<string, string> = {
      home: 'Home',
      sobre: 'Sobre',
      'sobre-mim': 'Sobre Mim',
      diferenciais: 'Diferenciais',
      servicos: 'Serviços',
      portfolio: 'Portfólio',
      depoimentos: 'Depoimentos',
      contato: 'Contato',
      problema: 'Problema',
      solucao: 'Solução',
      beneficios: 'Benefícios',
      conteudo: 'Conteúdo',
      instrutor: 'Instrutor',
      oferta: 'Oferta'
    };
    return sectionNames[sectionKey] || sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1);
  };

  const getSectionDescription = (sectionKey: string) => {
    const descriptions: Record<string, string> = {
      home: 'Página inicial e apresentação',
      sobre: 'História da empresa',
      'sobre-mim': 'Background profissional',
      diferenciais: 'Por que nos escolher',
      servicos: 'Serviços oferecidos',
      portfolio: 'Trabalhos realizados',
      depoimentos: 'Cases de sucesso',
      contato: 'Informações de contato',
      problema: 'Dor do público-alvo',
      solucao: 'Como o curso resolve',
      beneficios: 'O que vai conquistar',
      conteudo: 'Módulos do curso',
      instrutor: 'Quem ensina',
      oferta: 'Preço e condições'
    };
    return descriptions[sectionKey] || 'Conteúdo da seção';
  };

  const handleContentChange = (sectionKey: string, content: string) => {
    setContentData(prev => ({ ...prev, [sectionKey]: content }));
    setHasChanges(true);
  };

  const handleSaveSection = (sectionKey: string) => {
    const content = contentData[sectionKey] || "";
    saveContentSection.mutate({ sectionKey, content });
  };

  const toggleEditSection = (sectionKey: string) => {
    setEditingSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionKey)) {
        newSet.delete(sectionKey);
      } else {
        newSet.add(sectionKey);
      }
      return newSet;
    });
  };

  const handleInlineSave = async (sectionKey: string) => {
    try {
      await saveContentSection.mutateAsync({
        sectionKey,
        content: contentData[sectionKey] || ""
      });
      setEditingSections(prev => {
        const newSet = new Set(prev);
        newSet.delete(sectionKey);
        return newSet;
      });
      toast({
        title: "Seção salva",
        description: `O conteúdo de ${getSectionDisplayName(sectionKey)} foi salvo com sucesso.`,
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a seção.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateSection = async (sectionKey: string) => {
    try {
      const result = await generateAI.mutateAsync({
        type: 'content_section',
        context: {
          sectionKey,
          companyName: (project as any)?.companyName || "",
          segment: (project as any)?.segment || "",
          siteType: (project as any)?.siteType || "",
          businessDescription: (project as any)?.businessDescription || "",
          businessProposal: (project as any)?.businessProposal || "",
          strategicVariables: (briefing as any)?.strategicVariables || {}
        }
      });
      
      setContentData(prev => ({ ...prev, [sectionKey]: result.content }));
      setHasChanges(true);
      
      toast({
        title: "Conteúdo gerado",
        description: `O conteúdo da seção ${getSectionDisplayName(sectionKey)} foi gerado com sucesso.`,
      });
    } catch (error) {
      console.error("Error generating section content:", error);
    }
  };

  const handleGenerateAllSections = async () => {
    try {
      for (const sectionKey of availableSections) {
        const result = await generateAI.mutateAsync({
          type: 'content_section',
          context: {
            sectionKey,
            companyName: (project as any)?.companyName || "",
            segment: (project as any)?.segment || "",
            siteType: (project as any)?.siteType || "",
            businessDescription: (project as any)?.businessDescription || "",
            businessProposal: (project as any)?.businessProposal || "",
            strategicVariables: (briefing as any)?.strategicVariables || {}
          }
        });
        
        setContentData(prev => ({ ...prev, [sectionKey]: result.content }));
      }
      
      setHasChanges(true);
      toast({
        title: "Conteúdo gerado",
        description: "Todas as seções foram geradas com sucesso pela IA.",
      });
    } catch (error) {
      console.error("Error generating all sections:", error);
    }
  };

  const handleContinue = async () => {
    // Save all sections with content
    const sectionsWithContent = availableSections.filter(section => 
      contentData[section] && contentData[section].length >= 100
    );

    if (sectionsWithContent.length < 4) {
      toast({
        title: "Conteúdo insuficiente",
        description: "Pelo menos 4 seções devem ter conteúdo com no mínimo 100 caracteres.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Save all sections sequentially to avoid race conditions
      for (const sectionKey of sectionsWithContent) {
        const sectionName = getSectionDisplayName(sectionKey);
        console.log(`Saving section: ${sectionKey} with content length: ${contentData[sectionKey].length}`);
        
        // Use the mutation function directly for consistency
        await saveContentSection.mutateAsync({
          sectionKey,
          content: contentData[sectionKey]
        });
        
        console.log(`Successfully saved section ${sectionKey}`);
      }

      // Update project step and status
      const updateResponse = await apiRequest(`/api/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({
          currentStep: 3,
          status: 'prompt'
        })
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "content"] });

      setLocation(`/projeto/${projectId}/prompt`);
    } catch (error) {
      console.error("Error saving sections:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar todas as seções. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    setLocation(`/projeto/${projectId}/briefing`);
  };

  const getSectionStatus = (sectionKey: string) => {
    const content = contentData[sectionKey] || "";
    if (!content) return 'empty';
    if (content.length < 100) return 'partial';
    return 'ready';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ready':
        return <Badge className="bg-green-50 text-green-700">Pronto</Badge>;
      case 'partial':
        return <Badge variant="secondary">Parcial</Badge>;
      default:
        return <Badge variant="outline">Vazio</Badge>;
    }
  };

  if (projectLoading || sectionsLoading) {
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

  const sectionsWithContent = availableSections.filter(section => 
    contentData[section] && contentData[section].length >= 100
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <ProjectHeader project={project as Project} currentStep={2} />

      <main className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Geração de Conteúdo</h2>
              <p className="text-gray-600">Crie textos profissionais para cada seção do site</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {sectionsWithContent} de {availableSections.length} seções completas
            </div>
            <Button 
              onClick={handleGenerateAllSections}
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
                  Gerar Todas as Seções
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side - Section Tabs */}
          <div className="lg:col-span-1">
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Seções do Site</h3>
                <Tabs value={activeSection} onValueChange={setActiveSection} orientation="vertical">
                  <TabsList className="flex flex-col h-auto w-full bg-transparent p-0 space-y-2">
                    {availableSections.map((sectionKey) => (
                      <TabsTrigger
                        key={sectionKey}
                        value={sectionKey}
                        className="w-full justify-start p-3 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:border-2 data-[state=active]:border-primary-500 hover:bg-gray-100 transition-all duration-200"
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="text-left">
                            <div className="font-medium">{getSectionDisplayName(sectionKey)}</div>
                            <div className="text-xs opacity-75">{getSectionDescription(sectionKey)}</div>
                          </div>
                          {getStatusBadge(getSectionStatus(sectionKey))}
                        </div>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  
                  <div className="mt-6">
                    <Button 
                      onClick={handleGenerateAllSections}
                      disabled={generateAI.isPending}
                      variant="outline"
                      className="w-full"
                    >
                      {generateAI.isPending ? (
                        <>
                          <Spinner size="sm" className="mr-2" />
                          Gerando Tudo
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 mr-2" />
                          Gerar Tudo
                        </>
                      )}
                    </Button>
                  </div>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Content Editor & Preview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Content Editor */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{getSectionDisplayName(activeSection)}</h3>
                    <p className="text-sm text-gray-600">{getSectionDescription(activeSection)}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleGenerateSection(activeSection)}
                      disabled={generateAI.isPending}
                    >
                      {generateAI.isPending ? (
                        <Spinner size="sm" className="mr-2" />
                      ) : (
                        <Zap className="w-4 h-4 mr-2" />
                      )}
                      Gerar com IA
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSaveSection(activeSection)}
                      disabled={saveContentSection.isPending || !hasChanges}
                    >
                      {saveContentSection.isPending ? (
                        <Spinner size="sm" className="mr-2" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Salvar
                    </Button>
                  </div>
                </div>
                
                <Textarea
                  placeholder={`Digite o conteúdo para a seção ${getSectionDisplayName(activeSection)}...`}
                  rows={8}
                  value={contentData[activeSection] || ""}
                  onChange={(e) => handleContentChange(activeSection, e.target.value)}
                  className="resize-none"
                />
                
                <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                  <span>Mínimo 100 caracteres</span>
                  <span>{(contentData[activeSection] || "").length} caracteres</span>
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Pré-visualização</h3>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant={previewMode === 'desktop' ? 'default' : 'outline'}
                      onClick={() => setPreviewMode('desktop')}
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant={previewMode === 'mobile' ? 'default' : 'outline'}
                      onClick={() => setPreviewMode('mobile')}
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className={`border rounded-lg overflow-hidden ${
                  previewMode === 'mobile' ? 'max-w-sm mx-auto' : ''
                }`}>
                  <div className="bg-white p-6 space-y-6 max-h-96 overflow-y-auto">
                    {/* Site Preview */}
                    <header className="border-b pb-4">
                      <div className="flex items-center justify-between">
                        <div className="w-24 h-8 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">
                          Logo
                        </div>
                        <nav className="flex space-x-4 text-sm">
                          {availableSections.slice(0, 4).map(section => (
                            <span 
                              key={section}
                              className={`cursor-pointer hover:text-primary ${
                                section === activeSection ? 'text-primary font-medium' : 'text-gray-600'
                              }`}
                              onClick={() => setActiveSection(section)}
                            >
                              {getSectionDisplayName(section)}
                            </span>
                          ))}
                        </nav>
                      </div>
                    </header>
                    
                    {availableSections.map(sectionKey => (
                      <section 
                        key={sectionKey}
                        className={`border-l-2 pl-4 relative group ${
                          sectionKey === activeSection ? 'border-primary bg-primary/5' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h2 className="font-semibold text-gray-900">
                            {getSectionDisplayName(sectionKey)}
                          </h2>
                          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {!editingSections.has(sectionKey) ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleEditSection(sectionKey)}
                                className="h-6 w-6 p-0"
                              >
                                <Edit3 className="w-3 h-3" />
                              </Button>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleInlineSave(sectionKey)}
                                  disabled={saveContentSection.isPending}
                                  className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
                                >
                                  <Check className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => toggleEditSection(sectionKey)}
                                  className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                        
                        {editingSections.has(sectionKey) ? (
                          <Textarea
                            value={contentData[sectionKey] || ""}
                            onChange={(e) => handleContentChange(sectionKey, e.target.value)}
                            className="text-sm resize-none min-h-[100px]"
                            placeholder={`Digite o conteúdo para ${getSectionDisplayName(sectionKey)}...`}
                          />
                        ) : (
                          <div className="text-sm text-gray-700 whitespace-pre-wrap">
                            {contentData[sectionKey] || (
                              <span className="text-gray-400 italic">
                                Conteúdo será gerado para esta seção...
                              </span>
                            )}
                          </div>
                        )}
                      </section>
                    ))}
                    
                    <footer className="border-t pt-4 text-center">
                      <div className="text-sm text-gray-600">
                        Contato: {(project as any)?.whatsapp || ""}
                      </div>
                    </footer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Actions - Navegação melhorada */}
        <div className="flex items-center justify-between mt-8 p-4 bg-gray-50 rounded-lg border">
          <Button 
            variant="outline" 
            onClick={handleBack}
            className="border-gray-300 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar: Briefing
          </Button>

          <div className="text-center">
            <div className="text-sm text-gray-600 mb-1">
              Seções preenchidas: {sectionsWithContent}/6
            </div>
            <div className="text-xs text-gray-500">
              {sectionsWithContent < 4 ? 'Complete pelo menos 4 seções' : 'Pronto para gerar prompt!'}
            </div>
          </div>

          <Button 
            onClick={handleContinue}
            disabled={sectionsWithContent < 4}
            size="lg"
            className="bg-gradient-to-r from-primary to-blue-600 text-white hover:opacity-90 shadow-lg px-6 py-3 font-semibold"
          >
            Próximo: Prompt Final
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
