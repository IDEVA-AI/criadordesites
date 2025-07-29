import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Download, Copy, Check, RefreshCw } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useParams, useLocation } from 'wouter';
import type { Project, Briefing, ContentSection, Prompt } from '@shared/schema';

export default function PromptPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const projectId = parseInt(params.id as string);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [generatedPrompt, setGeneratedPrompt] = useState('');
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
    mutationFn: (promptData: { content: string; templateType: string }) =>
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
        WEBSITE_OBJETIVO: (briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Criar um site de alta conversão',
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
        CENTRAL_PHILOSOPHY: strategicVars?.core_philosophy || 'Filosofia central',
        
        WHATSAPP_NUMBER: (briefing as any)?.whatsappNumber || project?.whatsapp || '(11) 99999-9999',
        COMPANY_EMAIL: project?.email || 'contato@empresa.com',
        
        PRIMARY_COLORS: (briefing as any)?.primaryColor || '#3B82F6',
        COR_SECUNDARIA: (briefing as any)?.secondaryColor || '#10B981',
        SECONDARY_COLORS: (briefing as any)?.secondaryColor || '#10B981',

        ESTILO_VISUAL: generateVisualStyle(strategicVars, project, briefing),
        VISUAL_STYLE: generateVisualStyle(strategicVars, project, briefing),
        INSPIRACAO: 'Sites de alta conversão',
        
        // Content Sections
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

  // Function to generate V2.1 Coding Template using database template
  const generateV21CodingTemplate = async (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    try {
      // Fetch template from database
      const response = await fetch(`/api/templates/v2.1-coding`);
      if (!response.ok) {
        throw new Error('Template V2.1 não encontrado no banco de dados');
      }
      
      const templateData = await response.json();
      let templateStructure = templateData.structure;

      const contentBySection = sections.reduce((acc: any, section: any) => {
        acc[section.sectionKey] = section.content;
        return acc;
      }, {});

      // Replace all template variables (same as V2.0 but using optimized template)
      const templateVariables = {
        WEBSITE_OBJETIVO: (briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Criar um site de alta conversão',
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
        CENTRAL_PHILOSOPHY: strategicVars?.core_philosophy || 'Filosofia central',
        
        WHATSAPP_NUMBER: (briefing as any)?.whatsappNumber || project?.whatsapp || '(11) 99999-9999',
        COMPANY_EMAIL: project?.email || 'contato@empresa.com',
        
        PRIMARY_COLORS: (briefing as any)?.primaryColor || '#3B82F6',
        COR_SECUNDARIA: (briefing as any)?.secondaryColor || '#10B981',
        SECONDARY_COLORS: (briefing as any)?.secondaryColor || '#10B981',

        ESTILO_VISUAL: generateVisualStyle(strategicVars, project, briefing),
        VISUAL_STYLE: generateVisualStyle(strategicVars, project, briefing),
        
        // Content Sections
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
      console.error('Error generating V2.1 Coding template:', error);
      return `# Template V2.1 Coding - Erro na Geração

Ocorreu um erro ao buscar o template V2.1 do banco de dados.

**Dados do Projeto:**
- Empresa: ${project?.companyName || 'N/A'}
- Segmento: ${project?.segment || 'N/A'}
- Localização: ${project?.location || 'N/A'}
- WhatsApp: ${project?.whatsapp || 'N/A'}
- Cores: ${(briefing as any)?.primaryColor || '#3B82F6'} / ${(briefing as any)?.secondaryColor || '#10B981'}

*Template V2.1 Otimizado não disponível. Tente o V2.0 Coding.*`;
    }
  };



  const generatePrompt = async (templateType: 'completo' | 'enxuto' | 'v2' | 'v2-coding' | 'v2.1-coding' = 'completo') => {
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

    const generatedPrompt = templateType === 'v2.1-coding' ?
    await generateV21CodingTemplate(project, briefing, sections as ContentSection[], strategicVars) :
    templateType === 'v2-coding' ?
    await generateV2CodingTemplate(project, briefing, sections as ContentSection[], strategicVars) :
    templateType === 'v2' ? 
    `# 🚀 MetaPrompt Universal V2.0 - Sites de Alta Conversão

Você é um especialista em desenvolvimento web focado em criar sites institucionais completos e responsivos que maximizam conversão via WhatsApp. Gere um site profissional baseado nas informações fornecidas.

## 📊 DADOS DA EMPRESA

**Empresa:** ${(project as Project).name || (project as Project).companyName}
**Segmento:** ${(project as Project).segment}
**Localização:** ${(project as Project).location}
**Tipo de Site:** ${getSiteTypeLabel((project as any).siteType)}
**WhatsApp:** ${(briefing as any)?.whatsapp || 'Não informado'}

## 🎯 OBJETIVO DO SITE

${(briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Apresentar a marca como referência no mercado, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos.'}

## 📝 CONTEÚDO DAS SEÇÕES

${(sections as ContentSection[])?.map((section: ContentSection) => `
### ${section.sectionKey.toUpperCase()}
${section.content}
`).join('') || 'Conteúdo será gerado baseado no contexto fornecido.'}

## 🎨 ESPECIFICAÇÕES VISUAIS

**Cores Primárias:** ${(briefing as any)?.primaryColors || 'A definir'}
**Cores Secundárias:** ${(briefing as any)?.secondaryColors || 'A definir'}
**Estilo Visual:** Moderno, profissional e focado em conversão

## 📋 INSTRUÇÕES FINAIS

1. Crie um site responsivo completo (HTML, CSS, JavaScript)
2. Implemente design moderno e profissional
3. Otimize para conversão via WhatsApp
4. Garanta que todas as seções estejam integradas
5. Use as cores e informações fornecidas
6. Mantenha foco na experiência do usuário

**GERAR O SITE COMPLETO AGORA.**

---

*Template V2.0 criado para máxima conversão e usabilidade.*` :
    templateType === 'enxuto' ?
    `# MetaPrompt Enxuto - ${(project as Project).name || (project as Project).companyName}

**Site:** ${getSiteTypeLabel((project as any).siteType)} para ${(project as Project).name}
**Segmento:** ${(project as Project).segment} em ${(project as Project).location}
**WhatsApp:** ${(briefing as any)?.whatsapp}

## Objetivo
${(briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Apresentar a marca e facilitar contato via WhatsApp'}

## Conteúdo
${(sections as ContentSection[])?.map((section: ContentSection) => `**${section.sectionKey}:** ${section.content}`).join('\n') || 'Conteúdo personalizado'}

## Especificações
- **Cores:** ${(briefing as any)?.primaryColors} / ${(briefing as any)?.secondaryColors}
- **Responsivo:** Mobile-first
- **Conversão:** Foco em WhatsApp
- **Estilo:** Moderno e profissional

**Criar site completo HTML+CSS+JS focado em conversão.**` :
    `# MetaPrompt Universal - Criação de Sites Profissionais

## 📋 INFORMAÇÕES DA EMPRESA

**Nome da Empresa:** ${(project as Project).name || (project as Project).companyName}
**Segmento de Atuação:** ${(project as Project).segment}
**Localização:** ${(project as Project).location}
**Tipo de Site:** ${getSiteTypeLabel((project as any).siteType)}

## 🎯 OBJETIVO ESTRATÉGICO DO SITE

${(briefing as any)?.siteObjective || (project as any)?.siteObjectives || 'Apresentar a marca como referência no mercado, destacando credibilidade e expertise através de um site profissional que facilite o contato direto via WhatsApp para consultas e orçamentos.'}

## 📞 INFORMAÇÕES DE CONTATO

**WhatsApp:** ${(briefing as any)?.whatsapp || 'A definir'}
**E-mail:** ${(briefing as any)?.email || 'A definir'}

## 🎨 IDENTIDADE VISUAL

**Cores Primárias:** ${(briefing as any)?.primaryColors || 'A definir conforme identidade da marca'}
**Cores Secundárias:** ${(briefing as any)?.secondaryColors || 'A definir conforme identidade da marca'}
**Estilo Visual:** Moderno, profissional e alinhado com o segmento de ${(project as Project).segment}

## 📝 CONTEÚDO PERSONALIZADO DAS SEÇÕES

${(sections as ContentSection[])?.map((section: ContentSection) => `
### ${section.sectionKey.toUpperCase()}

${section.content}

---
`).join('') || 'O conteúdo será desenvolvido baseado no contexto e segmento da empresa.'}

## 🚀 ESPECIFICAÇÕES TÉCNICAS

### Responsividade
- Layout adaptável para desktop, tablet e mobile
- Foco em experiência mobile-first
- Navegação intuitiva em todos os dispositivos

### Funcionalidades Obrigatórias
- Header fixo com menu de navegação
- Seções bem definidas e organizadas
- Botões de WhatsApp integrados e destacados
- Formulários de contato funcionais
- Design moderno e profissional

### Otimização para Conversão
- CTAs (Call-to-Actions) estrategicamente posicionados
- Foco no direcionamento para WhatsApp
- Elementos de confiança e credibilidade
- Velocidade de carregamento otimizada

## 📋 INSTRUÇÕES PARA DESENVOLVIMENTO

1. **Estrutura HTML5:** Semântica completa e acessível
2. **CSS Responsivo:** Framework moderno (flexbox/grid)
3. **JavaScript:** Interatividade e funcionalidades
4. **Design System:** Consistência visual em todo o site
5. **Integração WhatsApp:** Links diretos e bem posicionados
6. **SEO Básico:** Meta tags e estrutura otimizada

## 🎯 RESULTADO ESPERADO

Um site institucional completo, moderno e responsivo que:
- Apresente a empresa de forma profissional
- Destaque os diferenciais competitivos
- Facilite o contato via WhatsApp
- Converta visitantes em leads qualificados
- Funcione perfeitamente em todos os dispositivos

**DESENVOLVER O SITE COMPLETO COM TODAS AS ESPECIFICAÇÕES ACIMA.**

---

*Template criado para maximizar conversão através de design profissional e experiência otimizada.*`;

    setGeneratedPrompt(generatedPrompt);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      toast({
        title: "Prompt copiado!",
        description: "O prompt foi copiado para a área de transferência.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o prompt.",
        variant: "destructive",
      });
    }
  };

  const savePrompt = (templateType: string) => {
    if (generatedPrompt) {
      savePromptMutation.mutate({
        content: generatedPrompt,
        characterCount: generatedPrompt.length,
        templateType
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Geração de Prompt Final
          </h1>
          <p className="text-gray-600">
            Gere o prompt final para criação do site usando um dos templates disponíveis.
          </p>
        </div>

        {/* Progress Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>Resumo do Progresso</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Badge variant={summary.project ? "default" : "secondary"}>
                  {summary.project ? "✓" : "○"}
                </Badge>
                <span className="text-sm">Projeto</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={summary.briefing ? "default" : "secondary"}>
                  {summary.briefing ? "✓" : "○"}
                </Badge>
                <span className="text-sm">Briefing</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={summary.content ? "default" : "secondary"}>
                  {summary.content ? "✓" : "○"}
                </Badge>
                <span className="text-sm">Conteúdo</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={summary.prompt ? "default" : "secondary"}>
                  {summary.prompt ? "✓" : "○"}
                </Badge>
                <span className="text-sm">Prompt</span>
              </div>
            </div>
            {!summary.allStepsComplete && (
              <p className="text-amber-600 text-sm mt-4">
                Complete todas as etapas anteriores para gerar o prompt final.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Template Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Escolha o Template</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="gap-4 space-y-4">
              {/* Primeira linha - Templates básicos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button 
                  onClick={() => generatePrompt('completo')}
                  disabled={!summary.allStepsComplete}
                  variant="outline"
                  className="border-blue-300 text-blue-600 hover:bg-blue-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Template Completo
                </Button>
                <Button 
                  onClick={() => generatePrompt('enxuto')}
                  disabled={!summary.allStepsComplete}
                  variant="outline"
                  className="border-orange-300 text-orange-600 hover:bg-orange-50"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Template Enxuto
                </Button>
                <Button 
                  onClick={() => generatePrompt('v2')}
                  disabled={!summary.allStepsComplete}
                  variant="outline"
                  className="border-green-300 text-green-600 hover:bg-green-50"
                >
                  🚀
                  <span className="ml-2">Template V2.0</span>
                </Button>
              </div>
              
              {/* Segunda linha - Templates Coding */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={() => generatePrompt('v2-coding')}
                  disabled={!summary.allStepsComplete}
                  variant="outline"
                  className="border-purple-300 text-purple-600 hover:bg-purple-50"
                >
                  💻
                  <span className="ml-2">V2.0 Coding</span>
                </Button>
                
                <Button 
                  onClick={() => generatePrompt('v2.1-coding')}
                  disabled={!summary.allStepsComplete}
                  variant="outline"
                  className="border-indigo-300 text-indigo-600 hover:bg-indigo-50"
                >
                  ⚡
                  <span className="ml-2">V2.1 Otimizado</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Generated Prompt Display */}
        {generatedPrompt && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Prompt Gerado</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </Button>
                <Button
                  onClick={() => savePrompt('v2-coding')}
                  disabled={savePromptMutation.isPending}
                  size="sm"
                >
                  {savePromptMutation.isPending ? 'Salvando...' : 'Salvar Prompt'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={generatedPrompt}
                onChange={(e) => setGeneratedPrompt(e.target.value)}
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
      </div>
    </div>
  );
}