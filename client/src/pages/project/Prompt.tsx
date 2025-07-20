import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import ProjectHeader from "@/components/layout/ProjectHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Code, Copy, Download, ArrowLeft, RefreshCw, CheckCircle, Edit } from "lucide-react";
import type { Project, Briefing, ContentSection, Template, Prompt } from "@/types/project";

interface ProjectSummary {
  projectName: string;
  clientName: string;
  companyName: string;
  siteType: string;
  sectionsCount: number;
  allStepsComplete: boolean;
  estimatedPages: number;
}

export default function PromptPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const projectId = parseInt(params.id as string);
  
  const [promptContent, setPromptContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);

  // Fetch all project data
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

  const { data: briefing } = useQuery({
    queryKey: ["/api/projects", projectId, "briefing"],
  });

  const { data: sections } = useQuery({
    queryKey: ["/api/projects", projectId, "content"],
  });

  const { data: template } = useQuery({
    queryKey: ["/api/projects", projectId, "template"],
  });

  const { data: prompt, isLoading: promptLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "prompt"],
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

  // Initialize prompt content
  useEffect(() => {
    if (prompt && prompt.content) {
      setPromptContent(prompt.content);
      setCharacterCount(prompt.content.length);
    }
  }, [prompt]);

  // Save prompt mutation
  const savePrompt = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", `/api/projects/${projectId}/prompt`, {
        content,
        characterCount: content.length,
        generated: true
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "prompt"] });
      setIsEditing(false);
      toast({
        title: "Prompt salvo",
        description: "O prompt foi salvo com sucesso.",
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
        description: "Não foi possível salvar o prompt.",
        variant: "destructive",
      });
    },
  });

  const generatePrompt = () => {
    if (!project || !briefing || !sections || !template) {
      toast({
        title: "Dados incompletos",
        description: "Certifique-se de que todas as etapas anteriores foram concluídas.",
        variant: "destructive",
      });
      return;
    }

    const siteTypeLabels: Record<string, string> = {
      'corporativo': 'institucional',
      'servicos': 'profissional',
      'curso_online': 'curso online'
    };

    const contentSections = sections.reduce((acc: Record<string, string>, section: ContentSection) => {
      acc[section.sectionKey] = section.content || '';
      return acc;
    }, {});

    const generatedPrompt = `Crie um site ${siteTypeLabels[project.siteType] || project.siteType} completo para ${project.companyName} usando HTML, CSS e JavaScript.

📋 INFORMAÇÕES DA EMPRESA:
- Nome: ${project.companyName}
- Segmento: ${project.segment}
- Localização: ${project.location}
- WhatsApp: ${project.whatsapp}
- Email: ${project.email || 'Não informado'}
- Descrição: ${project.businessDescription}

🎯 BRIEFING ESTRATÉGICO:
- Objetivo: ${briefing.siteObjective}
- Público-alvo: ${briefing.targetAudience}
- Diferenciais: ${briefing.differentials}
- Cores preferidas: ${briefing.preferredColors}
- Estilo visual: ${briefing.visualStyle}
- Funcionalidades: ${briefing.features}
- Referências: ${briefing.references}

📄 CONTEÚDO DAS SEÇÕES:
${Object.entries(contentSections).map(([key, content]) => `
${key.toUpperCase()}:
${content}
`).join('')}

🎨 TEMPLATE E DESIGN:
- Cores: ${template.colors?.primary} (primária), ${template.colors?.secondary} (secundária), ${template.colors?.accent} (destaque)
- Layout: Header ${template.layout?.headerFixed ? 'fixo' : 'normal'}, container ${template.layout?.containerWidth}, espaçamento ${template.layout?.sectionSpacing}
- Tipografia: ${template.typography?.headingFont} para títulos, ${template.typography?.bodyFont} para textos, escala ${template.typography?.scale}
- Funcionalidades ativas: ${Object.entries(template.features || {}).filter(([, enabled]) => enabled).map(([feature]) => feature).join(', ')}

🔧 ESPECIFICAÇÕES TÉCNICAS:
- HTML5 semântico e acessível
- CSS responsivo (mobile-first)
- JavaScript vanilla para interações
- Integração WhatsApp: ${project.whatsapp}
- Formulário de contato funcional
- Otimização SEO básica
- Performance otimizada
- Compatibilidade cross-browser

✨ FUNCIONALIDADES OBRIGATÓRIAS:
${template.features?.whatsappFloat ? '- Botão WhatsApp flutuante fixo' : ''}
${template.features?.scrollToTop ? '- Botão voltar ao topo' : ''}
${template.features?.animations ? '- Animações suaves no scroll' : ''}
${template.features?.contactForm ? '- Formulário de contato com validação' : ''}
${template.features?.googleMaps ? '- Mapa integrado do Google Maps' : ''}
- Menu responsivo com hamburger no mobile
- Design totalmente responsivo
- Carregamento rápido e otimizado

📱 RESPONSIVIDADE:
- Design mobile-first
- Breakpoints: 768px (tablet), 1024px (desktop)
- Imagens responsivas e otimizadas
- Menu colapsável em dispositivos móveis
- Touch-friendly em dispositivos móveis

🚀 INSTRUÇÕES ESPECÍFICAS:
- Crie um site completo, profissional e funcional
- Use as cores exatas especificadas no template
- Implemente todas as seções com o conteúdo fornecido
- Garanta que o site seja totalmente responsivo
- Adicione meta tags para SEO básico
- Use fonte ${template.typography?.headingFont} para títulos e ${template.typography?.bodyFont} para textos
- O resultado deve ser um site pronto para produção

Gere o código HTML, CSS e JavaScript completo e funcional.`;

    setPromptContent(generatedPrompt);
    setCharacterCount(generatedPrompt.length);
    toast({
      title: "Prompt gerado",
      description: "O prompt foi gerado com base em todos os dados do projeto.",
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptContent);
      toast({
        title: "Prompt copiado!",
        description: "O prompt foi copiado para a área de transferência.",
      });
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o prompt.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([promptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${project?.name.toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download iniciado",
      description: "O arquivo do prompt foi baixado com sucesso.",
    });
  };

  const handleFinalize = async () => {
    if (!promptContent || promptContent.length < 2000) {
      toast({
        title: "Prompt insuficiente",
        description: "O prompt deve ter pelo menos 2000 caracteres.",
        variant: "destructive",
      });
      return;
    }

    try {
      await savePrompt.mutateAsync(promptContent);
      toast({
        title: "Projeto finalizado!",
        description: "Seu projeto foi concluído com sucesso!",
      });
      setTimeout(() => {
        setLocation('/');
      }, 2000);
    } catch (error) {
      console.error("Error finalizing project:", error);
    }
  };

  const handleBack = () => {
    setLocation(`/projeto/${projectId}/template`);
  };

  const handlePromptChange = (value: string) => {
    setPromptContent(value);
    setCharacterCount(value.length);
  };

  const getProjectSummary = (): ProjectSummary => {
    return {
      projectName: project?.name || '',
      clientName: project?.clientName || '',
      companyName: project?.companyName || '',
      siteType: project?.siteType || '',
      sectionsCount: sections?.length || 0,
      allStepsComplete: !!(briefing && sections && template),
      estimatedPages: 1
    };
  };

  const getSiteTypeLabel = (siteType: string) => {
    const labels: Record<string, string> = {
      'corporativo': 'Site Institucional',
      'servicos': 'Site Profissional',
      'curso_online': 'Landing Page de Curso'
    };
    return labels[siteType] || siteType;
  };

  if (projectLoading || promptLoading) {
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

  const summary = getProjectSummary();
  const isComplete = summary.allStepsComplete && promptContent.length >= 2000;

  return (
    <div className="min-h-screen bg-gray-50">
      <ProjectHeader project={project as Project} currentStep={4} />

      <main className="max-w-5xl mx-auto p-6">
        {/* Project Summary */}
        <Card className="shadow-sm border border-gray-200 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <Code className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Resumo do Projeto</h2>
                <p className="text-gray-600">Informações finais antes da geração do prompt</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-600">Nome do Projeto</div>
                <div className="font-semibold text-gray-900">{summary.projectName}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-600">Cliente</div>
                <div className="font-semibold text-gray-900">{summary.clientName}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-600">Tipo do Site</div>
                <div className="font-semibold text-gray-900">{getSiteTypeLabel(summary.siteType)}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-600">Status</div>
                <div className="flex items-center space-x-2">
                  {isComplete ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                  )}
                  <span className={`text-sm font-medium ${isComplete ? 'text-green-700' : 'text-gray-600'}`}>
                    {isComplete ? 'Pronto para gerar' : 'Aguardando dados'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                <span className="text-blue-800 font-medium">
                  {summary.sectionsCount} seções completas • {summary.allStepsComplete ? 'Todas as etapas concluídas' : 'Etapas pendentes'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prompt Generation */}
        <Card className="shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Prompt de Codificação</h3>
                <p className="text-gray-600">Código pronto para usar com ferramentas de IA</p>
              </div>
              <div className="flex items-center space-x-3">
                {!promptContent && (
                  <Button 
                    onClick={generatePrompt}
                    disabled={!summary.allStepsComplete}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Gerar Prompt
                  </Button>
                )}
              </div>
            </div>

            {promptContent ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Badge variant={characterCount >= 2000 ? 'default' : 'secondary'} className="bg-gray-100 text-gray-700">
                      📝 {characterCount.toLocaleString()} caracteres
                    </Badge>
                    {characterCount >= 2000 && (
                      <Badge className="bg-green-50 text-green-700">
                        ✓ Prompt completo
                      </Badge>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditing(!isEditing)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {isEditing ? 'Visualizar' : 'Editar'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCopy}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-2" />
                      Baixar
                    </Button>
                  </div>
                </div>

                {isEditing ? (
                  <Textarea
                    value={promptContent}
                    onChange={(e) => handlePromptChange(e.target.value)}
                    rows={20}
                    className="font-mono text-sm resize-none"
                    placeholder="Seu prompt será gerado aqui..."
                  />
                ) : (
                  <div className="bg-gray-900 text-gray-100 p-6 rounded-lg overflow-auto max-h-96">
                    <pre className="font-mono text-sm whitespace-pre-wrap">
                      {promptContent}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Prompt não gerado</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {!summary.allStepsComplete 
                    ? 'Complete todas as etapas anteriores para gerar o prompt final.'
                    : 'Clique no botão "Gerar Prompt" para criar o código de instrução completo.'
                  }
                </p>
                <Button 
                  onClick={generatePrompt}
                  disabled={!summary.allStepsComplete}
                  className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Gerar Prompt Completo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Template
          </Button>

          <div className="flex space-x-3">
            {promptContent && (
              <Button 
                variant="outline"
                onClick={() => savePrompt.mutate(promptContent)}
                disabled={savePrompt.isPending}
              >
                {savePrompt.isPending ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Code className="w-4 h-4 mr-2" />
                    Salvar Prompt
                  </>
                )}
              </Button>
            )}

            <Button 
              onClick={handleFinalize}
              disabled={!isComplete || savePrompt.isPending}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:opacity-90"
            >
              {savePrompt.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Finalizando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Finalizar Projeto
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
