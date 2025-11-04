import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Download, Copy, Check, RefreshCw, Monitor, Rocket, ArrowLeft, ArrowRight, Star, Sparkles, Zap, Crown, FileText, Code, Palette } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useParams, useLocation } from 'wouter';
import type { Project, Briefing, ContentSection, Prompt } from '@shared/schema';
import jsPDF from 'jspdf';

export default function PromptPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const projectId = parseInt(params.id as string);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [generatedPromptLight, setGeneratedPromptLight] = useState('');
  const [businessContext, setBusinessContext] = useState('');
  const [promptType, setPromptType] = useState<'complete' | 'light'>('complete');
  const [copied, setCopied] = useState(false);

  // Fetch project data
  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  // Fetch briefing data
  const { data: briefing } = useQuery({
    queryKey: [`/api/projects/${projectId}/briefing`],
    enabled: !!projectId,
  });

  // Fetch content sections
  const { data: sections } = useQuery({
    queryKey: [`/api/projects/${projectId}/content`],
    enabled: !!projectId,
  });

  // Fetch existing prompt
  const { data: existingPrompt } = useQuery({
    queryKey: [`/api/projects/${projectId}/prompt`],
    enabled: !!projectId,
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
      toast({
        title: "Prompt salvo com sucesso!",
        description: "O projeto foi marcado como concluído.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'prompt'] });
      // Redirect to dashboard after successful save
      setTimeout(() => {
        setLocation('/');
      }, 1500);
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o prompt.",
        variant: "destructive",
      });
    },
  });

  // Utility function to extract colors correctly from briefing (handles both camelCase and snake_case)
  const extractBriefingColors = (briefing: any) => {
    const primary = briefing?.primaryColor || briefing?.primary_color || '#2563EB';
    const secondary = briefing?.secondaryColor || briefing?.secondary_color || '#10B981';
    const accent = briefing?.accentColor || briefing?.accent_color || '#F59E0B';
    
    console.log('🎨 Colors extracted from briefing:', { 
      primary, secondary, accent,
      briefingKeys: briefing ? Object.keys(briefing) : []
    });
    
    return { primary, secondary, accent };
  };

  // Function to generate visual style based on brand analysis
  const generateVisualStyle = (strategicVars: any, project: any, briefing?: any) => {
    const segment = project?.segment || '';
    const brandVoice = strategicVars?.brand_voice || '';
    const corePhi = strategicVars?.core_philosophy || '';
    const businessSector = strategicVars?.business_sector || '';
    const primaryColor = briefing?.primaryColor || '#3B82F6';
    const secondaryColor = briefing?.secondaryColor || '#10B981';
    
    // Análise das cores escolhidas pelo usuário
    const analyzeColorPalette = (primary: string, secondary: string) => {
      const isWarm = primary.includes('#f') || primary.includes('#e') || primary.includes('#d') || primary.includes('red') || primary.includes('orange') || primary.includes('yellow');
      const isCool = primary.includes('#0') || primary.includes('#1') || primary.includes('#2') || primary.includes('#3') || primary.includes('blue') || primary.includes('green');
      const isDark = primary.includes('#0') || primary.includes('#1') || primary.includes('#2') || primary.includes('black');
      const isVibrant = !isDark && (primary.includes('#f') || primary.includes('#e'));
      
      if (isDark) return 'elegante e sofisticado';
      if (isVibrant) return 'energético e moderno';
      if (isWarm) return 'acolhedor e confiável';
      if (isCool) return 'profissional e tecnológico';
      return 'equilibrado e versátil';
    };
    
    const colorPersonality = analyzeColorPalette(primaryColor, secondaryColor);
    
    // Análise do branding para definir estilo visual
    const combined = `${segment} ${brandVoice} ${corePhi} ${businessSector}`.toLowerCase();
    
    // Estilo baseado no segmento, tom de voz e cores escolhidas pelo usuário
    if (combined.includes('medicina') || combined.includes('saúde') || combined.includes('médic')) {
      return `Clean, confiável e humanizado com paleta ${colorPersonality} - aplicar ${primaryColor} em CTAs de agendamento e ${secondaryColor} em elementos de confiança, tipografia legível, elementos que transmitem cuidado médico`;
    }
    
    if (combined.includes('tecnologia') || combined.includes('software') || combined.includes('digital')) {
      return `Moderno e inovador com identidade ${colorPersonality} - usar ${primaryColor} em elementos tech principais e ${secondaryColor} em microinterações, gradientes sutis entre as cores, elementos que demonstram expertise`;
    }
    
    if (combined.includes('automotiv') || combined.includes('mecânic') || combined.includes('auto')) {
      return `Sólido e confiável com visual ${colorPersonality} - destacar ${primaryColor} em CTAs de orçamento e ${secondaryColor} em elementos de credibilidade, tipografia robusta, elementos que transmitem experiência técnica`;
    }
    
    if (combined.includes('nutrição') || combined.includes('personal') || combined.includes('fitness')) {
      return `Energético e motivador com visual ${colorPersonality} - aplicar ${primaryColor} em CTAs de transformação e ${secondaryColor} em elementos de progresso, design dinâmico que inspira ação`;
    }
    
    if (combined.includes('psicolog') || combined.includes('terapia') || combined.includes('mental')) {
      return `Acolhedor e tranquilo com paleta ${colorPersonality} - usar ${primaryColor} sutilmente em CTAs de contato e ${secondaryColor} em elementos de conforto, design que transmite segurança emocional`;
    }
    
    if (combined.includes('restaurante') || combined.includes('gastronomia') || combined.includes('alimenta')) {
      return `Apetitoso e acolhedor com identidade ${colorPersonality} - destacar ${primaryColor} em CTAs de pedido e ${secondaryColor} em elementos gastronômicos, design que desperta apetite`;
    }
    
    if (combined.includes('veterinár') || combined.includes('pet') || combined.includes('animal')) {
      return 'Carinhoso e confiável - cores amigáveis, elementos lúdicos mas profissionais, design que transmite amor pelos pets';
    }
    
    if (combined.includes('marketing') || combined.includes('publicidade') || combined.includes('digital')) {
      return 'Criativo e impactante - design ousado, cores vibrantes, elementos visuais que demonstram capacidade criativa';
    }
    
    if (combined.includes('turismo') || combined.includes('viagem') || combined.includes('aventur')) {
      return 'Inspirador e aventureiro - imagens deslumbrantes, cores que remetem à natureza, elementos que despertam wanderlust';
    }
    
    if (combined.includes('consultoria') || combined.includes('negócios') || combined.includes('empresarial')) {
      return 'Executivo e sofisticado - design elegante, cores corporativas, elementos que transmitem autoridade e expertise';
    }
    
    if (combined.includes('educação') || combined.includes('ensino') || combined.includes('curso')) {
      return 'Didático e acessível - design claro, cores amigáveis, elementos que facilitam aprendizado e engajamento';
    }
    
    if (combined.includes('arquitetura') || combined.includes('design') || combined.includes('decoração')) {
      return 'Estético e refinado - design impecável, cores harmoniosas, elementos que demonstram senso estético apurado';
    }
    
    // Análise do tom de voz para refinamento
    if (brandVoice.includes('técnico') || brandVoice.includes('científico')) {
      return 'Técnico e profissional - design preciso, cores sóbrias, elementos que demonstram conhecimento especializado';
    }
    
    if (brandVoice.includes('acolhedor') || brandVoice.includes('empático') || brandVoice.includes('humano')) {
      return 'Humano e acolhedor - design caloroso, cores suaves, elementos que criam conexão emocional';
    }
    
    if (brandVoice.includes('motivador') || brandVoice.includes('encorajador') || brandVoice.includes('energético')) {
      return 'Energético e motivador - design dinâmico, cores vibrantes, elementos que inspiram ação';
    }
    
    // Fallback baseado na filosofia central
    if (corePhi.includes('qualidade') || corePhi.includes('excelência')) {
      return 'Premium e sofisticado - design refinado, cores elegantes, elementos que transmitem qualidade superior';
    }
    
    // Fallback padrão personalizado com as cores do usuário
    return `Moderno e profissional com identidade ${colorPersonality} - aplicar ${primaryColor} estrategicamente em CTAs principais e ${secondaryColor} em elementos de apoio, design equilibrado que transmite confiança`;
  };

  // Function to generate V2.0 Coding Template using database template
  // Remove V2.0 templates - keeping only V3.1 and V3.2
  
  const generateV2CodingTemplate = async (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template from database
      const response = await fetch(`/api/templates/v2-coding`);
      if (!response.ok) {
        throw new Error('Template não encontrado no banco de dados');
      }
      
      const templateData = await response.json();
      let templateStructure = templateData.structure;

      const contentBySection = sections.reduce((acc: any, section: any) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {});

      // Replace all template variables
      const templateVariables = {
        OBJETIVO_SITE: (briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Criar um site de alta conversão',
        NOME_EMPRESA: project?.companyName || 'Nome da Empresa',
        SETOR_NEGOCIO: strategicVars?.business_sector || project?.segment || 'Setor de Atuação',
        LOCALIZACAO_EMPRESA: project?.location || 'Localização',
        PROVA_SOCIAL: strategicVars?.social_proof || '3+ anos de experiência',
        DESCRICAO_NEGOCIO: (project as any)?.businessDescription || 'Descrição detalhada do negócio',
        
        PUBLICO_ALVO: strategicVars?.target_audience || 'Público-alvo específico',
        DESAFIOS_PUBLICO: strategicVars?.audience_challenges || 'Principais desafios do público',
        ASPIRACOES_PUBLICO: strategicVars?.audience_aspirations || 'Aspirações do público',
        CONTEXTO_MERCADO: strategicVars?.market_context || 'Contexto de mercado',
        
        DIFERENCIAL_COMPETITIVO: strategicVars?.competitive_differential || 'Diferencial competitivo',
        O_QUE_OFERECO: strategicVars?.what_i_offer || 'Principais ofertas',
        MODELO_ENTREGA: strategicVars?.delivery_model || 'Modelo de entrega',
        PROMESSA_FINAL: strategicVars?.final_promise || 'Promessa final',
        
        TOM_VOZ: strategicVars?.brand_voice || 'Profissional e confiável',
        FILOSOFIA_CENTRAL: strategicVars?.core_philosophy || 'Filosofia central',
        
        // Novas variáveis dinâmicas
        OBJECOES_COMUNS: strategicVars?.common_objections || 'Desconfiança em novos fornecedores, preocupação com qualidade, receio de investimento',
        EMOCAO_DESEJADA: strategicVars?.desired_emotion || 'Confiança e segurança',
        TERCEIRO_SERVICO: strategicVars?.third_service || 'Consultoria especializada',
        TICKET_MEDIO: strategicVars?.average_ticket || 'Sob consulta',
        COR_DESTAQUE: strategicVars?.accent_color || '#28a745',
        
        NUMERO_WHATSAPP: (briefing as any)?.whatsappNumber || project?.whatsapp || '(11) 99999-9999',
        EMAIL_EMPRESA: project?.email || 'contato@empresa.com',
        
        CORES_PRIMARIAS: (briefing as any)?.primaryColor || '#3B82F6',
        COR_SECUNDARIA: (briefing as any)?.secondaryColor || '#10B981',
        CORES_SECUNDARIAS: (briefing as any)?.secondaryColor || '#10B981',

        ESTILO_VISUAL: generateVisualStyle(strategicVars, project, briefing),
        INSPIRACAO: 'Sites de alta conversão',
        
        // Content Sections
        CONTEUDO_HOME: contentBySection.home || 'Conteúdo da seção Home',
        CONTEUDO_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTEUDO_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTEUDO_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTEUDO_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTEUDO_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`{${key}}`, 'g');
        templateStructure = templateStructure.replace(regex, value);
      });

      return templateStructure;
    } catch (error) {
      console.error('Error generating V2.0 Coding template:', error);
      return `# Template V2.0 Coding - Erro na Geração

Ocorreu um erro ao buscar o template do banco de dados.

**Dados do Projeto:**
- Empresa: ${project?.companyName || 'N/A'}
- Segmento: ${project?.segment || 'N/A'}
- Localização: ${project?.location || 'N/A'}
- WhatsApp: ${project?.whatsapp || 'N/A'}
- Cores: ${(briefing as any)?.primaryColor || '#3B82F6'} / ${(briefing as any)?.secondaryColor || '#10B981'}

*Por favor, tente novamente ou entre em contato com o suporte.*`;
    }
  };

  // Function to generate V2.0 Beta Template using database template
  const generateV2BetaTemplate = async (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template from database
      const response = await fetch(`/api/templates/v2-beta`);
      if (!response.ok) {
        throw new Error('Template V2.0 Beta não encontrado no banco de dados');
      }
      
      const templateData = await response.json();
      let templateStructure = templateData.structure;

      const contentBySection = sections.reduce((acc: any, section: any) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {});

      // Replace all template variables
      const templateVariables = {
        OBJETIVO_SITE: (briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Criar um site de alta conversão',
        NOME_EMPRESA: project?.companyName || 'Nome da Empresa',
        SETOR_NEGOCIO: strategicVars?.business_sector || project?.segment || 'Setor de Atuação',
        LOCALIZACAO_EMPRESA: project?.location || 'Localização',
        PROVA_SOCIAL: strategicVars?.social_proof || '3+ anos de experiência',
        DESCRICAO_NEGOCIO: (project as any)?.businessDescription || 'Descrição detalhada do negócio',
        
        PUBLICO_ALVO: strategicVars?.target_audience || 'Público-alvo específico',
        DESAFIOS_PUBLICO: strategicVars?.audience_challenges || 'Principais desafios do público',
        ASPIRACOES_PUBLICO: strategicVars?.audience_aspirations || 'Aspirações do público',
        CONTEXTO_MERCADO: strategicVars?.market_context || 'Contexto de mercado',
        
        DIFERENCIAL_COMPETITIVO: strategicVars?.competitive_differential || 'Diferencial competitivo',
        O_QUE_OFERECO: strategicVars?.what_i_offer || 'Principais ofertas',
        MODELO_ENTREGA: strategicVars?.delivery_model || 'Modelo de entrega',
        PROMESSA_FINAL: strategicVars?.final_promise || 'Promessa final',
        
        TOM_VOZ: strategicVars?.brand_voice || 'Profissional e confiável',
        FILOSOFIA_CENTRAL: strategicVars?.core_philosophy || 'Filosofia central',
        
        // Novas variáveis dinâmicas
        OBJECOES_COMUNS: strategicVars?.common_objections || 'Desconfiança em novos fornecedores, preocupação com qualidade, receio de investimento',
        EMOCAO_DESEJADA: strategicVars?.desired_emotion || 'Confiança e segurança',
        TERCEIRO_SERVICO: strategicVars?.third_service || 'Consultoria especializada',
        TICKET_MEDIO: strategicVars?.average_ticket || 'Sob consulta',
        COR_DESTAQUE: strategicVars?.accent_color || '#28a745',
        
        NUMERO_WHATSAPP: (briefing as any)?.whatsappNumber || project?.whatsapp || '(11) 99999-9999',
        EMAIL_EMPRESA: project?.email || 'contato@empresa.com',
        
        CORES_PRIMARIAS: (briefing as any)?.primaryColor || '#3B82F6',
        COR_SECUNDARIA: (briefing as any)?.secondaryColor || '#10B981',
        CORES_SECUNDARIAS: (briefing as any)?.secondaryColor || '#10B981',

        ESTILO_VISUAL: generateVisualStyle(strategicVars, project, briefing),
        INSPIRACAO: 'Sites de alta conversão',
        
        // Content Sections
        CONTEUDO_HOME: contentBySection.home || 'Conteúdo da seção Home',
        CONTEUDO_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTEUDO_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTEUDO_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTEUDO_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTEUDO_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`{${key}}`, 'g');
        templateStructure = templateStructure.replace(regex, value);
      });

      return templateStructure;
    } catch (error) {
      console.error('Error generating V2.0 Beta template:', error);
      return `# Template V2.0 Beta - Erro na Geração

Ocorreu um erro ao buscar o template do banco de dados.

**Dados do Projeto:**
- Empresa: ${project?.companyName || 'N/A'}
- Segmento: ${project?.segment || 'N/A'}
- Localização: ${project?.location || 'N/A'}

*Template V2.0 Beta não disponível. Tente o V2.0 Coding.*`;
    }
  };

  // Function to generate V2.0 Brand Template using database template
  const generateV2BrandTemplate = async (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template from database
      const response = await fetch(`/api/templates/v2-brand`);
      if (!response.ok) {
        throw new Error('Template v2-brand não encontrado no banco de dados');
      }
      
      const templateData = await response.json();
      let templateStructure = templateData.structure;

      const contentBySection = sections.reduce((acc: any, section: any) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {});

      // Template variables specifically for V2.0 Brand template
      const templateVariables = {
        WEBSITE_OBJETIVO: (briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Criar um site de alta conversão com foco em branding',
        COMPANY_NAME: project?.companyName || 'Nome da Empresa',
        BUSINESS_SECTOR: strategicVars?.business_sector || project?.segment || 'Setor de Atuação',
        COMPANY_LOCATION: project?.location || 'Localização',
        SOCIAL_PROOF: strategicVars?.social_proof || '3+ anos de experiência',
        
        TARGET_AUDIENCE: strategicVars?.target_audience || 'Público-alvo específico',
        AUDIENCE_CHALLENGES: strategicVars?.audience_challenges || 'Principais desafios do público',
        AUDIENCE_ASPIRATIONS: strategicVars?.audience_aspirations || 'Aspirações do público',
        MARKET_CONTEXT: strategicVars?.market_context || 'Contexto de mercado',
        
        COMPETITIVE_DIFFERENTIAL: strategicVars?.competitive_differential || 'Diferencial competitivo',
        WHAT_I_OFFER: strategicVars?.what_i_offer || 'Principais ofertas',
        DELIVERY_MODEL: strategicVars?.delivery_model || 'Modelo de entrega',
        FINAL_PROMISE: strategicVars?.final_promise || 'Promessa final',
        
        BRAND_VOICE: strategicVars?.brand_voice || 'Profissional e confiável',
        CENTRAL_PHILOSOPHY: strategicVars?.central_philosophy || 'Filosofia central',
        
        WHATSAPP_NUMBER: project?.whatsapp || '(11) 99999-9999',
        COMPANY_EMAIL: project?.email || 'contato@empresa.com',
        
        PRIMARY_COLORS: (briefing as any)?.primaryColor || '#2563EB',
        SECONDARY_COLORS: (briefing as any)?.secondaryColor || '#10B981',
        VISUAL_STYLE: generateVisualStyle(strategicVars, project, briefing),
        INSPIRACAO: 'Sites de alta conversão com foco em branding',
        
        // Content Sections
        CONTENT_HOME: contentBySection.home || 'Conteúdo da seção Home',
        CONTENT_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTENT_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTENT_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTENT_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTENT_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato',
        // V3.0 addition: Accent color for CTAs and interactive elements
        ACCENT_COLOR: briefing?.accentColor || '#F59E0B'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`{${key}}`, 'g');
        templateStructure = templateStructure.replace(regex, value);
      });

      return templateStructure;
    } catch (error) {
      console.error('Error generating V2.0 Brand template:', error);
      return `# MetaPrompt Universal V2.0 - Brand Focus - Erro na Geração

Ocorreu um erro ao buscar o template do banco de dados.

**Dados do Projeto:**
- Empresa: ${project?.companyName || 'N/A'}
- Segmento: ${project?.segment || 'N/A'}
- Localização: ${project?.location || 'N/A'}
- WhatsApp: ${project?.whatsapp || 'N/A'}

*Template V2.0 Brand não disponível. Verifique a configuração do banco de dados.*`;
    }
  };

  // V3.0 Brand template generation function
  const generateV3BrandTemplate = async (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template from database
      const templateResponse = await apiRequest('/api/templates/v3-brand');
      let templateStructure = templateResponse.structure;

      // Prepare content by section
      const contentBySection = (sections || []).reduce((acc, section) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {} as Record<string, string>);

      // Map variables for V3.0 template
      const templateVariables = {
        // Core variables
        WEBSITE_OBJETIVO: briefing?.siteObjective || project?.siteObjectives || 'Desenvolver um site institucional profissional',
        COMPANY_NAME: project?.companyName || 'Empresa',
        BUSINESS_SECTOR: project?.segment || 'Serviços',
        COMPANY_LOCATION: project?.location || 'Brasil',
        
        // Strategic variables from AI analysis  
        TARGET_AUDIENCE: strategicVars?.TARGET_AUDIENCE || briefing?.targetAudience || 'Público em geral',
        AUDIENCE_CHALLENGES: strategicVars?.AUDIENCE_CHALLENGES || 'Principais desafios do público',
        WHAT_I_OFFER: strategicVars?.WHAT_I_OFFER || 'Nossos serviços',
        COMPETITIVE_DIFFERENTIAL: strategicVars?.COMPETITIVE_DIFFERENTIAL || 'Nosso diferencial',
        DELIVERY_MODEL: strategicVars?.DELIVERY_MODEL || 'Nossa metodologia',
        SOCIAL_PROOF: strategicVars?.SOCIAL_PROOF || 'Anos de experiência',
        BRAND_VOICE: strategicVars?.BRAND_VOICE || 'Profissional',
        FINAL_PROMISE: strategicVars?.FINAL_PROMISE || 'Compromisso com resultados',
        
        // Contact and business info
        WHATSAPP_NUMBER: project?.whatsapp || '',
        COMPANY_EMAIL: project?.email || '',
        
        // Design colors
        PRIMARY_COLORS: briefing?.primaryColor || '#3B82F6',
        SECONDARY_COLORS: briefing?.secondaryColor || '#10B981', 
        ACCENT_COLOR: briefing?.accentColor || '#F59E0B',
        VISUAL_STYLE: briefing?.visualStyle || 'Moderno e Profissional',
        
        // Content from each section
        CONTENT_HOME: contentBySection.home || 'Conteúdo da seção Home',
        CONTENT_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTENT_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTENT_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTENT_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTENT_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`{${key}}`, 'g');
        templateStructure = templateStructure.replace(regex, value);
      });

      return templateStructure;
    } catch (error) {
      console.error('Error generating V3.0 Brand template:', error);
      return `# MetaPrompt Universal V3.0 - Sites de Alta Conversão - Erro na Geração

Ocorreu um erro ao buscar o template do banco de dados.

**Dados do Projeto:**
- Empresa: ${project?.companyName || 'N/A'}
- Segmento: ${project?.segment || 'N/A'}
- Localização: ${project?.location || 'N/A'}
- WhatsApp: ${project?.whatsapp || 'N/A'}

*Template V3.0 Brand não disponível. Verifique a configuração do banco de dados.*`;
    }
  };

  // Generate V3.2 Generator Template from Database (Default)
  const generateV32GeneratorTemplate = async (project: Project, briefing: Briefing, sections: ContentSection[], strategicVars: any) => {
    try {
      // Debug: Check briefing colors
      console.log('🎨 V3.2 Briefing Colors:', {
        primaryColor: briefing?.primaryColor,
        primary_color: (briefing as any)?.primary_color,
        briefingKeys: Object.keys(briefing || {})
      });
      
      // Fetch template structure from database using template_type
      const response = await fetch('/api/templates/by-type/v32-generator');
      if (!response.ok) {
        throw new Error('Template V3.2 não encontrado no banco de dados');
      }
      const templateData = await response.json();
      let templateContent = templateData.structure;
      
      // Validate template content
      if (!templateContent || templateContent.length < 1000) {
        throw new Error('Template V3.2 estrutura incompleta no banco de dados');
      }
      
      // Strategic variables
      const vars = strategicVars || {};
      
      // Content by section
      const contentBySection = sections.reduce((acc, section) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {} as Record<string, string>);

      // Extract colors correctly from briefing
      const colors = extractBriefingColors(briefing);

      // Template variables mapping for V3.2 (todas as 18 variáveis estratégicas)
      const templateVariables = {
        // Objetivo principal
        WEBSITE_OBJETIVO: vars.strategic_objective || briefing?.siteObjective || `Apresentar a ${project?.companyName || 'empresa'} como referência em ${project?.segment || 'seu segmento'} e facilitar contato via WhatsApp`,
        
        // Identidade da empresa (4 variáveis)
        COMPANY_NAME: project?.companyName || 'Nome da Empresa',
        BUSINESS_SECTOR: vars.business_sector || project?.segment || 'Setor de Atuação',
        COMPANY_LOCATION: project?.location || 'Localização',
        SOCIAL_PROOF: vars.social_proof || 'Experiência consolidada no mercado',
        
        // Público-alvo e contexto (4 variáveis)
        TARGET_AUDIENCE: vars.target_audience || 'Clientes que buscam qualidade',
        AUDIENCE_CHALLENGES: vars.audience_challenges || 'Necessidades específicas do mercado',
        AUDIENCE_ASPIRATIONS: vars.audience_aspirations || 'Objetivos e desejos do público',
        MARKET_CONTEXT: vars.market_context || 'Contexto atual do mercado',
        
        // Proposta de valor (5 variáveis)
        COMPETITIVE_DIFFERENTIAL: vars.competitive_differential || 'Atendimento personalizado e qualidade excepcional',
        WHAT_I_OFFER: vars.what_i_offer || 'Soluções personalizadas',
        DELIVERY_MODEL: vars.delivery_model || 'Atendimento personalizado',
        FINAL_PROMISE: vars.final_promise || 'Resultados que superam expectativas',
        NON_NEGOTIABLE_VALUES: vars.non_negotiable_values || 'Compromisso com a qualidade',
        
        // Comunicação (3 variáveis)
        BRAND_VOICE: vars.brand_voice || 'Profissional e acolhedor',
        CORE_PHILOSOPHY: vars.core_philosophy || 'Filosofia central da empresa',
        STRATEGIC_OBJECTIVE: vars.strategic_objective || 'Objetivo estratégico principal',
        
        // Novas variáveis dinâmicas V3.2 (2 variáveis)
        COMMON_OBJECTIONS: vars.common_objections || 'Principais objeções dos clientes',
        DESIRED_EMOTION: vars.desired_emotion || 'Confiança e segurança',
        
        // Contato
        WHATSAPP_NUMBER: project?.whatsapp || '5511999999999',
        COMPANY_EMAIL: project?.email || 'contato@empresa.com',
        
        // Design System (cores + estilo visual)
        PRIMARY_COLORS: colors.primary,
        SECONDARY_COLORS: colors.secondary,
        ACCENT_COLOR: colors.accent,
        VISUAL_STYLE: generateVisualStyle(strategicVars, project, briefing),
        
        // Content sections
        CONTENT_HOME: contentBySection.home || 'Conteúdo da página inicial',
        CONTENT_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTENT_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTENT_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTENT_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTENT_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`\\{${key}\\}`, 'g');
        templateContent = templateContent.replace(regex, String(value));
      });

      return templateContent;
    } catch (error) {
      console.error('Error generating V3.2 Generator template:', error);
      throw new Error(`Erro ao carregar template V3.2: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  // Generate V3.1 Conversion Template from Database (Legacy)
  const generateV31ConversionTemplate = async (project: Project, briefing: Briefing, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template structure from database - ensure we get the largest one
      const response = await fetch('/api/templates/v31-conversion');
      if (!response.ok) {
        throw new Error('Template V3.1 não encontrado no banco de dados');
      }
      const templateData = await response.json();
      let templateContent = templateData.structure;
      
      // Validate template content
      if (!templateContent || templateContent.length < 1000) {
        throw new Error('Template V3.1 estrutura incompleta no banco de dados');
      }
      
      // Strategic variables
      const vars = strategicVars || {};
      
      // Content by section
      const contentBySection = sections.reduce((acc, section) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {} as Record<string, string>);

      // Template variables mapping for V3.1 (todas as 18 variáveis estratégicas)
      const templateVariables = {
        // Objetivo principal
        WEBSITE_OBJETIVO: vars.strategic_objective || briefing?.siteObjective || `Apresentar a ${project?.companyName || 'empresa'} como referência em ${project?.segment || 'seu segmento'} e facilitar contato via WhatsApp`,
        
        // Identidade da empresa (4 variáveis)
        COMPANY_NAME: project?.companyName || 'Nome da Empresa',
        BUSINESS_SECTOR: vars.business_sector || project?.segment || 'Setor de Atuação',
        COMPANY_LOCATION: project?.location || 'Localização',
        SOCIAL_PROOF: vars.social_proof || 'Experiência consolidada no mercado',
        
        // Público-alvo e contexto (4 variáveis)
        TARGET_AUDIENCE: vars.target_audience || 'Clientes que buscam qualidade',
        AUDIENCE_CHALLENGES: vars.audience_challenges || 'Necessidades específicas do mercado',
        AUDIENCE_ASPIRATIONS: vars.audience_aspirations || 'Objetivos e desejos do público',
        MARKET_CONTEXT: vars.market_context || 'Contexto atual do mercado',
        
        // Proposta de valor (5 variáveis)
        COMPETITIVE_DIFFERENTIAL: vars.competitive_differential || 'Atendimento personalizado e qualidade excepcional',
        WHAT_I_OFFER: vars.what_i_offer || 'Soluções personalizadas',
        DELIVERY_MODEL: vars.delivery_model || 'Atendimento personalizado',
        FINAL_PROMISE: vars.final_promise || 'Resultados que superam expectativas',
        NON_NEGOTIABLE_VALUES: vars.non_negotiable_values || 'Compromisso com a qualidade',
        
        // Comunicação (3 variáveis)
        BRAND_VOICE: vars.brand_voice || 'Profissional e acolhedor',
        CORE_PHILOSOPHY: vars.core_philosophy || 'Filosofia central da empresa',
        STRATEGIC_OBJECTIVE: vars.strategic_objective || 'Objetivo estratégico principal',
        
        // Novas variáveis dinâmicas V3.1 (2 variáveis)
        COMMON_OBJECTIONS: vars.common_objections || 'Principais objeções dos clientes',
        DESIRED_EMOTION: vars.desired_emotion || 'Confiança e segurança',
        
        // Contato
        WHATSAPP_NUMBER: project?.whatsapp || '5511999999999',
        COMPANY_EMAIL: project?.email || 'contato@empresa.com',
        
        // Design System (cores + estilo visual)
        PRIMARY_COLORS: (briefing as any)?.primaryColor || '#2563EB',
        SECONDARY_COLORS: (briefing as any)?.secondaryColor || '#10B981',
        ACCENT_COLOR: (briefing as any)?.accentColor || '#F59E0B',
        VISUAL_STYLE: generateVisualStyle(strategicVars, project, briefing),
        
        // Content sections
        CONTENT_HOME: contentBySection.home || 'Conteúdo da página inicial',
        CONTENT_SOBRE: contentBySection.sobre || 'Conteúdo da seção Sobre',
        CONTENT_DIFERENCIAIS: contentBySection.diferenciais || 'Conteúdo da seção Diferenciais',
        CONTENT_SERVICOS: contentBySection.servicos || 'Conteúdo da seção Serviços',
        CONTENT_DEPOIMENTOS: contentBySection.depoimentos || 'Conteúdo da seção Depoimentos',
        CONTENT_CONTATO: contentBySection.contato || 'Conteúdo da seção Contato'
      };

      // Replace all variables in template
      Object.entries(templateVariables).forEach(([key, value]) => {
        const regex = new RegExp(`\\{${key}\\}`, 'g');
        templateContent = templateContent.replace(regex, String(value));
      });

      return templateContent;
    } catch (error) {
      console.error('Error generating V3.1 Conversion template:', error);
      throw new Error(`Erro ao carregar template V3.1: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const generatePrompt = async (templateType: 'v31-conversion' | 'v32-generator' = 'v32-generator') => {
    if (!project || !briefing || !sections) {
      toast({
        title: "Dados incompletos",
        description: "Certifique-se de que todas as etapas anteriores foram concluídas.",
        variant: "destructive",
      });
      return;
    }

    const getSiteTypeLabel = (siteType: string) => {
      const labels: Record<string, string> = {
        'corporativo': 'Site Institucional',
        'servicos': 'Site Profissional',
        'curso_online': 'Landing Page de Curso'
      };
      return labels[siteType] || siteType;
    };

    // Extract strategic variables from briefing
    const strategicVars = (briefing as any)?.strategicVariables || {};

    let generatedPrompt: string;
    
    switch (templateType) {
      case 'v31-conversion':
        generatedPrompt = await generateV31ConversionTemplate(project as any, briefing, sections as ContentSection[], strategicVars);
        break;
      case 'v32-generator':
      default:
        generatedPrompt = await generateV32GeneratorTemplate(project as any, briefing, sections as ContentSection[], strategicVars);
        break;
    }

    // Generate business context (to be used separately with light prompt)
    const contextData = generateBusinessContext(project, briefing, sections as ContentSection[], strategicVars);
    
    // Generate light prompt (references the context)
    const lightPrompt = generateLightPrompt(templateType);
    
    setGeneratedPrompt(generatedPrompt);
    setGeneratedPromptLight(lightPrompt);
    setBusinessContext(contextData);
  };

  // Function to generate business context for separate download
  const generateBusinessContext = (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    const contentBySection = sections.reduce((acc: any, section: any) => {
      acc[section.sectionKey] = section.content;
      return acc;
    }, {});

    return `# CONTEXTO DO NEGÓCIO - ${project?.companyName || 'Empresa'}
*Base de conhecimento para MetaPrompt Universal V3.1 Pro*

## 📊 DADOS FUNDAMENTAIS
- **Empresa:** ${project?.companyName || 'Nome da Empresa'}
- **Segmento:** ${strategicVars?.business_sector || project?.segment || 'Setor de Atuação'}
- **Localização:** ${project?.location || 'Localização'}
- **WhatsApp:** ${project?.whatsapp || 'Não informado'}
- **Email:** ${project?.email || 'Não informado'}
- **Tipo de Site:** ${project?.siteType === 'corporativo' ? 'Site Institucional' : project?.siteType === 'servicos' ? 'Site de Serviços' : project?.siteType === 'curso_online' ? 'Landing Page de Curso' : 'Site Corporativo'}

## 🎯 18 VARIÁVEIS ESTRATÉGICAS V3.1 PRO

### CORE BUSINESS (Variáveis 1-6)
1. **what_i_offer:** ${strategicVars?.what_i_offer || 'Principais ofertas e serviços'}
2. **business_sector:** ${strategicVars?.business_sector || 'Setor de atuação'}
3. **competitive_differential:** ${strategicVars?.competitive_differential || 'Diferencial competitivo único'}
4. **target_audience:** ${strategicVars?.target_audience || 'Público-alvo específico'}
5. **audience_challenges:** ${strategicVars?.audience_challenges || 'Principais desafios do público'}
6. **audience_aspirations:** ${strategicVars?.audience_aspirations || 'Aspirações e objetivos do público'}

### BRAND IDENTITY (Variáveis 7-12)
7. **brand_voice:** ${strategicVars?.brand_voice || 'Tom de voz da marca'}
8. **strategic_objective:** ${strategicVars?.strategic_objective || 'Objetivo estratégico principal'}
9. **core_philosophy:** ${strategicVars?.core_philosophy || 'Filosofia e valores centrais'}
10. **delivery_model:** ${strategicVars?.delivery_model || 'Modelo de entrega/atendimento'}
11. **social_proof:** ${strategicVars?.social_proof || 'Provas sociais e credibilidade'}
12. **non_negotiable_values:** ${strategicVars?.non_negotiable_values || 'Valores inegociáveis'}

### MARKET POSITIONING (Variáveis 13-18)
13. **market_context:** ${strategicVars?.market_context || 'Contexto e situação do mercado'}
14. **final_promise:** ${strategicVars?.final_promise || 'Promessa final ao cliente'}
15. **common_objections:** ${strategicVars?.common_objections || 'Objeções mais comuns dos clientes'}
16. **desired_emotion:** ${strategicVars?.desired_emotion || 'Emoção que queremos despertar'}
17. **third_service:** ${strategicVars?.third_service || 'Terceiro serviço/diferencial'}
18. **average_ticket:** ${strategicVars?.average_ticket || 'Ticket médio/faixa de preços'}

## 🎨 IDENTIDADE VISUAL
- **Cor Primária:** ${(briefing as any)?.primaryColor || '#2563EB'} (Para CTAs e elementos principais)
- **Cor Secundária:** ${(briefing as any)?.secondaryColor || '#10B981'} (Para apoio e destaques)
- **Cor de Destaque:** ${strategicVars?.accent_color || '#F59E0B'} (Para urgência e ação)
- **Estilo Visual:** ${generateVisualStyle(strategicVars, project, briefing)}

## 💬 ESTRATÉGIA DE CONVERSÃO

### FÓRMULA DA PROPOSTA DE VALOR:
"Eu ajudo **${strategicVars?.target_audience || 'público-alvo'}** que sofrem com **${strategicVars?.audience_challenges || 'principais desafios'}** a **${strategicVars?.what_i_offer || 'solução oferecida'}**, para que possam **${strategicVars?.audience_aspirations || 'alcançar objetivos'}**, sem que **${strategicVars?.common_objections || 'enfrentem objeções comuns'}**."

### DIFERENCIAL PRINCIPAL:
${strategicVars?.competitive_differential || 'Diferencial competitivo que nos destaca no mercado'}

### PROMESSA FINAL:
${strategicVars?.final_promise || 'Transformação ou resultado final entregue'}

## 📝 CONTEÚDO DAS SEÇÕES

### 🏠 HOME/HERO
${contentBySection.home || 'Conteúdo impactante da página inicial com proposta de valor clara'}

### 👥 SOBRE NÓS
${contentBySection.sobre || 'História, credibilidade e valores da empresa'}

### ⭐ DIFERENCIAIS
${contentBySection.diferenciais || 'Principais diferenciais competitivos únicos'}

### 🛠️ SERVIÇOS
${contentBySection.servicos || 'Descrição dos serviços com benefícios específicos'}

### 💬 DEPOIMENTOS
${contentBySection.depoimentos || 'Prova social e cases de sucesso'}

### 📞 CONTATO
${contentBySection.contato || 'Convite persuasivo para contato com remoção de barreiras'}

## 🚨 INSTRUÇÕES CRÍTICAS DE USO

### APLICAÇÃO DAS VARIÁVEIS:
- **TODAS as 18 variáveis** devem ser aplicadas estrategicamente no site
- Use **${strategicVars?.brand_voice || 'tom profissional'}** consistentemente em todo conteúdo
- Destaque **${strategicVars?.competitive_differential || 'diferencial principal'}** em múltiplas seções
- Neutralize **${strategicVars?.common_objections || 'objeções comuns'}** proativamente

### CONVERSÃO PRIORITÁRIA:
- CTAs principais devem gerar **${strategicVars?.desired_emotion || 'emoção desejada'}**
- Ticket médio **${strategicVars?.average_ticket || 'faixa de preços'}** deve influenciar posicionamento
- **${strategicVars?.social_proof || 'Provas sociais'}** devem aparecer estrategicamente

### CONTATO PREFERENCIAL:
- **WhatsApp:** ${project?.whatsapp || 'Configurar número'}
- **Mensagem pré-definida:** "Olá! Vi o site de vocês e gostaria de saber mais sobre [inserir serviço específico]."

---
**IMPORTANTE:** Este contexto contém todas as informações necessárias para criar um site de alta conversão. Use cada variável estrategicamente para maximizar resultados.`;
  };

  // Function to generate light prompt that references the context
  const generateLightPrompt = (templateType: string) => {
    // V3.1 Pro specific light prompt with enhanced conversion focus
    if (templateType === 'v31-conversion') {
      return `# 🚀 MetaPrompt Universal V3.1 Pro - Prompt Leve + Contexto

Você é um **desenvolvedor web especialista** que **DOMINA completamente** a criação de sites de alta conversão.

## 📋 SISTEMA DUAL - COMO USAR

### MÉTODO DE TRABALHO:
1. **LEIA PRIMEIRO** o arquivo "contexto-negocio.md" fornecido
2. **APLIQUE** todas as 18 variáveis estratégicas do contexto
3. **CRIE** um site focado em conversão máxima
4. **TESTE** mentalmente cada elemento de conversão

## 🎯 ESTRUTURA V3.1 PRO

### SEÇÕES OBRIGATÓRIAS:
- **Hero/Home:** Proposta de valor + CTA principal
- **Sobre:** Credibilidade + Prova social
- **Diferenciais:** 3-4 únicos e mensuráveis
- **Serviços:** Benefícios específicos + Preços/Valores
- **Depoimentos:** Social proof autêntica
- **Contato:** Remoção de barreiras + Urgência

### CONVERSÃO - ELEMENTOS CRÍTICOS:
- **CTAs Primários:** Baseados no contexto (WhatsApp/Formulário)
- **Objeções:** Antecipe e neutralize conforme contexto
- **Urgência:** Crie escassez ou limitação temporal
- **Prova Social:** Números, cases, depoimentos
- **Benefícios:** Focados em resultados, não características

## 🎨 DESIGN DE CONVERSÃO

### CORES ESTRATÉGICAS:
- **Primária:** Para CTAs e elementos de conversão
- **Secundária:** Para apoio e hierarquia visual
- **Accent:** Conforme contexto da marca

### PSICOLOGIA APLICADA:
- **Hierarquia Visual:** Guie o olhar para conversão
- **Contraste:** CTAs devem "saltar" da página
- **Espaçamento:** Respiro visual que facilita leitura
- **Tipografia:** Legibilidade máxima em mobile

## 📱 TÉCNICO ESSENCIAL

### RESPONSIVIDADE:
- Mobile-first (80% dos acessos)
- Breakpoints: 320px, 768px, 1024px, 1440px
- Touch targets mínimos: 44px

### PERFORMANCE:
- Loading < 3 segundos
- Core Web Vitals otimizados
- Lazy loading para imagens

### FUNCIONAL:
- WhatsApp com mensagem pré-definida
- Formulários com validação
- Analytics/tracking configurados

## 🔥 FÓRMULAS DE CONVERSÃO

### HEADLINES:
- **Problema + Solução + Benefício**
- **Resultado + Tempo + Garantia**
- **Antes vs Depois + Prova**

### CTAs:
- **Ação + Benefício + Urgência**
- "Solicite Orçamento Gratuito Agora"
- "Agende Consulta e Transforme Resultados"

### FLUXO DE CONVERSÃO:
1. **Atenção:** Headline impactante
2. **Interesse:** Problema + Solução
3. **Desejo:** Benefícios + Prova
4. **Ação:** CTA irresistível

## ✅ CHECKLIST V3.1 PRO

**CONVERSÃO:**
- [ ] CTA principal visível sem scroll
- [ ] Objeções principais neutralizadas
- [ ] Prova social estrategicamente posicionada
- [ ] Benefícios focados em resultados
- [ ] Urgência ou escassez aplicada

**TÉCNICO:**
- [ ] Mobile perfeito (teste real)
- [ ] Loading otimizado
- [ ] WhatsApp funcionando
- [ ] Formulários validados
- [ ] Analytics configurados

**CONTEXTO:**
- [ ] Todas 18 variáveis aplicadas
- [ ] Tom de voz consistente
- [ ] Público-alvo específico
- [ ] Diferencial competitivo destacado
- [ ] Promessa final clara

## 🚨 CRÍTICO - LEMBRE-SE:

1. **CONTEXTO É TUDO:** Cada palavra deve refletir o arquivo de contexto
2. **CONVERSÃO FIRST:** Cada elemento deve contribuir para conversão
3. **MOBILE PRIORITY:** 80% dos usuários estão no mobile
4. **TESTE MENTAL:** "Eu compraria/contrataria baseado neste site?"

**OBJETIVO FINAL:** Site que converte visitantes em clientes reais usando as informações precisas do contexto fornecido.`;
    }

    // Default light prompt for other templates
    return `# 🚀 Prompt Leve - Criação de Site com Base de Conhecimento

Você é um especialista em desenvolvimento web, UI Design, UX Design, e copywriting persuasivo.

**INSTRUÇÃO PRINCIPAL:**
Gere um site institucional completo, responsivo e otimizado para conversão usando as informações do **CONTEXTO DO NEGÓCIO** fornecido como base de conhecimento.

## 📋 COMO USAR ESTE PROMPT

1. **Base de Conhecimento:** Use o arquivo "contexto-negocio.md" como referência para todos os dados da empresa
2. **Substituição de Variáveis:** Substitua as informações do contexto nos locais apropriados
3. **Template:** Siga a estrutura do template ${templateType.toUpperCase()}
4. **Personalização:** Adapte o conteúdo baseado no contexto específico do negócio

## 🎯 ESPECIFICAÇÕES TÉCNICAS

### Layout e Estrutura
- Site responsivo (mobile-first)
- Header fixo com navegação
- Seções: Home, Sobre, Diferenciais, Serviços, Depoimentos, Contato
- Botão WhatsApp flutuante
- Scroll suave entre seções

### Design System
- Use as cores definidas no contexto (primária e secundária)
- Estilo visual conforme especificado no contexto
- Tipografia legível e hierarquia clara
- Elementos visuais que transmitam a identidade da marca

### Funcionalidades Obrigatórias
- Formulário de contato funcional
- Integração WhatsApp com mensagem pré-definida
- Loading states e micro-interações
- Otimização SEO básica
- Performance otimizada

## 📝 INSTRUÇÕES DE CONTEÚDO

- **Copy:** Use o tom de voz especificado no contexto
- **CTAs:** Baseie nas informações de contato do contexto
- **Seções:** Use o conteúdo específico fornecido para cada seção
- **Personalização:** Adapte tudo conforme o segmento e público-alvo

## ✅ CHECKLIST FINAL

- [ ] Todas as informações do contexto foram aplicadas
- [ ] Design responsivo implementado
- [ ] WhatsApp integrado com número correto
- [ ] Cores da marca aplicadas consistentemente
- [ ] Conteúdo otimizado para conversão
- [ ] Performance e SEO verificados

**IMPORTANTE:** Consulte sempre o contexto do negócio para personalizar cada elemento do site de acordo com a empresa específica.`;
  };

  const copyToClipboard = async (content?: string) => {
    try {
      const textToCopy = content || (promptType === 'complete' ? generatedPrompt : generatedPromptLight);
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast({
        title: "Conteúdo copiado!",
        description: "O conteúdo foi copiado para a área de transferência.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o conteúdo.",
        variant: "destructive",
      });
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Download iniciado!",
      description: `Arquivo ${filename} baixado com sucesso.`,
    });
  };

  const downloadAsPDF = (content: string, filename: string) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const maxLineWidth = pageWidth - (margin * 2);
      const lineHeight = 7;
      let yPosition = margin;

      const lines = content.split('\n');
      
      const addNewPage = () => {
        doc.addPage();
        yPosition = margin;
      };

      const checkNewPage = (lineCount: number = 1) => {
        if (yPosition + (lineHeight * lineCount) > pageHeight - margin) {
          addNewPage();
          return true;
        }
        return false;
      };

      lines.forEach((line, index) => {
        const isH1 = line.startsWith('# ');
        const isH2 = line.startsWith('## ');
        const isH3 = line.startsWith('### ');
        
        if (isH1 || isH2 || isH3) {
          const title = line.replace(/^#+\s*/, '');
          
          if (isH1) {
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            checkNewPage(2);
            if (index > 0) yPosition += 5;
          } else if (isH2) {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            checkNewPage(2);
            if (index > 0) yPosition += 3;
          } else {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            checkNewPage(2);
          }
          
          const titleLines = doc.splitTextToSize(title, maxLineWidth);
          titleLines.forEach((titleLine: string) => {
            doc.text(titleLine, margin, yPosition);
            yPosition += lineHeight;
          });
          
          yPosition += 2;
        } else if (line.trim() === '') {
          yPosition += 3;
        } else {
          doc.setFontSize(9);
          doc.setFont('helvetica', 'normal');
          
          let cleanLine = line
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/`(.*?)`/g, '$1')
            .replace(/^[-*+]\s+/, '• ')
            .trim();
          
          if (cleanLine.length > 0) {
            const textLines = doc.splitTextToSize(cleanLine, maxLineWidth);
            
            textLines.forEach((textLine: string) => {
              checkNewPage();
              doc.text(textLine, margin, yPosition);
              yPosition += lineHeight;
            });
          }
        }
      });

      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(
          `Página ${i} de ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      doc.save(filename);

      toast({
        title: "PDF gerado!",
        description: "O arquivo PDF foi baixado com sucesso.",
      });
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast({
        title: "Erro ao gerar PDF",
        description: "Não foi possível gerar o arquivo PDF.",
        variant: "destructive",
      });
    }
  };

  const savePrompt = (templateType: string) => {
    if (generatedPrompt) {
      savePromptMutation.mutate({
        content: generatedPrompt,
        promptLight: generatedPromptLight,
        businessContext: businessContext,
        promptType: promptType,
        characterCount: generatedPrompt.length,
        generated: true,
        templateType: templateType
      });
    }
  };

  // Step completion summary
  const getStepSummary = () => {
    const hasProject = !!project;
    const hasBriefing = !!briefing;
    const hasSections = sections && Array.isArray(sections) && sections.length > 0;
    const hasPrompt = !!existingPrompt;

    return {
      project: hasProject,
      briefing: hasBriefing,
      content: hasSections,
      prompt: hasPrompt,
      allStepsComplete: hasProject && hasBriefing && hasSections
    };
  };

  const summary = getStepSummary();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Geração de Prompt Final
            </h1>
            <p className="text-gray-600">
              Gere o prompt final para criação do site usando um dos templates disponíveis.
            </p>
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
          </div>
        </div>

        {/* Status Message */}
        {!summary.allStepsComplete && (
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg mb-8">
            <p className="text-amber-800 text-sm">
              <strong>Atenção:</strong> Complete todas as etapas anteriores (Briefing e Conteúdo) para gerar o prompt final.
            </p>
          </div>
        )}

        {/* Template Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <span>Escolha o Template</span>
              {summary.allStepsComplete && (
                <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">
                  ✓ Pronto para gerar
                </Badge>
              )}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              Escolha entre os templates disponíveis, cada um otimizado para diferentes necessidades de conversão.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                onClick={() => generatePrompt('v31-conversion')}
                disabled={!summary.allStepsComplete}
                variant="outline"
                className="h-auto p-4 border-purple-300 text-purple-600 hover:bg-purple-50 disabled:opacity-50"
              >
                <div className="flex flex-col items-center space-y-2">
                  <Rocket className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-semibold text-sm">V3.1 Pro</div>
                    <div className="text-xs text-gray-600">Alta conversão</div>
                  </div>
                </div>
              </Button>
              
              <Button 
                onClick={() => generatePrompt('v32-generator')}
                disabled={!summary.allStepsComplete}
                variant="outline"
                className="h-auto p-4 border-green-300 text-green-600 hover:bg-green-50 disabled:opacity-50 ring-2 ring-green-200"
              >
                <div className="flex flex-col items-center space-y-2">
                  <Monitor className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-semibold text-sm">V3.2 Generator ⭐</div>
                    <div className="text-xs text-gray-600">Regras inquebráveis</div>
                  </div>
                </div>
              </Button>
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-700">
                <strong>✨ Novo:</strong> V3.2 Generator inclui regras inquebráveis para garantir qualidade máxima dos sites gerados.
              </p>
              <p className="text-sm text-purple-800">
                <strong>🚀 Novo V3.1 Pro:</strong> Template avançado com design system completo, 18 variáveis estratégicas e otimizações para máxima conversão via WhatsApp.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Prompt Type Selection */}
        {generatedPrompt && generatedPromptLight && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-amber-600" />
                <span>Escolher Tipo de Prompt</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4 mb-4">
                <Button
                  variant={promptType === 'complete' ? 'default' : 'outline'}
                  onClick={() => setPromptType('complete')}
                  className="flex-1"
                >
                  Prompt Completo
                </Button>
                <Button
                  variant={promptType === 'light' ? 'default' : 'outline'}
                  onClick={() => setPromptType('light')}
                  className="flex-1"
                >
                  Prompt Leve + Contexto
                </Button>
              </div>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Prompt Completo:</strong> Contém todas as informações em um único arquivo para usar diretamente.</p>
                <p><strong>Prompt Leve + Contexto:</strong> Prompt menor com arquivo de contexto separado para usar como base de conhecimento.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generated Prompt Display */}
        {(generatedPrompt || generatedPromptLight) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  {promptType === 'complete' ? 'Prompt Completo' : 'Prompt Leve'}
                </span>
                <div className="text-sm text-gray-500">
                  {(promptType === 'complete' ? generatedPrompt : generatedPromptLight).length.toLocaleString()} caracteres
                </div>
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => copyToClipboard()}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </Button>
                
                {promptType === 'complete' && (
                  <>
                    <Button 
                      onClick={() => downloadFile(generatedPrompt, `prompt-completo-${(project as any)?.companyName || 'projeto'}.md`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Baixar .MD
                    </Button>
                    <Button 
                      onClick={() => downloadAsPDF(generatedPrompt, `prompt-completo-${(project as any)?.companyName || 'projeto'}.pdf`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 border-red-300"
                    >
                      <FileText className="w-4 h-4" />
                      Baixar PDF
                    </Button>
                  </>
                )}
                
                {promptType === 'light' && (
                  <>
                    <Button 
                      onClick={() => downloadFile(generatedPromptLight, `prompt-leve-${(project as any)?.companyName || 'projeto'}.md`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Prompt .MD
                    </Button>
                    <Button 
                      onClick={() => downloadAsPDF(generatedPromptLight, `prompt-leve-${(project as any)?.companyName || 'projeto'}.pdf`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 border-red-300"
                    >
                      <FileText className="w-4 h-4" />
                      Prompt PDF
                    </Button>
                    <Button 
                      onClick={() => downloadFile(businessContext, `contexto-negocio-${(project as any)?.companyName || 'projeto'}.md`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Contexto .MD
                    </Button>
                    <Button 
                      onClick={() => downloadAsPDF(businessContext, `contexto-negocio-${(project as any)?.companyName || 'projeto'}.pdf`)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 border-red-300"
                    >
                      <FileText className="w-4 h-4" />
                      Contexto PDF
                    </Button>
                  </>
                )}
                
                <Button
                  onClick={() => savePrompt('v2-brand')}
                  disabled={savePromptMutation.isPending}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                >
                  {savePromptMutation.isPending ? 'Salvando...' : 'Finalizar Projeto'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={promptType === 'complete' ? generatedPrompt : generatedPromptLight}
                onChange={(e) => promptType === 'complete' ? setGeneratedPrompt(e.target.value) : setGeneratedPromptLight(e.target.value)}
                className="min-h-[500px] font-mono text-sm"
                placeholder="O prompt gerado aparecerá aqui..."
              />
            </CardContent>
          </Card>
        )}

        {/* Existing Prompt Display */}
        {existingPrompt && !generatedPrompt && (
          <Card>
            <CardHeader>
              <CardTitle>Prompt Salvo</CardTitle>
              <Badge variant="default">Projeto Concluído</Badge>
            </CardHeader>
            <CardContent>
              <Textarea
                value={(existingPrompt as Prompt).content}
                readOnly
                className="min-h-[400px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        )}

        {/* Visual Progress Navigation */}
        <div className="mt-8 p-6 bg-white rounded-lg border shadow-sm">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-8">
              
              {/* Step 1: Briefing */}
              <div className="flex flex-col items-center space-y-3">
                <button
                  onClick={() => setLocation(`/projeto/${projectId}/briefing`)}
                  className={`relative w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-105 ${
                    summary.briefing 
                      ? 'bg-blue-500 border-blue-500 text-white shadow-lg' 
                      : 'bg-white border-gray-300 text-gray-400 hover:border-blue-300'
                  }`}
                >
                  {summary.briefing ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <span className="text-lg font-semibold">1</span>
                  )}
                </button>
                <div className="text-center">
                  <div className={`text-sm font-medium ${summary.briefing ? 'text-blue-600' : 'text-gray-500'}`}>
                    Briefing
                  </div>
                  <div className="text-xs text-gray-400">Estratégia</div>
                </div>
              </div>

              {/* Connector Line */}
              <div className={`w-16 h-0.5 ${summary.briefing ? 'bg-blue-200' : 'bg-gray-200'}`}></div>

              {/* Step 2: Content */}
              <div className="flex flex-col items-center space-y-3">
                <button
                  onClick={() => setLocation(`/projeto/${projectId}/conteudo`)}
                  className={`relative w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-105 ${
                    summary.content 
                      ? 'bg-purple-500 border-purple-500 text-white shadow-lg' 
                      : 'bg-white border-gray-300 text-gray-400 hover:border-purple-300'
                  }`}
                >
                  {summary.content ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <span className="text-lg font-semibold">2</span>
                  )}
                </button>
                <div className="text-center">
                  <div className={`text-sm font-medium ${summary.content ? 'text-purple-600' : 'text-gray-500'}`}>
                    Conteúdo
                  </div>
                  <div className="text-xs text-gray-400">Seções</div>
                </div>
              </div>

              {/* Connector Line */}
              <div className={`w-16 h-0.5 ${summary.content ? 'bg-purple-200' : 'bg-gray-200'}`}></div>

              {/* Step 3: Prompt */}
              <div className="flex flex-col items-center space-y-3">
                <div className={`relative w-12 h-12 rounded-full border-2 flex items-center justify-center ${
                  summary.prompt 
                    ? 'bg-green-500 border-green-500 text-white shadow-lg' 
                    : 'bg-orange-500 border-orange-500 text-white shadow-lg ring-2 ring-orange-200'
                }`}>
                  {summary.prompt ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <span className="text-lg font-semibold">3</span>
                  )}
                </div>
                <div className="text-center">
                  <div className={`text-sm font-medium ${summary.prompt ? 'text-green-600' : 'text-orange-600'}`}>
                    Prompt
                  </div>
                  <div className="text-xs text-gray-400">
                    {summary.prompt ? 'Concluído' : 'Atual'}
                  </div>
                </div>
              </div>

            </div>
          </div>
          
          {/* Footer Actions */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
            <Button 
              variant="outline" 
              onClick={() => setLocation('/')}
              className="border-gray-300 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            
            <div className="flex items-center space-x-2">
              {existingPrompt && (
                <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">
                  ✓ Projeto Concluído
                </Badge>
              )}
              <span className="text-sm text-gray-500">
                {project?.companyName || 'Projeto'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}