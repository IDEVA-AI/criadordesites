import { useState, useEffect, useRef } from "react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileText, Zap, ArrowRight, Save, Download, Target, Building2, TrendingUp, Palette, User, MapPin, Phone, Mail, Instagram, Globe, Sparkles } from "lucide-react";
import jsPDF from 'jspdf';
import type { Project, Briefing } from "@/types/project";
import { ALL_STRATEGIC_VARIABLES, STRATEGIC_VARIABLES_ORDER } from "@shared/strategic-variables";

export default function BriefingNewPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);

  const [briefingData, setBriefingData] = useState<Partial<Briefing>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [primaryColor, setPrimaryColor] = useState("#3B82F6");
  const [secondaryColor, setSecondaryColor] = useState("#10B981");
  const [accentColor, setAccentColor] = useState("#F59E0B");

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
      setTimeout(() => window.location.href = "/api/login", 500);
    }
    if (briefingError && isUnauthorizedError(briefingError)) {
      toast({
        title: "Unauthorized", 
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => window.location.href = "/api/login", 500);
    }
  }, [projectError, briefingError, toast]);

  // Initialize briefing data when loaded and auto-generate if empty
  useEffect(() => {
    if (briefing) {
      setBriefingData(briefing);
      if ((briefing as any).primaryColor) setPrimaryColor((briefing as any).primaryColor);
      if ((briefing as any).secondaryColor) setSecondaryColor((briefing as any).secondaryColor);
      if ((briefing as any).accentColor) setAccentColor((briefing as any).accentColor);
    } else if (project && !briefingLoading && !generateStrategicVariables.isPending) {
      // Initialize briefing with project contact information
      setBriefingData(prev => ({
        ...prev,
        whatsappNumber: (project as any).whatsapp || "",
        emailAddress: (project as any).email || "",
        companyLocation: (project as any).location || "",
        // Auto-generate default CTAs based on segment
        cta1: (project as any).whatsapp ? "Falar no WhatsApp Agora" : "Entre em Contato",
        cta2: "Solicite um Orçamento",
        cta3: "Saiba Mais"
      }));
      
      // Auto-generate strategic variables when briefing is empty
      const hasEmptyStrategicVariables = !(briefing as any)?.strategicVariables || 
        Object.keys((briefing as any).strategicVariables || {}).length === 0;
      
      if (hasEmptyStrategicVariables) {
        generateStrategicVariables.mutate();
      }
    }
  }, [briefing, project, briefingLoading]);

  // Generate strategic variables with AI
  const generateStrategicVariables = useMutation({
    mutationFn: async () => {
      const url = `/api/projects/${projectId}/generate-strategic-variables`;
      console.log('Attempting to POST to:', url);
      return apiRequest(url, { method: "POST" });
    },
    onSuccess: (data: any) => {
      setBriefingData(prev => ({
        ...prev,
        strategicVariables: data.strategicVariables,
        siteObjective: data.siteObjective,
        targetAudience: data.targetAudience,
        differentials: data.differentials
      }));
      setHasChanges(true);
      // Invalidate briefing cache to refresh data from server
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "briefing"] });
      toast({
        title: "IA concluída com sucesso!",
        description: "Todas as 18 variáveis estratégicas foram geradas e os campos básicos preenchidos automaticamente.",
      });
    },
    onError: (error) => {
      console.error("Error generating strategic variables:", error);
      toast({
        title: "Erro na geração",
        description: "Não foi possível gerar as variáveis estratégicas.",
        variant: "destructive",
      });
    },
  });

  // Save briefing
  const saveBriefing = useMutation({
    mutationFn: async (data: Partial<Briefing>) => {
      return apiRequest(`/api/projects/${projectId}/briefing`, {
        method: "POST",
        body: JSON.stringify({
          ...data,
          primaryColor,
          secondaryColor,
          accentColor,
        }),
      });
    },
    onSuccess: () => {
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "briefing"] });
      toast({
        title: "Briefing salvo!",
        description: "As informações foram salvas com sucesso.",
      });
    },
    onError: (error) => {
      console.error("Error saving briefing:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o briefing.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveBriefing.mutate(briefingData);
  };

  const handleContinue = async () => {
    try {
      // Save briefing data including colors before continuing
      await saveBriefing.mutateAsync(briefingData);
      // Navigate to content generation
      setLocation(`/projects/${projectId}/content`);
    } catch (error) {
      // Error toast will be shown by the mutation's onError
      console.error("Error saving briefing before continue:", error);
    }
  };

  const handleColorChange = (type: 'primary' | 'secondary' | 'accent', color: string) => {
    if (type === 'primary') setPrimaryColor(color);
    else if (type === 'secondary') setSecondaryColor(color);
    else setAccentColor(color);
    setHasChanges(true);
  };

  const downloadPDF = async () => {
    try {
      const pdf = new jsPDF();
      
      // Title
      pdf.setFontSize(20);
      pdf.text("BRIEFING ESTRATÉGICO", 20, 30);
      
      // Company info
      pdf.setFontSize(16);
      pdf.text((project as any)?.companyName || "Empresa", 20, 50);
      
      let yPosition = 70;
      
      // Strategic variables
      pdf.setFontSize(14);
      pdf.text("VARIÁVEIS ESTRATÉGICAS (18 UNIVERSAIS)", 20, yPosition);
      yPosition += 20;

      STRATEGIC_VARIABLES_ORDER.forEach((variableKey) => {
        const variable = ALL_STRATEGIC_VARIABLES[variableKey];
        const value = briefingData.strategicVariables?.[variableKey];
        
        if (value) {
          pdf.setFontSize(12);
          pdf.text(variable.name.toUpperCase(), 20, yPosition);
          yPosition += 10;
          
          pdf.setFontSize(10);
          const lines = pdf.splitTextToSize(value, 170);
          pdf.text(lines, 20, yPosition);
          yPosition += lines.length * 5 + 10;
          
          if (yPosition > 270) {
            pdf.addPage();
            yPosition = 20;
          }
        }
      });

      // Basic Briefing Information
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      
      yPosition += 10;
      pdf.setFontSize(14);
      pdf.text("INFORMAÇÕES BÁSICAS DO BRIEFING", 20, yPosition);
      yPosition += 15;
      
      pdf.setFontSize(10);
      if (briefingData.siteObjective) {
        pdf.text("OBJETIVO DO SITE:", 20, yPosition);
        yPosition += 8;
        const objLines = pdf.splitTextToSize(briefingData.siteObjective, 170);
        pdf.text(objLines, 20, yPosition);
        yPosition += objLines.length * 5 + 10;
      }
      
      if (briefingData.targetAudience) {
        pdf.text("PÚBLICO-ALVO:", 20, yPosition);
        yPosition += 8;
        const audienceLines = pdf.splitTextToSize(briefingData.targetAudience, 170);
        pdf.text(audienceLines, 20, yPosition);
        yPosition += audienceLines.length * 5 + 10;
      }
      
      if (briefingData.differentials) {
        pdf.text("DIFERENCIAIS:", 20, yPosition);
        yPosition += 8;
        const diffLines = pdf.splitTextToSize(briefingData.differentials, 170);
        pdf.text(diffLines, 20, yPosition);
        yPosition += diffLines.length * 5 + 10;
      }

      // Contact Information
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      
      pdf.setFontSize(14);
      pdf.text("INFORMAÇÕES DE CONTATO", 20, yPosition);
      yPosition += 15;
      pdf.setFontSize(10);
      
      if (briefingData.whatsappNumber) pdf.text(`WhatsApp: ${briefingData.whatsappNumber}`, 20, yPosition), yPosition += 8;
      if (briefingData.emailAddress) pdf.text(`Email: ${briefingData.emailAddress}`, 20, yPosition), yPosition += 8;
      if (briefingData.companyLocation) pdf.text(`Localização: ${briefingData.companyLocation}`, 20, yPosition), yPosition += 8;
      if (briefingData.instagram) pdf.text(`Instagram: ${briefingData.instagram}`, 20, yPosition), yPosition += 8;
      if (briefingData.businessHours) pdf.text(`Horário: ${briefingData.businessHours}`, 20, yPosition), yPosition += 8;
      
      // CTAs
      yPosition += 10;
      pdf.setFontSize(14);
      pdf.text("CHAMADAS PARA AÇÃO (CTAs)", 20, yPosition);
      yPosition += 15;
      pdf.setFontSize(10);
      
      if (briefingData.cta1) pdf.text(`CTA Principal: ${briefingData.cta1}`, 20, yPosition), yPosition += 8;
      if (briefingData.cta2) pdf.text(`CTA Secundário: ${briefingData.cta2}`, 20, yPosition), yPosition += 8;
      if (briefingData.cta3) pdf.text(`CTA Alternativo: ${briefingData.cta3}`, 20, yPosition), yPosition += 8;

      // Colors
      yPosition += 10;
      pdf.setFontSize(14);
      pdf.text("PALETA DE CORES", 20, yPosition);
      yPosition += 15;
      pdf.setFontSize(10);
      pdf.text(`Cor Primária: ${primaryColor}`, 20, yPosition);
      pdf.text(`Cor Secundária: ${secondaryColor}`, 20, yPosition + 8);
      pdf.text(`Cor Accent: ${accentColor}`, 20, yPosition + 16);

      const fileName = `briefing-estrategico-${(project as any)?.companyName?.toLowerCase().replace(/\s+/g, '-') || 'projeto'}.pdf`;
      pdf.save(fileName);

      toast({
        title: "PDF baixado!",
        description: "O briefing estratégico foi baixado com sucesso.",
      });

    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Erro ao gerar PDF",
        description: "Não foi possível gerar o arquivo PDF.",
        variant: "destructive",
      });
    }
  };

  // Validation for required fields
  const requiredVariables = STRATEGIC_VARIABLES_ORDER.filter(key => 
    ALL_STRATEGIC_VARIABLES[key].required
  );
  
  const isValid = requiredVariables.every(key => 
    briefingData.strategicVariables?.[key]?.trim()
  );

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

      {/* Loading overlay for strategic variables generation */}
      {generateStrategicVariables.isPending && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center shadow-2xl">
            <div className="mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600 animate-pulse" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">IA Trabalhando</h3>
              <p className="text-gray-600">
                Nossa inteligência artificial está analisando seu negócio e gerando as 18 variáveis estratégicas personalizadas...
              </p>
            </div>
            <div className="flex items-center justify-center space-x-1">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <p className="text-sm text-gray-500 mt-4">Isso pode levar alguns segundos...</p>
          </div>
        </div>
      )}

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
                  <p className="text-gray-600">Sistema Universal de 18 Variáveis Estratégicas</p>
                </div>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                <div className="flex justify-between items-center">
                  <p className="text-blue-800 text-sm">
                    <strong>Sistema Padronizado:</strong> As 18 variáveis estratégicas são universais e funcionam com todos os templates MetaPrompt.
                  </p>
                  <Button
                    onClick={() => generateStrategicVariables.mutate()}
                    disabled={generateStrategicVariables.isPending}
                    className="ml-4 bg-blue-600 hover:bg-blue-700"
                    size="sm"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Gerar com IA
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {/* CORE BUSINESS (1-6) */}
              <div className="bg-blue-50 rounded-lg p-6">
                <h4 className="font-semibold text-blue-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  CORE BUSINESS (Variáveis 1-6)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {STRATEGIC_VARIABLES_ORDER.slice(0, 6).map((variableKey) => {
                    const variable = ALL_STRATEGIC_VARIABLES[variableKey];
                    const isTextarea = ['what_i_offer', 'competitive_differential', 'target_audience', 'audience_challenges', 'audience_aspirations'].includes(variableKey);
                    
                    return (
                      <div key={variableKey} className={isTextarea ? "md:col-span-2" : ""}>
                        <Label htmlFor={variableKey} className="text-sm font-semibold text-gray-900 mb-3 block">
                          {variable.name} {variable.required ? '*' : ''}
                          <span className="text-gray-500 font-normal ml-1">- {variable.description}</span>
                        </Label>
                        {isTextarea ? (
                          <Textarea
                            id={variableKey}
                            placeholder={variable.placeholder}
                            rows={3}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                            className="resize-none transition-all duration-200"
                          />
                        ) : (
                          <Input
                            id={variableKey}
                            placeholder={variable.placeholder}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* BRAND IDENTITY (7-12) */}
              <div className="bg-purple-50 rounded-lg p-6">
                <h4 className="font-semibold text-purple-900 mb-4 flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  BRAND IDENTITY (Variáveis 7-12)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {STRATEGIC_VARIABLES_ORDER.slice(6, 12).map((variableKey) => {
                    const variable = ALL_STRATEGIC_VARIABLES[variableKey];
                    const isTextarea = ['brand_voice', 'strategic_objective', 'core_philosophy', 'delivery_model', 'social_proof', 'non_negotiable_values'].includes(variableKey);
                    
                    return (
                      <div key={variableKey} className={isTextarea ? "md:col-span-2" : ""}>
                        <Label htmlFor={variableKey} className="text-sm font-semibold text-gray-900 mb-3 block">
                          {variable.name} {variable.required ? '*' : ''}
                          <span className="text-gray-500 font-normal ml-1">- {variable.description}</span>
                        </Label>
                        {isTextarea ? (
                          <Textarea
                            id={variableKey}
                            placeholder={variable.placeholder}
                            rows={3}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                            className="resize-none transition-all duration-200"
                          />
                        ) : (
                          <Input
                            id={variableKey}
                            placeholder={variable.placeholder}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* MARKET POSITIONING (13-18) */}
              <div className="bg-green-50 rounded-lg p-6">
                <h4 className="font-semibold text-green-900 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  MARKET POSITIONING (Variáveis 13-18)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {STRATEGIC_VARIABLES_ORDER.slice(12, 18).map((variableKey) => {
                    const variable = ALL_STRATEGIC_VARIABLES[variableKey];
                    const isTextarea = ['market_context', 'final_promise', 'common_objections', 'desired_emotion', 'third_service'].includes(variableKey);
                    
                    return (
                      <div key={variableKey} className={isTextarea ? "md:col-span-2" : ""}>
                        <Label htmlFor={variableKey} className="text-sm font-semibold text-gray-900 mb-3 block">
                          {variable.name} {variable.required ? '*' : ''}
                          <span className="text-gray-500 font-normal ml-1">- {variable.description}</span>
                        </Label>
                        {isTextarea ? (
                          <Textarea
                            id={variableKey}
                            placeholder={variable.placeholder}
                            rows={3}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                            className="resize-none transition-all duration-200"
                          />
                        ) : (
                          <Input
                            id={variableKey}
                            placeholder={variable.placeholder}
                            value={briefingData.strategicVariables?.[variableKey] || ""}
                            onChange={(e) => {
                              setBriefingData(prev => ({
                                ...prev,
                                strategicVariables: {
                                  ...prev.strategicVariables,
                                  [variableKey]: e.target.value
                                }
                              }));
                              setHasChanges(true);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Color Palette Section */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Palette className="w-5 h-5 mr-2" />
                  Paleta de Cores
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { 
                      key: 'primary', 
                      label: 'Cor Primária', 
                      description: 'Cor principal da marca - usada em botões, títulos e elementos de destaque',
                      value: primaryColor, 
                      setter: setPrimaryColor 
                    },
                    { 
                      key: 'secondary', 
                      label: 'Cor Secundária', 
                      description: 'Cor de apoio - usada em subtítulos, ícones e elementos complementares',
                      value: secondaryColor, 
                      setter: setSecondaryColor 
                    },
                    { 
                      key: 'accent', 
                      label: 'Cor de Destaque', 
                      description: 'Cor para chamar atenção - usada em promoções, badges e elementos especiais',
                      value: accentColor, 
                      setter: setAccentColor 
                    },
                  ].map(({ key, label, description, value, setter }) => (
                    <div key={key}>
                      <Label className="text-sm font-semibold text-gray-900 mb-1 block">{label}</Label>
                      <p className="text-xs text-gray-600 mb-3">{description}</p>
                      <div className="flex items-center space-x-3">
                        <Popover>
                          <PopoverTrigger asChild>
                            <div
                              className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:scale-105 transition-transform shadow-sm"
                              style={{ backgroundColor: value }}
                            />
                          </PopoverTrigger>
                          <PopoverContent className="w-72 p-4">
                            <div className="space-y-4">
                              <h4 className="font-medium text-sm">Escolha uma cor</h4>
                              
                              {/* Native Color Picker */}
                              <div className="space-y-2">
                                <label className="text-xs text-gray-600 font-medium">Seletor de Cor Personalizado</label>
                                <div className="flex items-center gap-3">
                                  <input
                                    type="color"
                                    value={value}
                                    onChange={(e) => handleColorChange(key as any, e.target.value)}
                                    className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                                  />
                                  <Input
                                    type="text"
                                    value={value}
                                    onChange={(e) => handleColorChange(key as any, e.target.value)}
                                    placeholder="#3B82F6"
                                    className="font-mono text-sm flex-1"
                                  />
                                </div>
                                <p className="text-xs text-gray-500">Clique no quadrado colorido para abrir o seletor</p>
                              </div>

                              {/* Preset Colors */}
                              <div className="space-y-2">
                                <label className="text-xs text-gray-600 font-medium">Cores Pré-definidas</label>
                                <div className="grid grid-cols-8 gap-2">
                                  {[
                                    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
                                    '#8B5CF6', '#EC4899', '#6B7280', '#000000',
                                    '#1D4ED8', '#DC2626', '#059669', '#D97706',
                                    '#7C3AED', '#BE185D', '#374151', '#FFFFFF'
                                  ].map(color => (
                                    <div
                                      key={color}
                                      className="w-8 h-8 rounded border border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                                      style={{ 
                                        backgroundColor: color,
                                        border: color === '#FFFFFF' ? '2px solid #e5e7eb' : '1px solid #d1d5db'
                                      }}
                                      onClick={() => handleColorChange(key as any, color)}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                        <div className="flex-1">
                          <Input
                            type="text"
                            value={value}
                            onChange={(e) => handleColorChange(key as any, e.target.value)}
                            placeholder="#3B82F6"
                            className="font-mono text-sm"
                          />
                          <p className="text-xs text-gray-500 mt-1">Clique no círculo ou digite o código da cor</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Phone className="w-5 h-5 mr-2" />
                  Informações de Contato
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="whatsappNumber" className="text-sm font-semibold text-gray-900 mb-3 block">
                      WhatsApp
                    </Label>
                    <Input
                      id="whatsappNumber"
                      placeholder="(11) 99999-9999"
                      value={briefingData.whatsappNumber || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, whatsappNumber: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="emailAddress" className="text-sm font-semibold text-gray-900 mb-3 block">
                      Email
                    </Label>
                    <Input
                      id="emailAddress"
                      type="email"
                      placeholder="contato@empresa.com"
                      value={briefingData.emailAddress || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, emailAddress: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="companyLocation" className="text-sm font-semibold text-gray-900 mb-3 block">
                      Localização
                    </Label>
                    <Input
                      id="companyLocation"
                      placeholder="São Paulo, SP"
                      value={briefingData.companyLocation || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, companyLocation: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="instagram" className="text-sm font-semibold text-gray-900 mb-3 block">
                      Instagram
                    </Label>
                    <Input
                      id="instagram"
                      placeholder="@empresa ou instagram.com/empresa"
                      value={briefingData.instagram || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, instagram: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="businessHours" className="text-sm font-semibold text-gray-900 mb-3 block">
                      Horário de Funcionamento
                    </Label>
                    <Input
                      id="businessHours"
                      placeholder="Segunda a Sexta, 8h às 18h"
                      value={briefingData.businessHours || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, businessHours: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Call-to-Actions */}
              <div className="bg-orange-50 rounded-lg p-6">
                <h4 className="font-semibold text-orange-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Chamadas para Ação (CTAs)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="cta1" className="text-sm font-semibold text-gray-900 mb-3 block">
                      CTA Principal
                    </Label>
                    <Input
                      id="cta1"
                      placeholder="Falar no WhatsApp Agora"
                      value={briefingData.cta1 || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, cta1: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cta2" className="text-sm font-semibold text-gray-900 mb-3 block">
                      CTA Secundário
                    </Label>
                    <Input
                      id="cta2"
                      placeholder="Solicite um Orçamento"
                      value={briefingData.cta2 || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, cta2: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cta3" className="text-sm font-semibold text-gray-900 mb-3 block">
                      CTA Alternativo
                    </Label>
                    <Input
                      id="cta3"
                      placeholder="Saiba Mais"
                      value={briefingData.cta3 || ""}
                      onChange={(e) => {
                        setBriefingData(prev => ({ ...prev, cta3: e.target.value }));
                        setHasChanges(true);
                      }}
                    />
                  </div>
                </div>
                <p className="text-sm text-orange-700 mt-3">
                  Defina as mensagens dos botões e links de ação que aparecerão no site.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-8 p-4 bg-gray-50 rounded-lg border">
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              onClick={handleSave}
              disabled={saveBriefing.isPending || !hasChanges}
              className="flex items-center space-x-2"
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
              variant="outline" 
              onClick={downloadPDF}
              disabled={!project || !briefingData.strategicVariables}
              className="flex items-center space-x-2 border-green-300 text-green-700 hover:bg-green-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Baixar PDF
            </Button>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-600">
              {isValid ? (
                <span className="text-green-600 font-medium">Campos obrigatórios preenchidos</span>
              ) : (
                <span className="text-orange-600">Complete os campos obrigatórios</span>
              )}
            </div>
            
            <Button
              onClick={handleContinue}
              disabled={!isValid || saveBriefing.isPending}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {saveBriefing.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  Próxima Etapa
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}