import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Download, Copy, Check, RefreshCw, Monitor, Rocket, ArrowLeft, ArrowRight, 
  Star, Sparkles, Zap, Crown, FileText, Code, Palette, Wand2, 
  Clock, Users, Target, Lightbulb, Layers, Settings, Play, 
  CheckCircle2, AlertTriangle, Info, ExternalLink, MousePointer2 
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useParams, useLocation } from 'wouter';
import { ModernCreditStatus } from '@/components/ModernCreditStatus';
import type { Project, Briefing, ContentSection, Prompt } from '@shared/schema';

const FeatureIcon = ({ icon: Icon, className = "" }: { icon: any, className?: string }) => (
  <Icon className={`h-4 w-4 ${className}`} />
);

const StepIndicator = ({ step, isActive, isCompleted }: { step: number; isActive: boolean; isCompleted: boolean }) => (
  <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200 ${
    isCompleted 
      ? 'bg-green-500 border-green-500 text-white' 
      : isActive 
        ? 'bg-blue-500 border-blue-500 text-white shadow-lg' 
        : 'bg-white border-gray-300 text-gray-500'
  }`}>
    {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : step}
  </div>
);

export default function PromptPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const projectId = parseInt(params.id as string);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // States
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [generatedPromptLight, setGeneratedPromptLight] = useState('');
  const [businessContext, setBusinessContext] = useState('');
  const [promptType, setPromptType] = useState<'complete' | 'light'>('complete');
  const [copied, setCopied] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('v3-2');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  // Fetch data
  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  const { data: briefing, isLoading: briefingLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/briefing`],
    enabled: !!projectId,
  });

  const { data: sections, isLoading: sectionsLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/content`],
    enabled: !!projectId,
  });

  const { data: existingPrompt, isLoading: promptLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/prompt`],
    enabled: !!projectId,
  });

  // Auto-populate if existing prompt
  useEffect(() => {
    if (existingPrompt) {
      setGeneratedPrompt(existingPrompt.content || '');
      setGeneratedPromptLight(existingPrompt.promptLight || '');
      setBusinessContext(existingPrompt.businessContext || '');
      setPromptType(existingPrompt.promptType || 'complete');
      setCurrentStep(3);
    }
  }, [existingPrompt]);

  // Loading state
  const isLoading = projectLoading || briefingLoading || sectionsLoading || promptLoading;

  // Copy to clipboard
  const copyToClipboard = async () => {
    const textToCopy = promptType === 'complete' ? generatedPrompt : generatedPromptLight;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast({
        title: "Copiado!",
        description: "Prompt copiado para a área de transferência.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o texto.",
        variant: "destructive",
      });
    }
  };

  // Download prompt
  const downloadPrompt = () => {
    const textToDownload = promptType === 'complete' ? generatedPrompt : generatedPromptLight;
    const blob = new Blob([textToDownload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${project?.companyName?.replace(/\s+/g, '-') || 'projeto'}-${promptType}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download iniciado",
      description: "Prompt baixado com sucesso!",
    });
  };

  // Generate prompt mutation
  const generateMutation = useMutation({
    mutationFn: async (templateType: string) => {
      setIsGenerating(true);
      setCurrentStep(2);
      
      const response = await apiRequest(`/api/projects/${projectId}/generate-prompt`, {
        method: 'POST',
        body: JSON.stringify({ templateType }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedPrompt(data.content || '');
      setGeneratedPromptLight(data.promptLight || '');
      setBusinessContext(data.businessContext || '');
      setPromptType(data.promptType || 'complete');
      setCurrentStep(3);
      setIsGenerating(false);
      
      toast({
        title: "Prompt gerado com sucesso! 🎉",
        description: "Seu prompt personalizado está pronto para uso.",
      });

      if (autoScroll) {
        setTimeout(() => {
          document.getElementById('prompt-result')?.scrollIntoView({ behavior: 'smooth' });
        }, 500);
      }
    },
    onError: (error: any) => {
      setIsGenerating(false);
      setCurrentStep(1);
      console.error('Generate prompt error:', error);
      
      toast({
        title: "Erro na geração",
        description: error.message || "Não foi possível gerar o prompt.",
        variant: "destructive",
      });
    },
  });

  // Save prompt mutation
  const savePromptMutation = useMutation({
    mutationFn: (promptData: { 
      content: string; 
      promptLight?: string;
      businessContext?: string;
      promptType: 'complete' | 'light';
      characterCount: number;
      generated: boolean;
      templateType: string;
    }) =>
      apiRequest(`/api/projects/${projectId}/prompt`, {
        method: 'POST',
        body: JSON.stringify(promptData),
      }),
    onSuccess: () => {
      setShowSaveDialog(false);
      toast({
        title: "Projeto concluído! 🏆",
        description: "Prompt salvo e projeto marcado como finalizado.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'prompt'] });
      
      setTimeout(() => {
        setLocation('/');
      }, 2000);
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o prompt.",
        variant: "destructive",
      });
    },
  });

  // Template options
  const templateOptions = [
    {
      id: 'v3-2',
      name: 'MetaPrompt V3.2',
      description: 'Template mais avançado com máxima personalização e conversão',
      icon: Crown,
      badge: 'RECOMENDADO',
      features: ['Análise profunda do negócio', 'Personalização extrema', 'Alta conversão', 'SEO otimizado'],
      color: 'from-purple-500 to-indigo-600'
    },
    {
      id: 'v3-1',
      name: 'MetaPrompt V3.1',
      description: 'Template profissional com excelente balanceamento',
      icon: Star,
      badge: 'POPULAR',
      features: ['Estrutura robusta', 'Design moderno', 'Boa conversão', 'Fácil implementação'],
      color: 'from-blue-500 to-cyan-600'
    },
    {
      id: 'v2-coding',
      name: 'V2.0 Coding',
      description: 'Template técnico focado em desenvolvimento',
      icon: Code,
      badge: 'TÉCNICO',
      features: ['Estrutura de código', 'Componentização', 'Boas práticas', 'Documentação'],
      color: 'from-green-500 to-teal-600'
    },
    {
      id: 'v2-beta',
      name: 'V2.0 Beta',
      description: 'Template experimental com recursos inovadores',
      icon: Zap,
      badge: 'BETA',
      features: ['Recursos experimentais', 'Interface moderna', 'Performance otimizada', 'Mobile-first'],
      color: 'from-orange-500 to-red-600'
    }
  ];

  // Handle generate prompt
  const handleGenerate = () => {
    generateMutation.mutate(selectedTemplate);
  };

  // Handle save prompt
  const handleSave = () => {
    const characterCount = (promptType === 'complete' ? generatedPrompt : generatedPromptLight).length;
    
    savePromptMutation.mutate({
      content: generatedPrompt,
      promptLight: generatedPromptLight,
      businessContext: businessContext,
      promptType: promptType,
      characterCount: characterCount,
      generated: true,
      templateType: selectedTemplate,
    });
  };

  // Get project completion percentage
  const getCompletionPercentage = () => {
    let completed = 0;
    if (project) completed += 25;
    if (briefing) completed += 25;
    if (sections?.length) completed += 25;
    if (generatedPrompt) completed += 25;
    return completed;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-12 bg-gray-300 rounded-lg"></div>
              <div className="grid gap-4">
                <div className="h-64 bg-gray-300 rounded-lg"></div>
                <div className="h-48 bg-gray-300 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-full border border-purple-200 dark:border-purple-700/50">
              <Wand2 className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-800 dark:text-purple-200">Etapa Final</span>
            </div>
            
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 dark:from-white dark:via-blue-200 dark:to-indigo-200 bg-clip-text text-transparent">
              Geração do Prompt
            </h1>
            
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Transforme todas as informações coletadas em um prompt otimizado para criação do seu site profissional
            </p>

            {/* Progress Indicator */}
            <div className="flex justify-center items-center gap-4 mt-8">
              <div className="flex items-center gap-2">
                <StepIndicator step={1} isActive={currentStep === 1} isCompleted={currentStep > 1} />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Template</span>
              </div>
              <div className="w-8 h-px bg-gray-300 dark:bg-gray-600"></div>
              <div className="flex items-center gap-2">
                <StepIndicator step={2} isActive={currentStep === 2} isCompleted={currentStep > 2} />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Geração</span>
              </div>
              <div className="w-8 h-px bg-gray-300 dark:bg-gray-600"></div>
              <div className="flex items-center gap-2">
                <StepIndicator step={3} isActive={currentStep === 3} isCompleted={false} />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Finalização</span>
              </div>
            </div>
          </div>

          {/* Project Overview Card */}
          <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                    <Rocket className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
                      {project?.companyName}
                    </CardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {project?.segment} • {project?.location}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{getCompletionPercentage()}%</div>
                  <p className="text-xs text-gray-500">Completo</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50">
                  <CheckCircle2 className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <div className="text-sm font-medium text-green-800 dark:text-green-200">Dados</div>
                  <div className="text-xs text-green-600 dark:text-green-400">Coletados</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/50">
                  <Target className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <div className="text-sm font-medium text-blue-800 dark:text-blue-200">Briefing</div>
                  <div className="text-xs text-blue-600 dark:text-blue-400">Completo</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700/50">
                  <Layers className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                  <div className="text-sm font-medium text-purple-800 dark:text-purple-200">Seções</div>
                  <div className="text-xs text-purple-600 dark:text-purple-400">{sections?.length || 0} criadas</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700/50">
                  <Wand2 className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                  <div className="text-sm font-medium text-orange-800 dark:text-orange-200">Prompt</div>
                  <div className="text-xs text-orange-600 dark:text-orange-400">
                    {generatedPrompt ? 'Gerado' : 'Pendente'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Template Selection */}
              {currentStep <= 1 && (
                <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <Settings className="h-4 w-4 text-white" />
                      </div>
                      <CardTitle className="text-lg">Escolha seu Template</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-300">
                      Selecione o template que melhor atende às suas necessidades:
                    </p>
                    
                    <div className="grid gap-4">
                      {templateOptions.map((template) => (
                        <div
                          key={template.id}
                          onClick={() => setSelectedTemplate(template.id)}
                          className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                            selectedTemplate === template.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center flex-shrink-0`}>
                              <template.icon className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                  {template.name}
                                </h3>
                                <Badge variant="outline" className="text-xs">
                                  {template.badge}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                {template.description}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {template.features.map((feature, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-xs text-gray-600 dark:text-gray-300"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    {feature}
                                  </span>
                                ))}
                              </div>
                            </div>
                            {selectedTemplate === template.id && (
                              <div className="absolute top-3 right-3">
                                <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center">
                                  <CheckCircle2 className="h-4 w-4 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-center pt-4">
                      <Button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        size="lg"
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        {isGenerating ? (
                          <>
                            <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                            Gerando Prompt...
                          </>
                        ) : (
                          <>
                            <Play className="h-5 w-5 mr-2" />
                            Gerar Prompt Personalizado
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Generation in Progress */}
              {currentStep === 2 && isGenerating && (
                <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                  <CardContent className="p-8 text-center space-y-6">
                    <div className="relative">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 mx-auto flex items-center justify-center animate-pulse">
                        <Wand2 className="h-8 w-8 text-white animate-bounce" />
                      </div>
                      <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-ping"></div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        Criando seu prompt personalizado...
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        Nossa IA está analisando todos os dados do seu projeto para criar o prompt perfeito
                      </p>
                    </div>
                    <div className="flex justify-center">
                      <div className="flex gap-2">
                        <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"></div>
                        <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Generated Prompt */}
              {currentStep === 3 && generatedPrompt && (
                <Card id="prompt-result" className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4 text-white" />
                        </div>
                        <CardTitle className="text-lg">Prompt Gerado com Sucesso!</CardTitle>
                      </div>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200">
                        Pronto para usar
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert className="border-green-200 bg-green-50 dark:border-green-700/50 dark:bg-green-900/20">
                      <Lightbulb className="h-4 w-4 text-green-600" />
                      <AlertTitle className="text-green-800 dark:text-green-200">Prompt Personalizado</AlertTitle>
                      <AlertDescription className="text-green-700 dark:text-green-300">
                        Seu prompt foi criado especificamente para o projeto {project?.companyName}, incluindo todas as informações coletadas e otimizações de conversão.
                      </AlertDescription>
                    </Alert>

                    <Tabs value={promptType} onValueChange={(value) => setPromptType(value as 'complete' | 'light')} className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="complete" className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Prompt Completo
                        </TabsTrigger>
                        <TabsTrigger value="light" className="flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          Prompt Light
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="complete" className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900 dark:text-white">Prompt Completo</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <FileText className="h-4 w-4" />
                              {generatedPrompt.length.toLocaleString()} caracteres
                            </div>
                          </div>
                          <Textarea
                            value={generatedPrompt}
                            onChange={(e) => setGeneratedPrompt(e.target.value)}
                            className="min-h-96 font-mono text-sm resize-none border-2 focus:border-blue-500"
                            placeholder="Prompt completo será exibido aqui..."
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="light" className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900 dark:text-white">Prompt Light</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Zap className="h-4 w-4" />
                              {generatedPromptLight.length.toLocaleString()} caracteres
                            </div>
                          </div>
                          <Textarea
                            value={generatedPromptLight}
                            onChange={(e) => setGeneratedPromptLight(e.target.value)}
                            className="min-h-64 font-mono text-sm resize-none border-2 focus:border-blue-500"
                            placeholder="Prompt light será exibido aqui..."
                          />
                        </div>

                        {businessContext && (
                          <div className="space-y-2">
                            <h4 className="font-medium text-gray-900 dark:text-white">Contexto do Negócio</h4>
                            <Textarea
                              value={businessContext}
                              onChange={(e) => setBusinessContext(e.target.value)}
                              className="min-h-32 font-mono text-sm resize-none border-2 focus:border-blue-500"
                              placeholder="Contexto do negócio será exibido aqui..."
                            />
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        onClick={copyToClipboard}
                        variant="outline"
                        className="flex items-center gap-2 flex-1 sm:flex-none"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 text-green-600" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            Copiar
                          </>
                        )}
                      </Button>
                      
                      <Button
                        onClick={downloadPrompt}
                        variant="outline"
                        className="flex items-center gap-2 flex-1 sm:flex-none"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>

                      <Button
                        onClick={() => setShowPreview(true)}
                        variant="outline"
                        className="flex items-center gap-2 flex-1 sm:flex-none"
                      >
                        <Monitor className="h-4 w-4" />
                        Preview
                      </Button>

                      <div className="flex-1 sm:flex-none">
                        <Button
                          onClick={() => setShowSaveDialog(true)}
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                          <Rocket className="h-4 w-4 mr-2" />
                          Finalizar Projeto
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Navigation */}
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <Button
                      onClick={() => setLocation(`/project/${projectId}/content`)}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Voltar para Conteúdo
                    </Button>
                    
                    {!generatedPrompt && (
                      <div className="text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Gere seu prompt personalizado para finalizar o projeto
                        </p>
                      </div>
                    )}
                    
                    {generatedPrompt && (
                      <Button
                        onClick={() => setLocation('/')}
                        className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      >
                        Ver Projetos
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Credits Status */}
              <ModernCreditStatus />

              {/* Help Card */}
              <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-900/20 dark:via-slate-800 dark:to-indigo-900/20">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Info className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg text-blue-900 dark:text-blue-100">Dicas de Uso</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-white/60 dark:bg-slate-700/60 border border-blue-100 dark:border-blue-800/30">
                      <MousePointer2 className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-900 dark:text-blue-100">Prompt Completo</p>
                        <p className="text-blue-700 dark:text-blue-300">Use para máxima personalização e detalhes</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-white/60 dark:bg-slate-700/60 border border-blue-100 dark:border-blue-800/30">
                      <Zap className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-900 dark:text-blue-100">Prompt Light</p>
                        <p className="text-blue-700 dark:text-blue-300">Versão resumida para uso rápido</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-white/60 dark:bg-slate-700/60 border border-blue-100 dark:border-blue-800/30">
                      <ExternalLink className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-900 dark:text-blue-100">Onde usar</p>
                        <p className="text-blue-700 dark:text-blue-300">Replit, Cursor, Lovable e outras IAs</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              {generatedPrompt && (
                <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Estatísticas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Caracteres (Completo)</span>
                        <span className="font-semibold">{generatedPrompt.length.toLocaleString()}</span>
                      </div>
                      {generatedPromptLight && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Caracteres (Light)</span>
                          <span className="font-semibold">{generatedPromptLight.length.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Template</span>
                        <span className="font-semibold">{selectedTemplate.toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Seções</span>
                        <span className="font-semibold">{sections?.length || 0}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Save Confirmation Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader className="text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 mx-auto flex items-center justify-center">
              <Crown className="h-8 w-8 text-white" />
            </div>
            <DialogTitle className="text-xl">Finalizar Projeto</DialogTitle>
            <DialogDescription className="text-center">
              Você está prestes a finalizar o projeto <strong>{project?.companyName}</strong>. 
              O prompt será salvo e o projeto será marcado como concluído.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={savePromptMutation.isPending}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              {savePromptMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Finalizar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Preview do Prompt</DialogTitle>
            <DialogDescription>
              Visualização completa do prompt gerado para {project?.companyName}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto max-h-96 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <pre className="text-sm font-mono whitespace-pre-wrap text-gray-800 dark:text-gray-200">
              {promptType === 'complete' ? generatedPrompt : generatedPromptLight}
            </pre>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowPreview(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}