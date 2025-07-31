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
import { FileText, Zap, ArrowRight, ArrowLeft, Save, Download } from "lucide-react";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Project, Briefing } from "@/types/project";

export default function BriefingPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);

  const [briefingData, setBriefingData] = useState<Partial<Briefing>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [primaryColor, setPrimaryColor] = useState("#3B82F6"); // Default blue
  const [secondaryColor, setSecondaryColor] = useState("#10B981"); // Default green
  const [accentColor, setAccentColor] = useState("#F59E0B"); // Default orange
  
  // Refs for color inputs
  const primaryColorRef = useRef<HTMLInputElement>(null);
  const secondaryColorRef = useRef<HTMLInputElement>(null);
  const accentColorRef = useRef<HTMLInputElement>(null);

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

  // Initialize briefing data when loaded and auto-generate if empty
  useEffect(() => {
    if (briefing) {
      setBriefingData(briefing);
      // Set colors if available
      if (briefing.primaryColor) setPrimaryColor(briefing.primaryColor);
      if (briefing.secondaryColor) setSecondaryColor(briefing.secondaryColor);
      if (briefing.accentColor) setAccentColor(briefing.accentColor);
    } else if (project && !briefingLoading) {
      // Auto-generate strategic variables when briefing is empty
      generateStrategicVariables.mutate();
    }
  }, [briefing, project, briefingLoading]);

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

  const handleColorChange = (colorType: 'primary' | 'secondary' | 'accent', color: string) => {
    if (colorType === 'primary') {
      setPrimaryColor(color);
      setBriefingData(prev => ({ ...prev, primaryColor: color }));
    } else if (colorType === 'secondary') {
      setSecondaryColor(color);
      setBriefingData(prev => ({ ...prev, secondaryColor: color }));
    } else if (colorType === 'accent') {
      setAccentColor(color);
      setBriefingData(prev => ({ ...prev, accentColor: color }));
    }
    setHasChanges(true);
  };

  // Function to calculate textarea rows based on content
  const calculateRows = (text: string, minRows: number = 3, maxRows: number = 8): number => {
    if (!text) return minRows;
    const lines = text.split('\n').length;
    const estimatedLines = Math.ceil(text.length / 80); // Estimate based on ~80 chars per line
    const totalLines = Math.max(lines, estimatedLines);
    return Math.min(Math.max(totalLines, minRows), maxRows);
  };

  // Function to determine text color based on background color brightness
  const getTextColor = (hexColor: string): string => {
    // Remove # if present
    const hex = hexColor.replace('#', '');
    
    // Parse RGB values
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Calculate brightness using relative luminance formula
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Return white for dark colors, black for light colors
    return brightness > 0.5 ? '#000000' : '#FFFFFF';
  };

  const handleSave = () => {
    const briefingDataToSave = {
      ...briefingData,
      primaryColor,
      secondaryColor,
      accentColor
    };
    saveBriefing.mutate(briefingDataToSave);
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
      const briefingDataToSave = {
        ...briefingData,
        primaryColor,
        secondaryColor,
        accentColor
      };
      await saveBriefing.mutateAsync(briefingDataToSave);
    }
    setLocation(`/projeto/${projectId}/conteudo`);
  };

  // PDF Download function
  const downloadPDF = async () => {
    if (!project || !briefingData.strategicVariables) {
      toast({
        title: "Dados incompletos",
        description: "Complete o briefing antes de baixar o PDF.",
        variant: "destructive",
      });
      return;
    }

    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;
      let yPosition = 20;

      // Helper function to add text with word wrap
      const addText = (text: string, fontSize: number = 12, isBold: boolean = false) => {
        pdf.setFontSize(fontSize);
        if (isBold) pdf.setFont(undefined, 'bold');
        else pdf.setFont(undefined, 'normal');
        
        const lines = pdf.splitTextToSize(text, pageWidth - 2 * margin);
        pdf.text(lines, margin, yPosition);
        yPosition += lines.length * (fontSize * 0.4) + 5;
        
        // Check if we need a new page
        if (yPosition > pdf.internal.pageSize.getHeight() - 30) {
          pdf.addPage();
          yPosition = 20;
        }
      };

      // Title
      addText(`BRIEFING ESTRATÉGICO - ${project.companyName?.toUpperCase()}`, 18, true);
      yPosition += 10;

      // Project Info
      addText("INFORMAÇÕES DO PROJETO", 14, true);
      addText(`Empresa: ${project.companyName}`);
      addText(`Segmento: ${project.segment}`);
      addText(`Tipo de Site: ${project.siteType}`);
      addText(`Descrição: ${project.description || 'Não informada'}`);
      yPosition += 10;

      // Strategic Variables
      const vars = briefingData.strategicVariables;
      addText("VARIÁVEIS ESTRATÉGICAS", 14, true);
      
      if (vars.what_i_offer) addText(`O que ofereço: ${vars.what_i_offer}`);
      if (vars.business_sector) addText(`Setor do negócio: ${vars.business_sector}`);
      if (vars.competitive_differential) addText(`Diferencial competitivo: ${vars.competitive_differential}`);
      if (vars.target_audience) addText(`Público-alvo: ${vars.target_audience}`);
      if (vars.audience_challenges) addText(`Desafios do público: ${vars.audience_challenges}`);
      if (vars.audience_aspirations) addText(`Aspirações do público: ${vars.audience_aspirations}`);
      if (vars.common_objections) addText(`Objeções comuns: ${vars.common_objections}`);
      if (vars.market_context) addText(`Contexto de mercado: ${vars.market_context}`);
      if (vars.delivery_model) addText(`Modelo de entrega: ${vars.delivery_model}`);
      if (vars.social_proof) addText(`Prova social: ${vars.social_proof}`);
      if (vars.final_promise) addText(`Promessa final: ${vars.final_promise}`);
      if (vars.voice_tone) addText(`Tom de voz: ${vars.voice_tone}`);
      if (vars.central_philosophy) addText(`Filosofia central: ${vars.central_philosophy}`);

      yPosition += 10;

      // Colors
      addText("PALETA DE CORES", 14, true);
      addText(`Cor Primária: ${primaryColor}`);
      addText(`Cor Secundária: ${secondaryColor}`);
      addText(`Cor Accent: ${accentColor}`);

      // Contact Info
      yPosition += 10;
      addText("INFORMAÇÕES DE CONTATO", 14, true);
      if (briefingData.whatsappNumber) addText(`WhatsApp: ${briefingData.whatsappNumber}`);
      if (briefingData.emailAddress) addText(`Email: ${briefingData.emailAddress}`);
      if (briefingData.companyLocation) addText(`Localização: ${briefingData.companyLocation}`);

      // Save the PDF
      const fileName = `briefing-estrategico-${project.companyName?.toLowerCase().replace(/\s+/g, '-') || 'projeto'}.pdf`;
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
                Nossa inteligência artificial está analisando seu negócio e gerando as 13 variáveis estratégicas personalizadas...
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
                    rows={calculateRows(briefingData.strategicVariables?.what_i_offer || "")}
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
                    className="resize-none transition-all duration-200"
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
                  rows={calculateRows(briefingData.strategicVariables?.competitive_differential || "")}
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
                  className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.target_audience || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.audience_challenges || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.audience_aspirations || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.brand_voice || "")}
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
                    className="resize-none transition-all duration-200"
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
                  rows={calculateRows(briefingData.strategicVariables?.strategic_objective || "")}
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
                  className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.core_philosophy || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.delivery_model || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.social_proof || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.non_negotiable_values || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.market_context || "")}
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
                    className="resize-none transition-all duration-200"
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
                    rows={calculateRows(briefingData.strategicVariables?.final_promise || "")}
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
                    className="resize-none transition-all duration-200"
                  />
                </div>
              </div>

              {/* Color Selection Section */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Cores do Site</h3>
                <p className="text-sm text-gray-600 mb-6">Selecione as cores que serão utilizadas no design do seu site. A cor accent é específica para botões de ação e conversões.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-sm font-semibold text-gray-900 mb-3 block">
                      Cor Primária *
                      <span className="text-gray-500 font-normal ml-1">- Cor principal da marca</span>
                    </Label>
                    <div className="flex items-center space-x-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <div 
                            className="w-12 h-12 rounded-full border-2 border-gray-300 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
                            style={{ backgroundColor: primaryColor }}
                          />
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4" align="start" side="right" sideOffset={8}>
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Escolha uma cor</Label>
                            <div 
                              className="w-full h-10 border border-gray-300 rounded cursor-pointer flex items-center justify-center text-sm font-medium hover:opacity-80 transition-opacity"
                              style={{ 
                                backgroundColor: primaryColor,
                                color: getTextColor(primaryColor)
                              }}
                              onClick={() => primaryColorRef.current?.click()}
                            >
                              Clique para escolher
                            </div>
                            <input
                              ref={primaryColorRef}
                              type="color"
                              value={primaryColor}
                              onChange={(e) => handleColorChange('primary', e.target.value)}
                              className="hidden"
                            />
                            <div className="grid grid-cols-6 gap-2">
                              {['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280', '#000000'].map(color => (
                                <div
                                  key={color}
                                  className="w-8 h-8 rounded border border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                                  style={{ backgroundColor: color }}
                                  onClick={() => handleColorChange('primary', color)}
                                />
                              ))}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <div className="flex-1">
                        <Input
                          type="text"
                          value={primaryColor}
                          onChange={(e) => handleColorChange('primary', e.target.value)}
                          placeholder="#3B82F6"
                          className="font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">Clique no círculo ou digite o código da cor</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-semibold text-gray-900 mb-3 block">
                      Cor Secundária *
                      <span className="text-gray-500 font-normal ml-1">- Cor de apoio</span>
                    </Label>
                    <div className="flex items-center space-x-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <div 
                            className="w-12 h-12 rounded-full border-2 border-gray-300 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
                            style={{ backgroundColor: secondaryColor }}
                          />
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4" align="start" side="right" sideOffset={8}>
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Escolha uma cor</Label>
                            <div 
                              className="w-full h-10 border border-gray-300 rounded cursor-pointer flex items-center justify-center text-sm font-medium hover:opacity-80 transition-opacity"
                              style={{ 
                                backgroundColor: secondaryColor,
                                color: getTextColor(secondaryColor)
                              }}
                              onClick={() => secondaryColorRef.current?.click()}
                            >
                              Clique para escolher
                            </div>
                            <input
                              ref={secondaryColorRef}
                              type="color"
                              value={secondaryColor}
                              onChange={(e) => handleColorChange('secondary', e.target.value)}
                              className="hidden"
                            />
                            <div className="grid grid-cols-6 gap-2">
                              {['#10B981', '#3B82F6', '#EF4444', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280', '#000000'].map(color => (
                                <div
                                  key={color}
                                  className="w-8 h-8 rounded border border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                                  style={{ backgroundColor: color }}
                                  onClick={() => handleColorChange('secondary', color)}
                                />
                              ))}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <div className="flex-1">
                        <Input
                          type="text"
                          value={secondaryColor}
                          onChange={(e) => handleColorChange('secondary', e.target.value)}
                          placeholder="#10B981"
                          className="font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">Clique no círculo ou digite o código da cor</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-semibold text-gray-900 mb-3 block">
                      Cor Accent ⭐
                      <span className="text-gray-500 font-normal ml-1">- Cor para CTAs e conversões</span>
                    </Label>
                    <div className="flex items-center space-x-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <div 
                            className="w-12 h-12 rounded-full border-2 border-gray-300 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
                            style={{ backgroundColor: accentColor }}
                          />
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4" align="start" side="right" sideOffset={8}>
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Escolha uma cor</Label>
                            <div 
                              className="w-full h-10 border border-gray-300 rounded cursor-pointer flex items-center justify-center text-sm font-medium hover:opacity-80 transition-opacity"
                              style={{ 
                                backgroundColor: accentColor,
                                color: getTextColor(accentColor)
                              }}
                              onClick={() => accentColorRef.current?.click()}
                            >
                              Clique para escolher
                            </div>
                            <input
                              ref={accentColorRef}
                              type="color"
                              value={accentColor}
                              onChange={(e) => handleColorChange('accent', e.target.value)}
                              className="hidden"
                            />
                            <div className="grid grid-cols-6 gap-2">
                              {['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280', '#000000'].map(color => (
                                <div
                                  key={color}
                                  className="w-8 h-8 rounded border border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                                  style={{ backgroundColor: color }}
                                  onClick={() => handleColorChange('accent', color)}
                                />
                              ))}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <div className="flex-1">
                        <Input
                          type="text"
                          value={accentColor}
                          onChange={(e) => handleColorChange('accent', e.target.value)}
                          placeholder="#F59E0B"
                          className="font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">Clique no círculo ou digite o código da cor</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>


            </div>
          </CardContent>
        </Card>

        {/* Footer Actions - Navegação mais evidente */}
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
            <Button 
              variant="outline" 
              onClick={() => setLocation('/')}
              className="border-gray-300 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            
            <Button 
              onClick={handleContinue}
              disabled={!isValid || saveBriefing.isPending}
              size="lg"
              className="bg-gradient-to-r from-primary to-blue-600 text-white hover:opacity-90 shadow-lg px-6 py-3 font-semibold"
            >
              Próximo: Conteúdo
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
