import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import ProjectHeader from "@/components/layout/ProjectHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { Layout, Zap, ArrowRight, ArrowLeft, Save, Monitor, Smartphone, Palette } from "lucide-react";
import type { Project, Template, ContentSection } from "@/types/project";

interface TemplateConfig {
  layout: {
    headerFixed: boolean;
    containerWidth: 'full' | 'container';
    sectionSpacing: 'compact' | 'normal' | 'spacious';
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    scale: 'small' | 'medium' | 'large';
  };
  features: {
    whatsappFloat: boolean;
    scrollToTop: boolean;
    animations: boolean;
    contactForm: boolean;
    googleMaps: boolean;
  };
}

const COLOR_SCHEMES = {
  azul_corporativo: {
    primary: '#3B82F6',
    secondary: '#1E40AF',
    accent: '#F59E0B',
    background: '#FFFFFF',
    text: '#1F2937'
  },
  verde_saude: {
    primary: '#10B981',
    secondary: '#047857',
    accent: '#F97316',
    background: '#FFFFFF',
    text: '#1F2937'
  },
  roxo_criativo: {
    primary: '#8B5CF6',
    secondary: '#7C3AED',
    accent: '#F59E0B',
    background: '#FFFFFF',
    text: '#1F2937'
  },
  vermelho_energia: {
    primary: '#EF4444',
    secondary: '#DC2626',
    accent: '#F59E0B',
    background: '#FFFFFF',
    text: '#1F2937'
  },
  cinza_elegante: {
    primary: '#6B7280',
    secondary: '#374151',
    accent: '#3B82F6',
    background: '#FFFFFF',
    text: '#1F2937'
  }
};

export default function TemplatePage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);
  
  const [templateConfig, setTemplateConfig] = useState<TemplateConfig>({
    layout: {
      headerFixed: true,
      containerWidth: 'container',
      sectionSpacing: 'normal'
    },
    colors: COLOR_SCHEMES.azul_corporativo,
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: 'medium'
    },
    features: {
      whatsappFloat: true,
      scrollToTop: true,
      animations: true,
      contactForm: true,
      googleMaps: true
    }
  });
  
  const [hasChanges, setHasChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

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

  // Fetch content sections for preview
  const { data: sections } = useQuery({
    queryKey: ["/api/projects", projectId, "content"],
  });

  // Fetch existing template
  const { data: template, isLoading: templateLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "template"],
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

  // Initialize template data when loaded
  useEffect(() => {
    if (template && template.layout && template.colors && template.typography && template.features) {
      setTemplateConfig({
        layout: template.layout,
        colors: template.colors,
        typography: template.typography,
        features: template.features
      });
    }
  }, [template]);

  // Save template mutation
  const saveTemplate = useMutation({
    mutationFn: async (data: TemplateConfig) => {
      const response = await apiRequest("POST", `/api/projects/${projectId}/template`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "template"] });
      setHasChanges(false);
      toast({
        title: "Template salvo",
        description: "Suas configurações foram salvas com sucesso.",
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
        description: "Não foi possível salvar o template.",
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
        description: "Não foi possível gerar o template com IA.",
        variant: "destructive",
      });
    },
  });

  const updateTemplateConfig = (section: keyof TemplateConfig, updates: any) => {
    setTemplateConfig(prev => ({
      ...prev,
      [section]: { ...prev[section], ...updates }
    }));
    setHasChanges(true);
  };

  const handleColorSchemeChange = (schemeKey: string) => {
    const scheme = COLOR_SCHEMES[schemeKey as keyof typeof COLOR_SCHEMES];
    if (scheme) {
      updateTemplateConfig('colors', scheme);
    }
  };

  const handleSave = () => {
    saveTemplate.mutate(templateConfig);
  };

  const handleGenerateOptimizedTemplate = async () => {
    try {
      // Mock AI template optimization based on project data
      const optimizedConfig: TemplateConfig = {
        layout: {
          headerFixed: true,
          containerWidth: 'container',
          sectionSpacing: project?.siteType === 'corporativo' ? 'spacious' : 'normal'
        },
        colors: project?.segment === 'Medicina e Saúde' ? COLOR_SCHEMES.verde_saude :
                project?.segment === 'Tecnologia' ? COLOR_SCHEMES.azul_corporativo :
                project?.siteType === 'curso_online' ? COLOR_SCHEMES.roxo_criativo :
                COLOR_SCHEMES.azul_corporativo,
        typography: {
          headingFont: 'Inter',
          bodyFont: 'Inter',
          scale: project?.siteType === 'corporativo' ? 'large' : 'medium'
        },
        features: {
          whatsappFloat: true,
          scrollToTop: true,
          animations: project?.siteType !== 'corporativo',
          contactForm: true,
          googleMaps: project?.siteType === 'corporativo' || project?.siteType === 'servicos'
        }
      };
      
      setTemplateConfig(optimizedConfig);
      setHasChanges(true);
      
      toast({
        title: "Template otimizado",
        description: "Template configurado automaticamente baseado no seu projeto.",
      });
    } catch (error) {
      console.error("Error generating optimized template:", error);
    }
  };

  const handleContinue = async () => {
    if (hasChanges) {
      await saveTemplate.mutateAsync(templateConfig);
    }
    setLocation(`/projeto/${projectId}/prompt`);
  };

  const handleBack = () => {
    setLocation(`/projeto/${projectId}/conteudo`);
  };

  const getContentForPreview = () => {
    if (!sections || sections.length === 0) return {};
    const contentMap: Record<string, string> = {};
    sections.forEach((section: ContentSection) => {
      contentMap[section.sectionKey] = section.content || `Conteúdo da seção ${section.sectionName}...`;
    });
    return contentMap;
  };

  const previewContent = getContentForPreview();

  if (projectLoading || templateLoading) {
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
      <ProjectHeader project={project as Project} currentStep={3} />

      <main className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <Layout className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Template e Estrutura Visual</h2>
              <p className="text-gray-600">Configure o design e funcionalidades do seu site</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Personalize a aparência e comportamento do site
            </div>
            <Button 
              onClick={handleGenerateOptimizedTemplate}
              disabled={generateAI.isPending}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
            >
              {generateAI.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Otimizando...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Gerar Template Otimizado
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side - Template Settings */}
          <div className="lg:col-span-1 space-y-6">
            {/* Color Scheme */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Palette className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-gray-900">Esquema de Cores</h3>
                </div>
                
                <div className="space-y-3">
                  {Object.entries(COLOR_SCHEMES).map(([key, scheme]) => (
                    <div
                      key={key}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                        JSON.stringify(templateConfig.colors) === JSON.stringify(scheme)
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleColorSchemeChange(key)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-1">
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: scheme.primary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: scheme.secondary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: scheme.accent }}
                          />
                        </div>
                        <span className="text-sm font-medium capitalize">
                          {key.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Layout Options */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Layout</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="headerFixed" className="text-sm font-medium">
                      Header fixo
                    </Label>
                    <Switch
                      id="headerFixed"
                      checked={templateConfig.layout.headerFixed}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('layout', { headerFixed: checked })
                      }
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Largura do container</Label>
                    <Select 
                      value={templateConfig.layout.containerWidth}
                      onValueChange={(value) => 
                        updateTemplateConfig('layout', { containerWidth: value })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="container">Container</SelectItem>
                        <SelectItem value="full">Largura completa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Espaçamento entre seções</Label>
                    <Select 
                      value={templateConfig.layout.sectionSpacing}
                      onValueChange={(value) => 
                        updateTemplateConfig('layout', { sectionSpacing: value })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">Compacto</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="spacious">Espaçoso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Tipografia</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Fonte dos títulos</Label>
                    <Select 
                      value={templateConfig.typography.headingFont}
                      onValueChange={(value) => 
                        updateTemplateConfig('typography', { headingFont: value })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Poppins">Poppins</SelectItem>
                        <SelectItem value="Montserrat">Montserrat</SelectItem>
                        <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Fonte do texto</Label>
                    <Select 
                      value={templateConfig.typography.bodyFont}
                      onValueChange={(value) => 
                        updateTemplateConfig('typography', { bodyFont: value })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                        <SelectItem value="Lato">Lato</SelectItem>
                        <SelectItem value="Source Sans Pro">Source Sans Pro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Escala de tamanhos</Label>
                    <Select 
                      value={templateConfig.typography.scale}
                      onValueChange={(value) => 
                        updateTemplateConfig('typography', { scale: value })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Pequeno</SelectItem>
                        <SelectItem value="medium">Médio</SelectItem>
                        <SelectItem value="large">Grande</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Features */}
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Funcionalidades</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whatsappFloat" className="text-sm font-medium">
                      WhatsApp flutuante
                    </Label>
                    <Switch
                      id="whatsappFloat"
                      checked={templateConfig.features.whatsappFloat}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('features', { whatsappFloat: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="scrollToTop" className="text-sm font-medium">
                      Botão voltar ao topo
                    </Label>
                    <Switch
                      id="scrollToTop"
                      checked={templateConfig.features.scrollToTop}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('features', { scrollToTop: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="animations" className="text-sm font-medium">
                      Animações suaves
                    </Label>
                    <Switch
                      id="animations"
                      checked={templateConfig.features.animations}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('features', { animations: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="contactForm" className="text-sm font-medium">
                      Formulário de contato
                    </Label>
                    <Switch
                      id="contactForm"
                      checked={templateConfig.features.contactForm}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('features', { contactForm: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="googleMaps" className="text-sm font-medium">
                      Google Maps
                    </Label>
                    <Switch
                      id="googleMaps"
                      checked={templateConfig.features.googleMaps}
                      onCheckedChange={(checked) => 
                        updateTemplateConfig('features', { googleMaps: checked })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Preview */}
          <div className="lg:col-span-2">
            <Card className="shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Pré-visualização em Tempo Real</h3>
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
                  <div 
                    className="p-6 max-h-[600px] overflow-y-auto"
                    style={{ 
                      backgroundColor: templateConfig.colors.background,
                      color: templateConfig.colors.text,
                      fontFamily: templateConfig.typography.bodyFont
                    }}
                  >
                    {/* Header */}
                    <header 
                      className={`flex items-center justify-between pb-4 mb-6 border-b-2`}
                      style={{ borderColor: templateConfig.colors.primary }}
                    >
                      <div 
                        className="font-bold text-lg"
                        style={{ 
                          color: templateConfig.colors.primary,
                          fontFamily: templateConfig.typography.headingFont
                        }}
                      >
                        {project.companyName}
                      </div>
                      <nav className="hidden md:flex space-x-4 text-sm">
                        <span 
                          className="hover:underline cursor-pointer"
                          style={{ color: templateConfig.colors.text }}
                        >
                          Home
                        </span>
                        <span 
                          className="hover:underline cursor-pointer"
                          style={{ color: templateConfig.colors.text }}
                        >
                          Sobre
                        </span>
                        <span 
                          className="hover:underline cursor-pointer"
                          style={{ color: templateConfig.colors.text }}
                        >
                          Serviços
                        </span>
                        <span 
                          className="hover:underline cursor-pointer"
                          style={{ color: templateConfig.colors.text }}
                        >
                          Contato
                        </span>
                      </nav>
                    </header>
                    
                    {/* Content Sections */}
                    <div className={`space-y-${templateConfig.layout.sectionSpacing === 'compact' ? '4' : templateConfig.layout.sectionSpacing === 'spacious' ? '8' : '6'}`}>
                      {Object.entries(previewContent).slice(0, 3).map(([sectionKey, content], index) => (
                        <section key={sectionKey} className="space-y-3">
                          <h2 
                            className={`font-semibold ${
                              templateConfig.typography.scale === 'large' ? 'text-xl' :
                              templateConfig.typography.scale === 'small' ? 'text-base' : 'text-lg'
                            }`}
                            style={{ 
                              color: templateConfig.colors.secondary,
                              fontFamily: templateConfig.typography.headingFont
                            }}
                          >
                            {sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}
                          </h2>
                          <p 
                            className={`${
                              templateConfig.typography.scale === 'large' ? 'text-base' :
                              templateConfig.typography.scale === 'small' ? 'text-sm' : 'text-sm'
                            } leading-relaxed`}
                            style={{ color: templateConfig.colors.text }}
                          >
                            {content.slice(0, 200)}...
                          </p>
                          {index === 1 && (
                            <button 
                              className="px-4 py-2 rounded-lg text-white font-medium hover:opacity-90 transition-opacity"
                              style={{ backgroundColor: templateConfig.colors.accent }}
                            >
                              Saiba mais
                            </button>
                          )}
                        </section>
                      ))}
                    </div>
                    
                    {/* Footer */}
                    <footer className="mt-8 pt-6 border-t text-center">
                      <div className="text-sm" style={{ color: templateConfig.colors.text }}>
                        Contato: {project.whatsapp}
                        {templateConfig.features.whatsappFloat && (
                          <div 
                            className="fixed bottom-4 right-4 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer"
                            style={{ backgroundColor: '#25D366' }}
                          >
                            📱
                          </div>
                        )}
                      </div>
                    </footer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Conteúdo
          </Button>

          <div className="flex space-x-3">
            <Button 
              variant="outline"
              onClick={handleSave}
              disabled={saveTemplate.isPending || !hasChanges}
            >
              {saveTemplate.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {hasChanges ? 'Salvar Template' : 'Salvo'}
                </>
              )}
            </Button>

            <Button 
              onClick={handleContinue}
              disabled={saveTemplate.isPending}
              className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90"
            >
              Continuar para Prompt
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
