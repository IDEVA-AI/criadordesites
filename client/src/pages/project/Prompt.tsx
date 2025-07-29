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
import type { Project, Briefing, ContentSection, Prompt } from "@/types/project";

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
  });

  const { data: briefing } = useQuery({
    queryKey: ["/api/projects", projectId, "briefing"],
  });

  const { data: sections } = useQuery({
    queryKey: ["/api/projects", projectId, "content"],
  });

  const { data: prompt, isLoading: promptLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "prompt"],
  });



  // Initialize prompt content
  useEffect(() => {
    if (prompt && (prompt as any).content) {
      setPromptContent((prompt as any).content);
      setCharacterCount((prompt as any).content.length);
    }
  }, [prompt]);

  // Save prompt mutation
  const savePrompt = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest(`/api/projects/${projectId}/prompt`, {
        method: "POST",
        body: JSON.stringify({
          content,
          characterCount: content.length,
          generated: true
        })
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
          title: "Não autorizado",
          description: "Sessão expirada. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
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

  // Function to generate design instructions for each section
  const generateSectionDesignInstructions = (sectionKey: string, content: string, project: any, briefing: any) => {
    const sectionDesigns: Record<string, any> = {
      'home': {
        layout: 'Hero section com header fixo',
        ui: 'Banner principal fullscreen, título impactante, subtítulo explicativo, CTA primário destacado',
        ux: 'Primeira impressão decisiva, navegação clara, call-to-action evidente',
        copy: 'Título: máximo 8 palavras, subtítulo: benefício principal, CTA: ação específica'
      },
      'sobre': {
        layout: 'Seção informativa com grid 50/50',
        ui: 'Imagem/vídeo institucional à esquerda, texto estruturado à direita, ícones de credibilidade',
        ux: 'Construção de confiança, storytelling visual, elementos de prova social',
        copy: 'História da empresa, missão clara, números/conquistas, tom pessoal e confiável'
      },
      'sobre-mim': {
        layout: 'Seção pessoal com foto profissional',
        ui: 'Foto profissional destacada, texto biográfico, certificações/formações, experiência',
        ux: 'Humanização da marca, construção de autoridade, conexão emocional',
        copy: 'Apresentação pessoal, credenciais, experiência relevante, abordagem humanizada'
      },
      'diferenciais': {
        layout: 'Grid de cards ou lista destacada',
        ui: 'Cards com ícones, títulos chamativos, descrições concisas, hierarquia visual clara',
        ux: 'Escaneabilidade, compreensão rápida, destaque dos pontos fortes',
        copy: 'Títulos objetivos, benefícios mensuráveis, linguagem de impacto, máximo 3-4 diferenciais'
      },
      'servicos': {
        layout: 'Grid responsivo de serviços',
        ui: 'Cards organizados, ícones representativos, preços/pacotes se aplicável, CTAs secundários',
        ux: 'Organização clara, facilidade de comparação, caminho para conversão',
        copy: 'Títulos dos serviços, descrições objetivas, benefícios específicos, indicação de resultados'
      },
      'portfolio': {
        layout: 'Galeria visual com filtros',
        ui: 'Grid de projetos, filtros por categoria, modal com detalhes, before/after se aplicável',
        ux: 'Demonstração de competência, navegação intuitiva, foco nos resultados',
        copy: 'Títulos dos projetos, resultados alcançados, tecnologias/métodos utilizados'
      },
      'depoimentos': {
        layout: 'Carousel ou grid de testimonials',
        ui: 'Cards com fotos dos clientes, estrelas/rating, aspas destacadas, dados do cliente',
        ux: 'Credibilidade social, rotação automática, elementos de confiança',
        copy: 'Depoimentos específicos, resultados mencionados, nomes e empresas reais, linguagem autêntica'
      },
      'contato': {
        layout: 'Formulário + informações de contato',
        ui: 'Formulário simplificado, informações de contato visíveis, mapa se aplicável, WhatsApp destacado',
        ux: 'Redução de fricção, múltiplas formas de contato, resposta rápida esperada',
        copy: 'CTA claro, campos essenciais apenas, expectativa de retorno, urgência controlada'
      },
      'problema': {
        layout: 'Seção de identificação de dor',
        ui: 'Título impactante, lista de dores/problemas, elementos visuais que reforçam urgência',
        ux: 'Identificação imediata, conexão emocional, preparação para solução',
        copy: 'Linguagem de dor, problemas específicos do público, questionamentos direcionados'
      },
      'solucao': {
        layout: 'Apresentação da proposta de valor',
        ui: 'Título da solução, explicação clara, benefícios listados, diferencial competitivo',
        ux: 'Alívio após problema, clareza da proposta, transição suave',
        copy: 'Solução específica, como funciona, benefícios diretos, promessa de resultado'
      },
      'beneficios': {
        layout: 'Lista estruturada de vantagens',
        ui: 'Ícones + títulos + descrições, hierarquia de importância, elementos visuais de destaque',
        ux: 'Facilidade de compreensão, ordem de prioridade, motivação crescente',
        copy: 'Benefícios tangíveis, transformação prometida, linguagem de resultado'
      },
      'conteudo': {
        layout: 'Módulos do curso estruturados',
        ui: 'Accordion ou cards expansíveis, progresso visual, tempo estimado, nível de dificuldade',
        ux: 'Transparência do conteúdo, expectativa clara, percepção de valor',
        copy: 'Títulos dos módulos, objetivos de aprendizado, duração, material incluído'
      },
      'instrutor': {
        layout: 'Seção de autoridade e credibilidade',
        ui: 'Foto profissional grande, biografia destacada, certificações, cases de sucesso',
        ux: 'Construção de autoridade, confiança no instrutor, validação social',
        copy: 'Apresentação profissional, experiência relevante, resultados dos alunos, reconhecimentos'
      },
      'oferta': {
        layout: 'Seção de conversão principal',
        ui: 'Preço destacado, comparação de planos, urgência/escassez, garantias, CTA principal muito visível',
        ux: 'Decisão facilitada, redução de riscos, urgência sem pressão excessiva',
        copy: 'Preço com desconto, valor original riscado, garantia clara, prazo limitado, CTA de ação'
      }
    };

    const sectionConfig = sectionDesigns[sectionKey] || {
      layout: 'Seção padrão responsiva',
      ui: 'Layout limpo, tipografia hierárquica, elementos visuais de apoio',
      ux: 'Navegação intuitiva, informação clara, objetivo bem definido',
      copy: 'Conteúdo relevante, linguagem adequada ao público, call-to-action quando necessário'
    };

    return `## ${sectionKey.toUpperCase()}

📐 **LAYOUT & ESTRUTURA:**
${sectionConfig.layout}

🎨 **UI DESIGN:**
${sectionConfig.ui}

👤 **UX DESIGN:**
${sectionConfig.ux}

✍️ **COPY & CONTEÚDO:**
${sectionConfig.copy}

📝 **CONTEÚDO ESPECÍFICO:**
${content}

---`;
  };



  // Function to generate V2.0 Coding Template with exact structure
  const generateV2CodingTemplate = (project: any, briefing: any, sections: ContentSection[], strategicVars: any) => {
    const contentBySection = sections.reduce((acc: any, section: any) => {
      acc[section.sectionKey] = section.content;
      return acc;
    }, {});

    return `# 🚀 MetaPrompt Universal V2.0 - Sites de Alta Conversão

Você é um especialista em desenvolvimento web, UI Design, UX Design, e copywriting persuasivo. Gere um site institucional completo, responsivo e otimizado para conversão baseado nas variáveis fornecidas.

WEBSITE_OBJETIVO: ${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'Apresentar a marca como referência no mercado, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos.'}

---

## 📋 BRIEFING ESTRATÉGICO PREENCHIDO

### **IDENTIDADE DA MARCA**
\`\`\`yaml
EMPRESA: "${(project as Project).name || (project as Project).companyName}"
SETOR: "${strategicVars.business_sector || (project as Project).segment || 'Não especificado'}"
LOCALIZACAO: "${(project as Project).location || 'Não informado'}"
ANOS_EXPERIENCIA: "${strategicVars.social_proof || 'Experiência comprovada no mercado'}"
WEBSITE_OBJETIVO: "${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'Apresentar a marca como referência no mercado, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.'}"
\`\`\`

### **PÚBLICO & MERCADO**
\`\`\`yaml
PUBLICO_ALVO: "${strategicVars.target_audience || 'Clientes em potencial que buscam qualidade e resultados'}"
PROBLEMA_PRINCIPAL: "${strategicVars.target_challenges || 'Dificuldade em encontrar serviços de qualidade e confiança no mercado'}"
DESEJO_PRINCIPAL: "${strategicVars.target_aspirations || 'Encontrar soluções eficazes e profissionais para suas necessidades'}"
OBJECOES_COMUNS: "${strategicVars.target_challenges || 'Desconfiança em novos fornecedores, preocupação com qualidade e resultados'}"
URGENCIA: "${strategicVars.market_context || 'Crescimento do mercado aumenta demanda por serviços especializados'}"
\`\`\`

### **PROPOSTA DE VALOR**
\`\`\`yaml
DIFERENCIAL_UNICO: "${strategicVars.competitive_differential || 'Atendimento personalizado e foco em resultados'}"
BENEFICIO_PRINCIPAL: "${strategicVars.what_i_offer || (project as any).businessDescription || 'Soluções completas e personalizadas para atender às necessidades específicas dos clientes'}"
METODO_PROPRIO: "${strategicVars.delivery_model || 'Metodologia própria com acompanhamento personalizado'}"
PROVA_SOCIAL: "${strategicVars.social_proof || 'Anos de experiência, casos de sucesso e clientes satisfeitos'}"
GARANTIA: "${strategicVars.final_promise || 'Transformar necessidades em resultados através de soluções de excelência'}"
\`\`\`

### **COMUNICAÇÃO**
\`\`\`yaml
TOM_VOZ: "${strategicVars.brand_voice || 'Profissional e confiável, com linguagem acessível'}"
PERSONALIDADE: "${strategicVars.core_philosophy || 'Cada cliente merece atenção personalizada e soluções que realmente funcionam'}"
LINGUAGEM: "${strategicVars.brand_voice || 'Profissional e confiável, com linguagem acessível'}"
EMOCAO_DESEJADA: "Confiança e segurança"
\`\`\`

### **SERVIÇOS/PRODUTOS**
\`\`\`yaml
SERVICO_1: "${strategicVars.what_i_offer || 'Serviço principal da empresa'}"
SERVICO_2: "${strategicVars.delivery_model || 'Metodologia diferenciada de atendimento'}"
SERVICO_3: "Consultoria especializada"
PRODUTO_ESTRELA: "${strategicVars.what_i_offer || 'Principal solução oferecida pela empresa'}"
TICKET_MEDIO: "Sob consulta"
\`\`\`

### **CONTATO & CONVERSÃO**
\`\`\`yaml
WHATSAPP: "${(project as Project).whatsapp || 'Não informado'}"
EMAIL: "${(project as Project).email || 'Não informado'}"
ENDERECO: "${(project as Project).location || 'Não informado'}"
REDES_SOCIAIS: "Instagram, LinkedIn"
CTA_PRINCIPAL: "Falar no WhatsApp Agora"
HORARIO_FUNCIONAMENTO: "Segunda a Sexta, 8h às 18h"
\`\`\`

### **DESIGN & BRAND**
\`\`\`yaml
COR_PRIMARIA: "${(briefing as any)?.primaryColor || '#F59E0B'}"
COR_SECUNDARIA: "${(briefing as any)?.secondaryColor || '#8B5CF6'}"
COR_ACCENT: "#28a745"
ESTILO_VISUAL: "${(briefing as any)?.visualStyle || 'Moderno e profissional'}"
INSPIRACAO: "Sites de alta conversão"
\`\`\`

---

## 📝 CONTEÚDO ESPECÍFICO DAS SEÇÕES

## HOME

📐 **LAYOUT & ESTRUTURA:**
Hero section com header fixo

🎨 **UI DESIGN:**
Banner principal fullscreen, título impactante, subtítulo explicativo, CTA primário destacado

👤 **UX DESIGN:**
Primeira impressão decisiva, navegação clara, call-to-action evidente

✍️ **COPY & CONTEÚDO:**
Título: máximo 8 palavras, subtítulo: benefício principal, CTA: ação específica

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.home || contentBySection.hero || 'Conteúdo da seção inicial será gerado baseado no contexto do negócio'}

**🎯 COPY STRATEGY HERO:**
- **HEADLINE:** Máximo 8 palavras focando no maior benefício
- **SUBHEADLINE:** Explicar como resolve o problema específico
- **PROVA SOCIAL:** Número concreto de credibilidade
- **CTA:** Ação + benefício + urgência sutil
- **IMAGEM:** Relacionada ao segmento ${strategicVars.business_sector || (project as Project).segment}
- **CORES:** Overlay que harmoniza com ${(briefing as any)?.primaryColor || '#F59E0B'}

---

## SOBRE

📐 **LAYOUT & ESTRUTURA:**
Seção informativa com grid 50/50

🎨 **UI DESIGN:**
Imagem/vídeo institucional à esquerda, texto estruturado à direita, ícones de credibilidade

👤 **UX DESIGN:**
Construção de confiança, storytelling visual, elementos de prova social

✍️ **COPY & CONTEÚDO:**
História da empresa, missão clara, números/conquistas, tom pessoal e confiável

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.sobre || contentBySection['sobre-nos'] || 'História e credenciais da empresa baseada no contexto fornecido'}

---

## DIFERENCIAIS

📐 **LAYOUT & ESTRUTURA:**
Grid de cards ou lista destacada

🎨 **UI DESIGN:**
Cards com ícones, títulos chamativos, descrições concisas, hierarquia visual clara

👤 **UX DESIGN:**
Escaneabilidade, compreensão rápida, destaque dos pontos fortes

✍️ **COPY & CONTEÚDO:**
Títulos objetivos, benefícios mensuráveis, linguagem de impacto, máximo 3-4 diferenciais

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.diferenciais || contentBySection.beneficios || 'Principais vantagens competitivas baseadas no contexto'}

---

## SERVICOS

📐 **LAYOUT & ESTRUTURA:**
Grid responsivo de serviços

🎨 **UI DESIGN:**
Cards organizados, ícones representativos, preços/pacotes se aplicável, CTAs secundários

👤 **UX DESIGN:**
Organização clara, facilidade de comparação, caminho para conversão

✍️ **COPY & CONTEÚDO:**
Títulos dos serviços, descrições objetivas, benefícios específicos, indicação de resultados

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.servicos || contentBySection.solucao || 'Descrição dos serviços oferecidos baseada no contexto'}

---

## DEPOIMENTOS

📐 **LAYOUT & ESTRUTURA:**
Carousel ou grid de testimonials

🎨 **UI DESIGN:**
Cards com fotos dos clientes, estrelas/rating, aspas destacadas, dados do cliente

👤 **UX DESIGN:**
Credibilidade social, rotação automática, elementos de confiança

✍️ **COPY & CONTEÚDO:**
Depoimentos específicos, resultados mencionados, nomes e empresas reais, linguagem autêntica

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.depoimentos || 'Depoimentos serão gerados baseados no segmento e contexto fornecido'}

---

## CONTATO

📐 **LAYOUT & ESTRUTURA:**
Formulário + informações de contato

🎨 **UI DESIGN:**
Formulário simplificado, informações de contato visíveis, mapa se aplicável, WhatsApp destacado

👤 **UX DESIGN:**
Redução de fricção, múltiplas formas de contato, resposta rápida esperada

✍️ **COPY & CONTEÚDO:**
CTA claro, campos essenciais apenas, expectativa de retorno, urgência controlada

📝 **CONTEÚDO ESPECÍFICO:**
${contentBySection.contato || 'Seção de contato será gerada com foco em conversão via WhatsApp'}

---

## 🎨 ESPECIFICAÇÕES TÉCNICAS

### **DESIGN SYSTEM**
\`\`\`css
:root {
    --primary: ${(briefing as any)?.primaryColor || '#F59E0B'};
    --secondary: ${(briefing as any)?.secondaryColor || '#8B5CF6'};
    --accent: #28a745;
    --success: #28a745;
    --warning: #ffc107;
    --danger: #dc3545;
    --text: #212529;
    --text-light: #6c757d;
    --bg: #ffffff;
    --bg-light: #f8f9fa;
    --gradient: linear-gradient(135deg, var(--primary), var(--secondary));
    --shadow: 0 4px 20px rgba(0,0,0,0.1);
    --shadow-hover: 0 8px 30px rgba(0,0,0,0.15);
    --radius: 8px;
    --transition: all 0.3s ease;
}
\`\`\`

### **LAYOUT RESPONSIVO**
\`\`\`yaml
BREAKPOINTS:
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px  
  - Desktop: 1024px+

GRID_SYSTEM:
  - Hero: Fullscreen com CTA centralizado
  - Sobre: 50/50 imagem + texto (stack mobile)
  - Diferenciais: Grid 2x2 desktop, 1x4 mobile
  - Serviços: Cards uniformes 3 colunas
  - Depoimentos: Carousel horizontal
  - Contato: 60/40 CTA + informações
\`\`\`

### **FUNCIONALIDADES OBRIGATÓRIAS**
\`\`\`yaml
NAVEGACAO:
  - Header fixo com logo + menu
  - Menu hambúrguer mobile
  - Scroll suave entre seções
  - Botão voltar ao topo

WHATSAPP_INTEGRATION:
  - Botão flutuante
  - CTAs com mensagens personalizadas por seção
  - Abertura em nova aba
  - Tracking de cliques

PERFORMANCE:
  - Carregamento < 3 segundos
  - Imagens otimizadas (WebP)
  - CSS/JS minificado
  - Lazy loading
\`\`\`

---

## 🚀 INSTRUÇÕES DE EXECUÇÃO

### **ORDEM DE DESENVOLVIMENTO:**
1. **Estrutura HTML semântica** com as 6 seções
2. **Design System CSS** baseado nas cores fornecidas  
3. **Layout responsivo** mobile-first
4. **JavaScript interativo** (menu, scroll, WhatsApp)
5. **Otimizações** (performance, SEO, acessibilidade)

### **COPY GUIDELINES:**
- **Headlines:** Máximo 10 palavras, foco no benefício
- **Subheadlines:** Explicar como resolve o problema
- **CTAs:** Ação + benefício + urgência
- **Prova social:** Números específicos sempre que possível
- **Tom:** Consistente com ${strategicVars.brand_voice || 'profissional e confiável'}

### **UX/UI PRINCIPLES:**
- **Hierarquia visual** clara com contraste adequado
- **Calls-to-Action** destacados em ${(briefing as any)?.primaryColor || '#F59E0B'}
- **Whitespace** generoso para respiração
- **Micro-interações** sutis (hover, transitions)
- **Acessibilidade** WCAG 2.1 (contraste 4.5:1)

### **CONVERSÃO FOCUS:**
- **Above the fold** deve converter sozinho
- **WhatsApp** sempre visível (botão flutuante)
- **Objeções** eliminadas progressivamente
- **Urgência** criada sem ser agressiva
- **Social proof** distribuída estrategicamente

---

## ✅ CHECKLIST FINAL

**Antes de entregar, verificar:**
- [ ] Todas as variáveis foram substituídas
- [ ] Tom de voz consistente em todo o site
- [ ] WhatsApp funcional com mensagens personalizadas
- [ ] Responsivo perfeito (teste em 320px, 768px, 1200px)
- [ ] Velocidade < 3s (otimizar imagens se necessário)
- [ ] CTAs destacados e persuasivos
- [ ] Copy focado em benefícios, não features
- [ ] Prova social bem distribuída
- [ ] SEO básico implementado

**GERAR O SITE COMPLETO RESPEITANDO TODAS AS DIRETRIZES DA MARCA**

---

*Template criado para maximizar conversão através de copy persuasivo, design responsivo e UX otimizada.*`;
  };

  const generatePrompt = (templateType: 'completo' | 'enxuto' | 'v2' | 'v2-coding' = 'completo') => {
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

    const contentBySection = (sections as ContentSection[]).reduce((acc: Record<string, string>, section: ContentSection) => {
      acc[section.sectionKey] = section.content || '';
      return acc;
    }, {});

    // Extrair variáveis estratégicas
    const strategicVars = (briefing as any)?.strategicVariables || {};

    const generatedPrompt = templateType === 'v2-coding' ?
    generateV2CodingTemplate(project, briefing, sections as ContentSection[], strategicVars) :
    templateType === 'v2' ? 
    `# 🚀 MetaPrompt Universal V2.0 - Sites de Alta Conversão

Você é um especialista em desenvolvimento web e copywriting persuasivo. Gere um site institucional completo, responsivo e otimizado para conversão baseado nas variáveis fornecidas.

**Objetivo:** Site profissional de 6 seções com foco total em conversão via WhatsApp.

---

## 📋 BRIEFING ESTRATÉGICO PREENCHIDO

### **IDENTIDADE DA MARCA**
\`\`\`yaml
EMPRESA: "${(project as Project).name || (project as Project).companyName}"
SETOR: "${strategicVars.business_sector || (project as Project).segment || 'Não especificado'}"
LOCALIZACAO: "${(project as Project).location || 'Não informado'}"
ANOS_EXPERIENCIA: "${strategicVars.social_proof || 'Experiência no mercado'}"
WEBSITE_OBJETIVO: "${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'Gerar leads e conversões'}"
\`\`\`

### **PÚBLICO & MERCADO**
\`\`\`yaml
PUBLICO_ALVO: "${strategicVars.target_audience || (briefing as any)?.targetAudience || 'Público empresarial'}"
PROBLEMA_PRINCIPAL: "${strategicVars.audience_challenges || 'Desafios do mercado atual'}"
DESEJO_PRINCIPAL: "${strategicVars.audience_aspirations || 'Crescimento e sucesso'}"
OBJECOES_COMUNS: "${strategicVars.audience_challenges || 'Preço, confiança, tempo'}"
URGENCIA: "${strategicVars.market_context || 'Mercado competitivo exige ação rápida'}"
\`\`\`

### **PROPOSTA DE VALOR**
\`\`\`yaml
DIFERENCIAL_UNICO: "${strategicVars.competitive_differential || (briefing as any)?.differentials || 'Abordagem única no mercado'}"
BENEFICIO_PRINCIPAL: "${strategicVars.what_i_offer || 'Transformação completa do negócio'}"
METODO_PROPRIO: "${strategicVars.delivery_model || 'Metodologia exclusiva comprovada'}"
PROVA_SOCIAL: "${strategicVars.social_proof || 'Histórico de sucesso com clientes'}"
GARANTIA: "${strategicVars.final_promise || 'Resultados garantidos ou seu dinheiro de volta'}"
\`\`\`

### **COMUNICAÇÃO**
\`\`\`yaml
TOM_VOZ: "${strategicVars.brand_voice || 'Profissional e confiável'}"
PERSONALIDADE: "${strategicVars.core_philosophy || 'Inovador e comprometido'}"
LINGUAGEM: "${strategicVars.brand_voice || 'Acessível e especializada'}"
EMOCAO_DESEJADA: "Confiança e segurança"
\`\`\`

### **SERVIÇOS/PRODUTOS**
\`\`\`yaml
SERVICO_1: "${strategicVars.what_i_offer || 'Serviço principal'}"
SERVICO_2: "${strategicVars.delivery_model || 'Serviço complementar'}"
SERVICO_3: "Consultoria especializada"
PRODUTO_ESTRELA: "${strategicVars.what_i_offer || 'Solução mais procurada'}"
TICKET_MEDIO: "Sob consulta"
\`\`\`

### **CONTATO & CONVERSÃO**
\`\`\`yaml
WHATSAPP: "${(project as Project).whatsapp || 'Não informado'}"
EMAIL: "${(project as Project).email || 'Não informado'}"
ENDERECO: "${(project as Project).location || 'Online'}"
REDES_SOCIAIS: "Instagram, LinkedIn"
CTA_PRINCIPAL: "Falar no WhatsApp Agora"
HORARIO_FUNCIONAMENTO: "Segunda a Sexta, 8h às 18h"
\`\`\`

### **DESIGN & BRAND**
\`\`\`yaml
COR_PRIMARIA: "${(briefing as any)?.primaryColor || '#2563eb'}"
COR_SECUNDARIA: "${(briefing as any)?.secondaryColor || '#7c3aed'}"
COR_ACCENT: "#28a745"
ESTILO_VISUAL: "Moderno e profissional"
INSPIRACAO: "Sites de alta conversão"
\`\`\`

---

## 📝 CONTEÚDO ESPECÍFICO DAS SEÇÕES

${generateSectionDesignInstructions('home', contentBySection.home || contentBySection.hero || 'Headline impactante será gerada baseada no problema + solução', project, briefing)}

### **🎨 HERO SECTION - CSS DE MÁXIMA EXCELÊNCIA:**
\`\`\`html
<!-- ESTRUTURA HERO IMPACTANTE -->
<section class="hero-section">
  <div class="hero-background">
    <div class="hero-image"></div>
    <div class="hero-overlay"></div>
  </div>
  <div class="hero-content">
    <div class="hero-container">
      <h1 class="hero-headline">[HEADLINE_IMPACTANTE]</h1>
      <p class="hero-subheadline">[SUBHEADLINE_BENEFICIO]</p>
      <div class="hero-proof">[PROVA_SOCIAL_NUMERICA]</div>
      <div class="hero-cta-container">
        <a href="https://wa.me/${(project as Project).whatsapp?.replace(/\D/g, '') || ''}" class="hero-cta-primary">
          [CTA_PRINCIPAL]
        </a>
        <p class="hero-cta-subtitle">[GARANTIA_OU_BENEFICIO]</p>
      </div>
    </div>
  </div>
</section>
\`\`\`

**🎨 CSS HERO DE ALTA CONVERSÃO:**
\`\`\`css
.hero-section {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.hero-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('hero-background.jpg') center/cover no-repeat;
  background-attachment: fixed; /* Efeito parallax */
  filter: brightness(0.4) contrast(1.1); /* Escurecer para legibilidade */
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, 
    ${(briefing as any)?.primaryColor || '#2563eb'}CC 0%, 
    ${(briefing as any)?.secondaryColor || '#7c3aed'}AA 50%,
    transparent 100%);
  mix-blend-mode: multiply; /* Mistura harmoniosa com a imagem */
}

.hero-content {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 1200px;
  padding: 0 2rem;
  text-align: center;
  color: white;
}

.hero-headline {
  font-size: clamp(2.5rem, 8vw, 4.5rem);
  font-weight: 900;
  line-height: 1.1;
  margin-bottom: 1.5rem;
  text-shadow: 2px 4px 8px rgba(0,0,0,0.7);
  background: linear-gradient(135deg, #ffffff, #f0f0f0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subheadline {
  font-size: clamp(1.1rem, 3vw, 1.5rem);
  font-weight: 400;
  line-height: 1.4;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  opacity: 0.95;
  text-shadow: 1px 2px 4px rgba(0,0,0,0.8);
}

.hero-proof {
  display: inline-block;
  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 0.8rem 1.5rem;
  border-radius: 50px;
  margin-bottom: 2.5rem;
  font-weight: 600;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.hero-cta-container {
  margin-top: 2rem;
}

.hero-cta-primary {
  display: inline-block;
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
  padding: 1.2rem 3rem;
  border-radius: 50px;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 8px 30px rgba(40, 167, 69, 0.4);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.hero-cta-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(40, 167, 69, 0.6);
}

.hero-cta-primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  transition: left 0.5s;
}

.hero-cta-primary:hover::before {
  left: 100%;
}

.hero-cta-subtitle {
  margin-top: 1rem;
  font-size: 0.9rem;
  opacity: 0.9;
  font-style: italic;
}

/* Animações de entrada */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-headline {
  animation: fadeInUp 0.8s ease-out 0.2s both;
}

.hero-subheadline {
  animation: fadeInUp 0.8s ease-out 0.4s both;
}

.hero-proof {
  animation: fadeInUp 0.8s ease-out 0.6s both;
}

.hero-cta-container {
  animation: fadeInUp 0.8s ease-out 0.8s both;
}

/* Responsividade */
@media (max-width: 768px) {
  .hero-section {
    min-height: 100svh; /* Mobile viewport */
  }
  
  .hero-image {
    background-attachment: scroll; /* Melhor performance mobile */
  }
  
  .hero-content {
    padding: 0 1rem;
  }
  
  .hero-cta-primary {
    padding: 1rem 2rem;
    font-size: 1rem;
  }
}
\`\`\`

**🎯 COPY STRATEGY HERO:**
- **HEADLINE:** Máximo 8 palavras focando no maior benefício
- **SUBHEADLINE:** Explicar como resolve o problema específico
- **PROVA SOCIAL:** Número concreto de credibilidade
- **CTA:** Ação + benefício + urgência sutil
- **IMAGEM:** Relacionada ao segmento ${strategicVars.business_sector || (project as Project).segment}
- **CORES:** Overlay que harmoniza com ${(briefing as any)?.primaryColor || '#2563eb'}

${generateSectionDesignInstructions('sobre', contentBySection.sobre || contentBySection['sobre-nos'] || 'História da empresa e credenciais serão apresentadas', project, briefing)}

${generateSectionDesignInstructions('diferenciais', contentBySection.diferenciais || contentBySection.beneficios || 'Diferenciais únicos serão destacados em cards', project, briefing)}

${generateSectionDesignInstructions('servicos', contentBySection.servicos || contentBySection.solucao || 'Serviços serão apresentados com benefícios claros', project, briefing)}

${generateSectionDesignInstructions('depoimentos', contentBySection.depoimentos || 'Depoimentos persuasivos serão criados baseados no segmento', project, briefing)}

${generateSectionDesignInstructions('contato', contentBySection.contato || 'Seção de contato com urgência e eliminação de objeções', project, briefing)}

---

## 🎨 ESPECIFICAÇÕES TÉCNICAS

### **DESIGN SYSTEM**
\`\`\`css
:root {
    --primary: ${(briefing as any)?.primaryColor || '#2563eb'};
    --secondary: ${(briefing as any)?.secondaryColor || '#7c3aed'};
    --accent: #28a745;
    --success: #28a745;
    --warning: #ffc107;
    --danger: #dc3545;
    --text: #212529;
    --text-light: #6c757d;
    --bg: #ffffff;
    --bg-light: #f8f9fa;
    --gradient: linear-gradient(135deg, var(--primary), var(--secondary));
    --shadow: 0 4px 20px rgba(0,0,0,0.1);
    --shadow-hover: 0 8px 30px rgba(0,0,0,0.15);
    --radius: 8px;
    --transition: all 0.3s ease;
}
\`\`\`

### **LAYOUT RESPONSIVO**
\`\`\`yaml
BREAKPOINTS:
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px  
  - Desktop: 1024px+

GRID_SYSTEM:
  - Hero: Fullscreen com CTA centralizado
  - Sobre: 50/50 imagem + texto (stack mobile)
  - Diferenciais: Grid 2x2 desktop, 1x4 mobile
  - Serviços: Cards uniformes 3 colunas
  - Depoimentos: Carousel horizontal
  - Contato: 60/40 CTA + informações
\`\`\`

### **FUNCIONALIDADES OBRIGATÓRIAS**
\`\`\`yaml
NAVEGACAO:
  - Header fixo com logo + menu
  - Menu hambúrguer mobile
  - Scroll suave entre seções
  - Botão voltar ao topo

WHATSAPP_INTEGRATION:
  - Botão flutuante
  - CTAs com mensagens personalizadas por seção
  - Abertura em nova aba
  - Tracking de cliques

PERFORMANCE:
  - Carregamento < 3 segundos
  - Imagens otimizadas (WebP)
  - CSS/JS minificado
  - Lazy loading
\`\`\`

### **SEO & ANALYTICS**
\`\`\`yaml
META_TAGS:
  - Title: "${(project as Project).name} - ${strategicVars.what_i_offer || 'Soluções'} em ${(project as Project).location}"
  - Description: "${strategicVars.competitive_differential || 'Serviços especializados'} - ${strategicVars.final_promise || 'Resultados garantidos'}"
  - Keywords: "${(project as Project).segment}, ${(project as Project).location}, ${strategicVars.what_i_offer}"

STRUCTURED_DATA:
  - LocalBusiness (se físico)
  - Organization
  - Service (principais serviços)

ANALYTICS:
  - Google Analytics 4
  - Facebook Pixel (se usar ads)
  - Hotjar (mapas de calor)
  - Conversão WhatsApp
\`\`\`

---

## 🚀 INSTRUÇÕES DE EXECUÇÃO

### **ORDEM DE DESENVOLVIMENTO:**
1. **Estrutura HTML semântica** com as 6 seções
2. **Design System CSS** baseado nas cores fornecidas  
3. **Layout responsivo** mobile-first
4. **JavaScript interativo** (menu, scroll, WhatsApp)
5. **Otimizações** (performance, SEO, acessibilidade)

### **COPY GUIDELINES:**
- **Headlines:** Máximo 10 palavras, foco no benefício
- **Subheadlines:** Explicar como resolve o problema
- **CTAs:** Ação + benefício + urgência
- **Prova social:** Números específicos sempre que possível
- **Tom:** Consistente com ${strategicVars.brand_voice || 'profissional'}

### **UX/UI PRINCIPLES:**
- **Hierarquia visual** clara com contraste adequado
- **Calls-to-Action** destacados em ${(briefing as any)?.primaryColor || '#2563eb'}
- **Whitespace** generoso para respiração
- **Micro-interações** sutis (hover, transitions)
- **Acessibilidade** WCAG 2.1 (contraste 4.5:1)

### **CONVERSÃO FOCUS:**
- **Above the fold** deve converter sozinho
- **WhatsApp** sempre visível (botão flutuante)
- **Objeções** eliminadas progressivamente
- **Urgência** criada sem ser agressiva
- **Social proof** distribuída estrategicamente

---

## ✅ CHECKLIST FINAL

**Antes de entregar, verificar:**
- [ ] Todas as variáveis foram substituídas
- [ ] Tom de voz consistente em todo o site
- [ ] WhatsApp funcional com mensagens personalizadas
- [ ] Responsivo perfeito (teste em 320px, 768px, 1200px)
- [ ] Velocidade < 3s (otimizar imagens se necessário)
- [ ] CTAs destacados e persuasivos
- [ ] Copy focado em benefícios, não features
- [ ] Prova social bem distribuída
- [ ] SEO básico implementado

**GERAR CÓDIGO COMPLETO HTML + CSS + JAVASCRIPT AGORA.**

---

*Template criado para maximizar conversão através de copy persuasivo, design responsivo e UX otimizada.*` :
    templateType === 'enxuto' ? 
    `# 🧠 MetaPrompt Universal Enxuto - Geração de Sites

Você é um especialista em desenvolvimento web full-stack. Gere um site institucional completo, funcional e responsivo baseado nas variáveis fornecidas.

**Objetivo:** Site profissional de 6 seções otimizado para conversão via WhatsApp.

---

## 📥 VARIÁVEIS DE ENTRADA

### **CONTEXTO COMPLETO DO NEGÓCIO:**
\`\`\`
"Somos a ${(project as Project).name || (project as Project).companyName}, localizada em ${(project as Project).location || 'Não informado'}, atuando no setor de ${strategicVars.business_sector || (project as Project).segment || 'Não informado'}. O nosso negócio é ${strategicVars.what_i_offer || (project as any).businessDescription || 'Não informado'}, com foco em ${strategicVars.what_i_offer || (project as any).businessSummary || 'Não informado'}.
Temos ${strategicVars.social_proof || 'experiência comprovada no mercado'} de experiência e já impactamos ${strategicVars.social_proof || 'diversos clientes'} com soluções baseadas em ${strategicVars.delivery_model || 'metodologia própria'}.
Nosso diferencial é ${strategicVars.competitive_differential || (briefing as any)?.differentials || 'nossa abordagem única'}, integrando nossos valores: ${strategicVars.non_negotiable_values || 'excelência e compromisso'} e uma missão clara: ${strategicVars.core_philosophy || 'impactar positivamente nossos clientes'}.
Nosso público-alvo são ${strategicVars.target_audience || (briefing as any)?.targetAudience || 'empresários e profissionais'}, que enfrentam ${strategicVars.audience_challenges || 'desafios do mercado'} e desejam ${strategicVars.audience_aspirations || 'crescimento e sucesso'}.
Comunicamos de forma ${strategicVars.brand_voice || 'profissional'}, alinhada ao nosso tom de voz: ${strategicVars.brand_voice || 'profissional'}, e nosso objetivo como marca é ${strategicVars.strategic_objective || 'ser referência no mercado'}.
Acreditamos que ${strategicVars.core_philosophy || 'o sucesso dos clientes é nosso sucesso'} e por isso, nossas entregas são pautadas em ${(project as any).businessDescription || 'excelência e resultados'}.
Contamos com depoimentos como: ${contentBySection.depoimentos || 'feedback positivo de clientes satisfeitos'}, que reforçam nossa entrega.
Em um mercado ${strategicVars.market_context || 'competitivo e dinâmico'}, garantimos: ${strategicVars.final_promise || 'resultados superiores e duradouros'}.
Para saber mais, fale conosco:
WhatsApp: ${(project as Project).whatsapp || 'Não informado'} | Email: ${(project as Project).email || 'Não informado'}
O site foi criado com o objetivo de ${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'gerar leads e conversões'}, utilizando as cores ${(briefing as any)?.primaryColor || '#2563eb'} e ${(briefing as any)?.secondaryColor || '#7c3aed'} como base visual."
\`\`\`

---

${generateSectionDesignInstructions('home', contentBySection.home || contentBySection.hero || 'Conteúdo da seção inicial será gerado baseado no contexto do negócio', project, briefing)}

${generateSectionDesignInstructions('sobre', contentBySection.sobre || contentBySection['sobre-nos'] || 'História e credenciais da empresa baseada no contexto fornecido', project, briefing)}

${generateSectionDesignInstructions('diferenciais', contentBySection.diferenciais || contentBySection.beneficios || 'Principais vantagens competitivas baseadas no contexto', project, briefing)}

${generateSectionDesignInstructions('servicos', contentBySection.servicos || contentBySection.solucao || 'Descrição dos serviços oferecidos baseada no contexto', project, briefing)}

${generateSectionDesignInstructions('depoimentos', contentBySection.depoimentos || 'Depoimentos serão gerados baseados no segmento e contexto fornecido', project, briefing)}

${generateSectionDesignInstructions('contato', contentBySection.contato || 'Seção de contato será gerada com foco em conversão via WhatsApp', project, briefing)}

---

## 🏗️ ESTRUTURA DO SITE (6 SEÇÕES)

### 1. **HERO SECTION**
- Header fixo + hero fullscreen 
- Headline impactante baseada em {{DESCRICAO_NEGOCIO}}
- CTA WhatsApp principal com {{COR_PRIMARIA}}

### 2. **SOBRE NÓS**
- Grid 50/50 (imagem + texto)
- História baseada em {{EXPERIENCIA}} 
- Credenciais e conquistas

### 3. **DIFERENCIAIS** 
- Grid responsivo de cards
- 3-4 pontos principais de {{DIFERENCIAIS}}
- Ícones + hover effects

### 4. **SERVIÇOS**
- Cards uniformes dos principais serviços
- Focado em benefícios para {{PUBLICO_ALVO}}
- CTA secundário por serviço

### 5. **DEPOIMENTOS**
- Carousel ou grid 2x1
- Gerar baseado em {{SEGMENTO}} se não fornecido
- Credibilidade social

### 6. **CONTATO**
- Split 60/40 (CTA + informações)
- {{WHATSAPP}} em evidência
- Múltiplas formas de contato

---

## 🎨 ESPECIFICAÇÕES VISUAIS

\`\`\`css
:root {
    --primary: ${(briefing as any)?.primaryColor || '#2563eb'};
    --secondary: ${(briefing as any)?.secondaryColor || '#7c3aed'};
    --text: #212529;
    --text-light: #6C757D;
    --bg: #FFFFFF;
    --bg-light: #F8F9FA;
}
\`\`\`

**Tipografia:** Ajustar baseado em ${strategicVars.brand_voice || 'profissional'}
**Responsivo:** Mobile-first (320px, 768px, 1024px+)

---

## 🔧 FUNCIONALIDADES OBRIGATÓRIAS

### **Navegação & UX:**
- Header fixo com logo ${(project as Project).name}
- Menu hambúrguer mobile
- Scroll suave entre seções
- Botão voltar ao topo

### **WhatsApp Integration:**
\`\`\`javascript
const whatsapp = "${(project as Project).whatsapp || 'Não informado'}";
const empresa = "${(project as Project).name}";

function abrirWhatsApp(mensagem = '') {
    const msg = mensagem || \`Olá! Vi o site da \${empresa} e gostaria de saber mais.\`;
    window.open(\`https://wa.me/\${whatsapp}?text=\${encodeURIComponent(msg)}\`, '_blank');
}
\`\`\`

### **Performance & SEO:**
- Carregamento < 3 segundos
- Meta tags baseadas nas variáveis
- Design responsivo
- Acessibilidade (contraste 4.5:1)

---

## 🎯 INSTRUÇÕES FINAIS

1. **Processe todas as variáveis {{VARIAVEL}}** contextualmente
2. **Mantenha tom consistente** com ${strategicVars.brand_voice || 'profissional'}
3. **Foque em conversão** via ${(project as Project).whatsapp}
4. **Use ${(briefing as any)?.primaryColor || '#2563eb'}** para CTAs e ${(briefing as any)?.secondaryColor || '#7c3aed'} como apoio

**HTML Base:**
\`\`\`html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${(project as Project).name} - ${strategicVars.business_sector || (project as Project).segment} em ${(project as Project).location}</title>
    <meta name="description" content="${strategicVars.what_i_offer || (project as any).businessDescription}">
</head>
\`\`\`

**GERE O CÓDIGO COMPLETO HTML + CSS + JS AGORA.**` :
    `# 🧠 MetaPrompt Universal Enxuto - Geração de Sites

Você é um especialista em desenvolvimento web full-stack, UI/UX design e copywriting. Gere um site institucional completo, funcional e responsivo baseado nas variáveis fornecidas.

**Objetivo:** Site profissional de 6 seções otimizado para conversão via WhatsApp.

---

## 📥 VARIÁVEIS DISPONÍVEIS

### **CONTEXTO COMPLETO DO NEGÓCIO:**
\`\`\`
"Somos a ${(project as Project).name || (project as Project).companyName}, localizada em ${(project as Project).location || 'Não informado'}, atuando no setor de ${strategicVars.business_sector || (project as Project).segment || 'Não informado'}. O nosso negócio é ${strategicVars.what_i_offer || (project as any).businessDescription || 'Não informado'}, com foco em ${strategicVars.what_i_offer || (project as any).businessSummary || 'Não informado'}.
Temos ${strategicVars.social_proof || 'experiência comprovada no mercado'} de experiência e já impactamos ${strategicVars.social_proof || 'diversos clientes'} com soluções baseadas em ${strategicVars.delivery_model || 'metodologia própria'}.
Nosso diferencial é ${strategicVars.competitive_differential || (briefing as any)?.differentials || 'nossa abordagem única'}, integrando nossos valores: ${strategicVars.non_negotiable_values || 'excelência e compromisso'} e uma missão clara: ${strategicVars.core_philosophy || 'impactar positivamente nossos clientes'}.
Nosso público-alvo são ${strategicVars.target_audience || (briefing as any)?.targetAudience || 'empresários e profissionais'}, que enfrentam ${strategicVars.audience_challenges || 'desafios do mercado'} e desejam ${strategicVars.audience_aspirations || 'crescimento e sucesso'}.
Comunicamos de forma ${strategicVars.brand_voice || 'profissional'}, alinhada ao nosso tom de voz: ${strategicVars.brand_voice || 'profissional'}, e nosso objetivo como marca é ${strategicVars.strategic_objective || 'ser referência no mercado'}.
Acreditamos que ${strategicVars.core_philosophy || 'o sucesso dos clientes é nosso sucesso'}, e por isso, nossas entregas são pautadas em ${(project as any).businessDescription || 'excelência e resultados'}.
Contamos com depoimentos como: ${contentBySection.depoimentos || 'feedback positivo de clientes satisfeitos'}, que reforçam nossa entrega.
Em um mercado ${strategicVars.market_context || 'competitivo e dinâmico'}, garantimos: ${strategicVars.final_promise || 'resultados superiores e duradouros'}.
Para saber mais, fale conosco:
WhatsApp: ${(project as Project).whatsapp || 'Não informado'} | Email: ${(project as Project).email || 'Não informado'}
O site foi criado com o objetivo de ${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'gerar leads e conversões'}, utilizando as cores ${(briefing as any)?.primaryColor || '#2563eb'} e ${(briefing as any)?.secondaryColor || '#7c3aed'} como base visual."
\`\`\`

### **CONTEÚDO ESPECÍFICO DAS SEÇÕES:**

**HERO/HOME:**
\`\`\`
${contentBySection.home || contentBySection.hero || 'Conteúdo da seção inicial será gerado baseado no contexto do negócio'}
\`\`\`

**SOBRE NÓS:**
\`\`\`
${contentBySection.sobre || contentBySection['sobre-nos'] || 'História e credenciais da empresa baseada no contexto fornecido'}
\`\`\`

**DIFERENCIAIS:**
\`\`\`
${contentBySection.diferenciais || contentBySection.beneficios || 'Principais vantagens competitivas baseadas no contexto'}
\`\`\`

**SERVIÇOS:**
\`\`\`
${contentBySection.servicos || contentBySection.solucao || 'Descrição dos serviços oferecidos baseada no contexto'}
\`\`\`

**DEPOIMENTOS:**
\`\`\`
${contentBySection.depoimentos || 'Depoimentos serão gerados baseados no segmento e contexto fornecido'}
\`\`\`

**CONTATO:**
\`\`\`
${contentBySection.contato || 'Seção de contato será gerada com foco em conversão via WhatsApp'}
\`\`\`

---

## 🏗️ ESTRUTURA DO SITE

${generateSectionDesignInstructions('home', contentBySection.home || contentBySection.hero || 'Conteúdo da seção home não disponível', project, briefing)}

${generateSectionDesignInstructions('sobre', contentBySection.sobre || contentBySection['sobre-nos'] || contentBySection['sobre-mim'] || 'Conteúdo da seção sobre não disponível', project, briefing)}

${generateSectionDesignInstructions('diferenciais', contentBySection.diferenciais || contentBySection.beneficios || 'Conteúdo da seção diferenciais não disponível', project, briefing)}

${generateSectionDesignInstructions('servicos', contentBySection.servicos || contentBySection.solucao || contentBySection.conteudo || contentBySection.oferta || 'Conteúdo da seção serviços não disponível', project, briefing)}

${generateSectionDesignInstructions('depoimentos', contentBySection.depoimentos || 'Conteúdo da seção depoimentos não disponível', project, briefing)}

${generateSectionDesignInstructions('contato', contentBySection.contato || 'Conteúdo da seção contato não disponível', project, briefing)}

---

## 🎨 ESPECIFICAÇÕES VISUAIS

### **Sistema de Cores:**
\`\`\`css
:root {
    --primary: {{COR_PRIMARIA}};
    --secondary: {{COR_SECUNDARIA}};
    --text: #212529;
    --text-light: #6C757D;
    --bg: #FFFFFF;
    --bg-light: #F8F9FA;
}
\`\`\`

### **Tipografia Adaptiva:**
- Ajustar estilo baseado em {{TOM_COMUNICACAO}}
- Headlines: clamp(2rem, 5vw, 3rem)
- Corpo: clamp(1rem, 2vw, 1.125rem)
- Line-height otimizado para legibilidade

---

## 🔧 ESPECIFICAÇÕES TÉCNICAS

### **HTML5 Base:**
\`\`\`html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{NOME_EMPRESA}} - {{SEGMENTO}} em {{LOCALIZACAO}}</title>
    <meta name="description" content="[Gerar baseado em {{CONTEUDO_HERO}}]">
</head>
\`\`\`

### **CSS Responsivo:**
- Mobile-first approach
- Flexbox + CSS Grid
- Breakpoints: 768px, 1024px
- Variáveis CSS para cores
- Animações suaves

### **JavaScript Essencial:**
\`\`\`javascript
// WhatsApp Integration
const whatsapp = "{{WHATSAPP}}";
const empresa = "{{NOME_EMPRESA}}";

function abrirWhatsApp(mensagem = '') {
    const msg = mensagem || \`Olá! Vi o site da \${empresa} e gostaria de saber mais.\`;
    window.open(\`https://wa.me/\${whatsapp}?text=\${encodeURIComponent(msg)}\`, '_blank');
}
\`\`\`

---

## ✨ FUNCIONALIDADES OBRIGATÓRIAS

### **Navegação:**
- [x] Header fixo com logo {{NOME_EMPRESA}}
- [x] Menu responsivo (hambúrguer mobile)  
- [x] Scroll suave entre seções
- [x] Botão voltar ao topo

### **WhatsApp:**
- [x] Botão flutuante fixo com {{WHATSAPP}}
- [x] Links em todos os CTAs principais
- [x] Mensagens contextuais por seção

### **Performance:**
- [x] Carregamento < 3 segundos
- [x] Imagens responsivas e otimizadas  
- [x] CSS/JS minificados
- [x] SEO básico implementado

### **Responsividade:**
- [x] Design mobile-first
- [x] Touch-friendly em dispositivos móveis
- [x] Breakpoints otimizados
- [x] Imagens adaptativas

---

## 🎯 INSTRUÇÕES FINAIS

**Primeiro, compreenda completamente o negócio através do CONTEXTO COMPLETO fornecido, depois processe as seções:**

1. **Analise o contexto narrativo** para entender o posicionamento da empresa
2. **Use as variáveis {{VARIAVEL}}** de forma inteligente e contextual
3. **Integre conteúdo específico** das seções quando disponível
4. **Mantenha tom consistente** com {{TOM_COMUNICACAO}} e {{TOM_DE_VOZ}}
5. **Otimize para {{OBJETIVO_SITE}}** em todas as decisões
6. **Priorize conversão** via {{WHATSAPP}} em pontos estratégicos

**Qualidade esperada:**
- ✅ Site completo HTML + CSS + JS funcional baseado no contexto do negócio
- ✅ Todas as variáveis utilizadas apropriadamente e contextualmente
- ✅ Design responsivo com {{COR_PRIMARIA}} e {{COR_SECUNDARIA}}
- ✅ Tom de comunicação consistente com {{TOM_COMUNICACAO}} e {{TOM_DE_VOZ}}
- ✅ WhatsApp integration funcionando perfeitamente
- ✅ Pronto para produção sem ajustes

**GERE O CÓDIGO COMPLETO AGORA.**

---

## 🎨 ESPECIFICAÇÕES VISUAIS E TÉCNICAS

### **Design System:**
\`\`\`css
:root {
    --primary-color: #2563eb;
    --secondary-color: #7c3aed;
    --text-primary: #212529;
    --text-secondary: #6C757D;
    --background: #FFFFFF;
    --background-light: #F8F9FA;
}
\`\`\`

### **Tipografia Responsiva:**
- **Tom ${strategicVars.tom_voz || 'Profissional'}**: Refletir no peso das fontes e espaçamento
- Headlines: 32-48px desktop, 24-32px mobile
- Corpo: 16-18px desktop, 14-16px mobile

### **Responsividade:**
- **Mobile**: 320-767px (1 coluna, menu hambúrguer)
- **Tablet**: 768-1023px (2 colunas adaptáveis)  
- **Desktop**: 1024px+ (layout completo)

---

## 🔧 IMPLEMENTAÇÃO TÉCNICA OBRIGATÓRIA

### **HTML5 Estrutural:**
\`\`\`html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${(project as Project).name} - ${(project as Project).segment} em ${(project as Project).location}</title>
    <meta name="description" content="${strategicVars.o_que_oferece || (project as any).businessDescription} • ${strategicVars.diferencial_competitivo}">
    <meta name="keywords" content="${(project as Project).segment}, ${(project as Project).location}, ${strategicVars.o_que_oferece}">
</head>
\`\`\`

### **JavaScript Funcionalidades:**
\`\`\`javascript
// WhatsApp Integration
const whatsappNumber = "${(project as Project).whatsapp}";
const whatsappMessage = "Olá! Vi o site da ${(project as Project).name} e gostaria de saber mais sobre ${strategicVars.o_que_oferece || 'seus serviços'}";

// Menu Responsivo + Scroll Suave + Animações
// Formulário com Validação
// Botão Voltar ao Topo
\`\`\`

---

## ✨ FUNCIONALIDADES OBRIGATÓRIAS

### **Navegação & UX:**
- [x] Header fixo com logo ${(project as Project).name}
- [x] Menu responsivo (hambúrguer mobile)
- [x] Scroll suave entre seções com offset
- [x] Botão "voltar ao topo" após 500px scroll

### **WhatsApp Integration:**
- [x] Botão flutuante fixo com {{WHATSAPP}}
- [x] Mensagem pré-configurada específica da empresa
- [x] Links em todos os CTAs principais
- [x] Formatação correta do número brasileiro

### **Formulário de Contato:**
- [x] Campos: Nome, Email, Telefone, Mensagem
- [x] Validação HTML5 + JavaScript
- [x] Feedback visual de envio
- [x] Redirecionamento para WhatsApp após envio

### **Performance & SEO:**
- [x] Carregamento < 3 segundos
- [x] Imagens otimizadas (WebP quando possível)
- [x] CSS e JS minificados
- [x] Meta tags completas baseadas nas variáveis

### **Acessibilidade & Contraste:**
- [x] Contraste mínimo 4.5:1 entre texto e fundo
- [x] Cores de texto diferentes das cores dos botões
- [x] Texto escuro (#212529) em fundos claros
- [x] Texto claro (#FFFFFF) em fundos escuros
- [x] Evitar combinações problemáticas (cinza claro + branco)
- [x] Botões com hover states contrastantes

---

## 🎯 INSTRUÇÕES FINAIS DE COMPILAÇÃO

**Execute o seguinte processo:**

1. **ANÁLISE**: Extraia todas as variáveis do input fornecido
2. **ESTRUTURAÇÃO**: Organize o conteúdo nas 6 seções definidas  
3. **CONTEXTUALIZAÇÃO**: Aplique {{TOM_COMUNICACAO}} e {{TOM_DE_VOZ}} consistentemente
4. **OTIMIZAÇÃO**: Foque em {{OBJETIVO_SITE}} como meta principal
5. **IMPLEMENTAÇÃO**: Gere código HTML + CSS + JS completo e funcional

**Critérios de Qualidade:**
- ✅ Todas as variáveis processadas e utilizadas estrategicamente
- ✅ Design responsivo com {{COR_PRIMARIA}} e {{COR_SECUNDARIA}}
- ✅ Tom {{TOM_COMUNICACAO}} refletido no copy e design
- ✅ Foco total em conversão via {{WHATSAPP}}
- ✅ {{OBJETIVO_SITE}} como norte de todas as decisões
- ✅ Site pronto para produção sem ajustes necessários

**IMPORTANTE - REGRAS DE DESIGN E ACESSIBILIDADE:**
- ❌ NUNCA use cores claras sobre fundos claros (ex: texto branco em fundo cinza claro)
- ❌ NUNCA use texto na mesma cor dos botões (evite confusão visual)
- ✅ SEMPRE garanta contraste mínimo de 4.5:1 entre texto e fundo
- ✅ USE cores escuras (#212529, #495057) para texto em fundos claros
- ✅ USE cores claras (#FFFFFF, #F8F9FA) para texto em fundos escuros
- ✅ BOTÕES devem ter cores distintas do texto principal
- ✅ TESTE o contraste visual antes de finalizar

**GERE AGORA O CÓDIGO COMPLETO (HTML + CSS + JavaScript) BASEADO NO INPUT FORNECIDO.**`;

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
    a.download = `prompt-${(project as Project)?.name.toLowerCase().replace(/\s+/g, '-')}.txt`;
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
      // Save the prompt
      await savePrompt.mutateAsync(promptContent);
      
      // Update project to completed status
      await apiRequest(`/api/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: 'concluido',
          currentStep: 4,
          completedAt: new Date().toISOString()
        })
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      
      toast({
        title: "Projeto finalizado!",
        description: "Seu projeto foi concluído com sucesso!",
      });
      
      setTimeout(() => {
        setLocation('/');
      }, 2000);
    } catch (error) {
      console.error("Error finalizing project:", error);
      toast({
        title: "Erro",
        description: "Não foi possível finalizar o projeto.",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    setLocation(`/projeto/${projectId}/conteudo`);
  };

  const handlePromptChange = (value: string) => {
    setPromptContent(value);
    setCharacterCount(value.length);
  };

  const getProjectSummary = (): ProjectSummary => {
    return {
      projectName: (project as Project)?.name || '',
      clientName: (project as Project)?.clientName || '',
      companyName: (project as Project)?.companyName || '',
      siteType: (project as Project)?.siteType || '',
      sectionsCount: (sections as ContentSection[])?.length || 0,
      allStepsComplete: !!(briefing && sections),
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
      <ProjectHeader project={project as Project} currentStep={3} />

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
                  <div className="flex gap-2 flex-wrap">
                    <Button 
                      onClick={() => generatePrompt('completo')}
                      disabled={!summary.allStepsComplete}
                      className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Template Completo
                    </Button>
                    <Button 
                      onClick={() => generatePrompt('enxuto')}
                      disabled={!summary.allStepsComplete}
                      variant="outline"
                      className="border-purple-300 text-purple-600 hover:bg-purple-50"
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
                    
                    <Button 
                      onClick={() => generatePrompt('v2-coding')}
                      disabled={!summary.allStepsComplete}
                      variant="outline"
                      className="border-purple-300 text-purple-600 hover:bg-purple-50"
                    >
                      💻
                      <span className="ml-2">V2.0 Coding</span>
                    </Button>

                  </div>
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
                <div className="flex gap-2 justify-center flex-wrap">
                  <Button 
                    onClick={() => generatePrompt('completo')}
                    disabled={!summary.allStepsComplete}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Template Completo
                  </Button>
                  <Button 
                    onClick={() => generatePrompt('enxuto')}
                    disabled={!summary.allStepsComplete}
                    variant="outline"
                    className="border-purple-300 text-purple-600 hover:bg-purple-50"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" />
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
                  
                  <Button 
                    onClick={() => generatePrompt('v2-coding')}
                    disabled={!summary.allStepsComplete}
                    variant="outline"
                    className="border-purple-300 text-purple-600 hover:bg-purple-50"
                  >
                    💻
                    <span className="ml-2">V2.0 Coding</span>
                  </Button>

                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Conteúdo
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
