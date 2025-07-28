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

  const generatePrompt = () => {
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

    const generatedPrompt = `# 🧠 MetaPrompt Universal - Geração de Sites com Input Estruturado

Você é um especialista em desenvolvimento web full-stack, UI/UX design, copywriting estratégico e branding digital. Com base no input estruturado fornecido, gere um site institucional completo, funcional, responsivo e otimizado para conversão via WhatsApp.

**Missão:** Transformar as informações narrativas da empresa em um site profissional de 6 seções que converta visitantes em contatos qualificados.

---

## 📥 PROCESSAMENTO DO INPUT

**Analise o texto de entrada e extraia automaticamente as seguintes informações:**

\`\`\`
NOME_EMPRESA: ${(project as Project).name || (project as Project).companyName}
LOCALIZACAO: ${(project as Project).location || 'Não informado'}
SEGMENTO: ${strategicVars.business_sector || (project as Project).segment || 'Não informado'}
O_QUE_EU_OFEREÇO: ${strategicVars.what_i_offer || (project as any).businessDescription || 'Não informado'}
PRINCIPAIS_SERVICOS: ${strategicVars.what_i_offer || (project as any).businessSummary || 'Não informado'}
ANOS_EXPERIENCIA: ${strategicVars.social_proof || 'Experiência comprovada no mercado'}
PROVAS_SOCIAIS: ${strategicVars.social_proof || 'Não informado'}
MODELO_DE_ENTREGA: ${strategicVars.delivery_model || 'Não informado'}
DIFERENCIAL_COMPETITIVO: ${strategicVars.competitive_differential || (briefing as any)?.differentials || 'Não informado'}
VALORES: ${strategicVars.non_negotiable_values || 'Não informado'}
MISSAO: ${strategicVars.core_philosophy || 'Não informado'}
PERFIS_DE_CLIENTES: ${strategicVars.target_audience || (briefing as any)?.targetAudience || 'Não informado'}
DORES_DO_CLIENTE: ${strategicVars.audience_challenges || 'Não informado'}
OBJETIVOS_DO_CLIENTE: ${strategicVars.audience_aspirations || 'Não informado'}
TOM_COMUNICACAO: ${strategicVars.brand_voice || 'Profissional'}
TOM_DE_VOZ: ${strategicVars.brand_voice || 'Profissional'}
OBJETIVO_DA_MARCA: ${strategicVars.strategic_objective || 'Não informado'}
CRENÇA_CENTRAL: ${strategicVars.core_philosophy || 'Não informado'}
DESCRICAO_NEGOCIO: ${(project as any).businessDescription || 'Não informado'}
DEPOIMENTOS: ${contentBySection.depoimentos || 'Depoimentos ainda não disponíveis'}
CONTEXTO_DE_MERCADO: ${strategicVars.market_context || 'Não informado'}
PROMESSA_FINAL: ${strategicVars.final_promise || 'Não informado'}
WHATSAPP: ${(project as Project).whatsapp || 'Não informado'}
EMAIL: ${(project as Project).email || 'Não informado'}
OBJETIVO_SITE: ${(project as any).siteObjectives || (briefing as any)?.siteObjective || 'Gerar leads e conversões'}
COR_PRIMARIA: ${(briefing as any)?.primaryColor || '#2563eb'}
COR_SECUNDARIA: ${(briefing as any)?.secondaryColor || '#7c3aed'}
\`\`\`

---

## 🏗️ ESTRUTURA DO SITE (6 Seções Estratégicas)

### 🔥 1. HERO SECTION - "Primeira Impressão Decisiva"

**📐 Layout:** Header fixo + hero fullscreen (60% texto / 40% visual)  
**🎨 UI Design:** {{COR_PRIMARIA}} para CTAs, {{COR_SECUNDARIA}} para acentos, tipografia moderna  
**👤 UX Design:** Captura imediata de atenção, proposta de valor clara, CTA evidente  

**✍️ Estrutura de Copy:**
\`\`\`html
<h1>{{NOME_EMPRESA}} - [BENEFÍCIO EXTRAÍDO DE {{O_QUE_EU_OFEREÇO}}]</h1>
<h2>{{PRINCIPAIS_SERVICOS}} em {{LOCALIZACAO}} • {{ANOS_EXPERIENCIA}} de experiência</h2>
<p>{{DIFERENCIAL_COMPETITIVO}} • {{PROMESSA_FINAL}}</p>
<CTA>Fale Conosco pelo WhatsApp</CTA>
\`\`\`

**📝 Conteúdo Compilado:**
${contentBySection.home || contentBySection.hero || 'Conteúdo da seção home não disponível'}

---

### 🏢 2. SOBRE NÓS - "Credibilidade e Propósito"

**📐 Layout:** Grid 50/50 (imagem institucional + texto estruturado)  
**🎨 UI Design:** Ícones para missão/valores, hierarquia visual clara, tom {{TOM_COMUNICACAO}}  
**👤 UX Design:** Construção de confiança, storytelling progressivo, elementos de prova  

**✍️ Estrutura de Copy:**
\`\`\`html
<h2>Sobre a {{NOME_EMPRESA}}</h2>
<p>A {{NOME_EMPRESA}} atua há {{ANOS_EXPERIENCIA}} no setor de {{SEGMENTO}}, 
dedicada a {{MISSAO}}.</p>
<p>{{CRENÇA_CENTRAL}}, e por isso {{DESCRICAO_NEGOCIO}}.</p>
<p>Nossos valores: {{VALORES}}</p>
<p>Já impactamos: {{PROVAS_SOCIAIS}}</p>
\`\`\`

**📝 Focos Estratégicos:**
${contentBySection.sobre || contentBySection['sobre-nos'] || contentBySection['sobre-mim'] || 'Conteúdo da seção sobre não disponível'}

---

### ⚡ 3. NOSSOS DIFERENCIAIS - "Por Que Nos Escolher"

**📐 Layout:** Grid 2x2 ou 3x1 com cards destacados  
**🎨 UI Design:** Cards com hover, ícones representativos, {{COR_PRIMARIA}} nos destaques  
**👤 UX Design:** Escaneabilidade rápida, comparação implícita com concorrentes  

**✍️ Estrutura de Copy:**
\`\`\`html
<h2>O Que Nos Torna Únicos</h2>
<div class="diferencial">
    <h3>{{DIFERENCIAL_COMPETITIVO}}</h3>
    <p>Como isso beneficia {{PERFIS_DE_CLIENTES}}</p>
</div>
<div class="diferencial">
    <h3>{{ANOS_EXPERIENCIA}} Anos de Experiência</h3>
    <p>Expertise comprovada em {{SEGMENTO}}</p>
</div>
<div class="diferencial">
    <h3>{{MODELO_DE_ENTREGA}}</h3>
    <p>Metodologia que garante {{PROMESSA_FINAL}}</p>
</div>
\`\`\`

**📝 Elementos Chave:**
${contentBySection.diferenciais || contentBySection.beneficios || 'Conteúdo da seção diferenciais não disponível'}

---

### 🛠️ 4. NOSSOS SERVIÇOS - "Como Te Ajudamos"

**📐 Layout:** Grid responsivo (1-2-3 colunas conforme dispositivo)  
**🎨 UI Design:** Cards uniformes, ícones específicos, hierarquia de informação  
**👤 UX Design:** Clareza sobre ofertas, foco em benefícios, facilidade de compreensão  

**✍️ Estrutura de Copy:**
\`\`\`html
<h2>{{PRINCIPAIS_SERVICOS}}</h2>
<p>Desenvolvidos especificamente para {{PERFIS_DE_CLIENTES}} que enfrentam {{DORES_DO_CLIENTE}} 
e desejam {{OBJETIVOS_DO_CLIENTE}}.</p>

<div class="servico">
    <h3>[SERVIÇO PRINCIPAL EXTRAÍDO DE {{O_QUE_EU_OFEREÇO}}]</h3>
    <p>{{MODELO_DE_ENTREGA}} focado em resolver {{DORES_DO_CLIENTE}}</p>
    <p>Resultado: {{OBJETIVOS_DO_CLIENTE}}</p>
</div>
\`\`\`

**📝 Abordagem Estratégica:**
${contentBySection.servicos || contentBySection.solucao || contentBySection.conteudo || contentBySection.oferta || 'Conteúdo da seção serviços não disponível'}

---

### 💬 5. DEPOIMENTOS - "Prova Social Autêntica"

**📐 Layout:** Carousel ou grid 2x1 com testimonials destacados  
**🎨 UI Design:** Cards com aspas, elementos de credibilidade, tom {{TOM_DE_VOZ}}  
**👤 UX Design:** Validação social, autenticidade, resultados específicos  

**✍️ Estrutura de Copy:**
\`\`\`html
<h2>O Que Nossos Clientes Dizem</h2>
<div class="depoimento">
    <p>"{{DEPOIMENTOS}}"</p>
    <span>- Cliente {{SEGMENTO}}</span>
</div>
<p>Empresas como essas confiaram na {{NOME_EMPRESA}} para {{PRINCIPAIS_SERVICOS}} 
e alcançaram {{OBJETIVOS_DO_CLIENTE}}.</p>
\`\`\`

**📝 Elementos de Credibilidade:**
${contentBySection.depoimentos || 'Conteúdo da seção depoimentos não disponível'}

---

### 📞 6. CONTATO - "Facilitação para Ação"

**📐 Layout:** Split 60/40 (CTA principal + informações de contato)  
**🎨 UI Design:** {{COR_PRIMARIA}} dominante, WhatsApp em evidência, urgência visual  
**👤 UX Design:** Múltiplas formas de contato, redução de fricção, expectativa clara  

**✍️ Estrutura de Copy:**
\`\`\`html
<h2>Pronto para {{OBJETIVOS_DO_CLIENTE}}?</h2>
<p>{{PROMESSA_FINAL}} está a um clique de distância.</p>
<p>{{CONTEXTO_DE_MERCADO}}, e a {{NOME_EMPRESA}} está pronta para ajudar.</p>

<div class="contato">
    <h3>Fale Conosco Agora:</h3>
    <p>📱 WhatsApp: {{WHATSAPP}}</p>
    <p>📧 Email: {{EMAIL}}</p>
    <p>📍 {{LOCALIZACAO}}</p>
    <p><strong>Resposta garantida em até 2 horas!</strong></p>
</div>
\`\`\`

**📝 Urgência Estratégica:**
${contentBySection.contato || 'Conteúdo da seção contato não disponível'}

---

## 🎨 ESPECIFICAÇÕES VISUAIS E TÉCNICAS

### **Design System:**
\`\`\`css
:root {
    --primary-color: {{COR_PRIMARIA}};
    --secondary-color: {{COR_SECUNDARIA}};
    --text-primary: #212529;        /* SEMPRE para fundos claros */
    --text-secondary: #6C757D;      /* Texto secundário em fundos claros */
    --text-on-dark: #FFFFFF;        /* SEMPRE para fundos escuros */
    --background: #FFFFFF;
    --background-light: #F8F9FA;
    --background-dark: #212529;
}

/* REGRAS DE CONTRASTE OBRIGATÓRIAS */
.text-on-light { color: var(--text-primary) !important; }
.text-on-dark { color: var(--text-on-dark) !important; }
.btn-primary { 
    background: var(--primary-color); 
    color: var(--text-on-dark);
    /* NUNCA usar cor de texto igual à cor do botão */
}
\`\`\`

### **Tipografia Responsiva:**
- **Tom {{TOM_COMUNICACAO}}**: Refletir no peso das fontes e espaçamento
- **{{TOM_DE_VOZ}}**: Influenciar choice de words nos CTAs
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
    <title>{{NOME_EMPRESA}} - {{SEGMENTO}} em {{LOCALIZACAO}}</title>
    <meta name="description" content="{{O_QUE_EU_OFEREÇO}} • {{DIFERENCIAL_COMPETITIVO}}">
    <meta name="keywords" content="{{SEGMENTO}}, {{LOCALIZACAO}}, {{PRINCIPAIS_SERVICOS}}">
</head>
\`\`\`

### **JavaScript Funcionalidades:**
\`\`\`javascript
// WhatsApp Integration
const whatsappNumber = "{{WHATSAPP}}";
const whatsappMessage = \`Olá! Vi o site da {{NOME_EMPRESA}} e gostaria de saber mais sobre {{PRINCIPAIS_SERVICOS}}\`;

// Menu Responsivo + Scroll Suave + Animações
// Formulário com Validação
// Botão Voltar ao Topo
\`\`\`

### **CSS Grid System:**
\`\`\`css
/* Mobile-first Approach */
.container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
.grid { display: grid; gap: 2rem; }
.grid-2 { grid-template-columns: 1fr; }

@media (min-width: 768px) {
    .grid-2 { grid-template-columns: 1fr 1fr; }
}
\`\`\`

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
