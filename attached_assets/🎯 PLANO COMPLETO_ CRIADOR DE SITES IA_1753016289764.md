# **🎯 PLANO COMPLETO: CRIADOR DE SITES IA**

## **Desenvolvimento do Zero \- Guia Definitivo**

---

## **📋 CONTEXTUALIZAÇÃO GERAL**

### **O que vamos construir:**

Um SaaS que coleta dados de uma empresa e gera um prompt perfeito para criar sites com ferramentas de IA (lovable.dev, Replit, Cursor, etc.).

### **Fluxo do usuário:**

Login → Dashboard → Criar Projeto → 4 Etapas → Prompt Final → Sucesso

### **4 Etapas principais:**

1. **Briefing Estratégico**: Planejamento do site  
2. **Conteúdo das Seções**: Textos profissionais  
3. **Template Visual**: Estrutura e design  
4. **Prompt Final**: Código pronto para gerar

### **Stack tecnológico:**

* **Frontend**: React \+ TypeScript \+ Tailwind CSS  
* **Backend**: Supabase (Auth \+ Database)  
* **IA**: OpenAI GPT-4.1 mini

---

## **🗂️ ETAPAS DE DESENVOLVIMENTO**

| Etapa | Foco | Tempo | Prioridade |
| ----- | ----- | ----- | ----- |
| 1 | **Estrutura base** | 1 dia | Alta |
| 2 | **Autenticação** | 1 dia | Alta |
| 3 | **Dashboard** | 1 dia | Alta |
| 4 | **Criação de projeto** | 1 dia | Alta |
| 5 | **Etapa 1: Briefing** | 2 dias | Alta |
| 6 | **Etapa 2: Conteúdo** | 2 dias | Alta |
| 7 | **Etapa 3: Template** | 2 dias | Média |
| 8 | **Etapa 4: Prompt Final** | 1 dia | Alta |
| 9 | **Navegação e validações** | 1 dia | Média |
| 10 | **Polimentos finais** | 1 dia | Baixa |

**Total: \~12 dias**

---

# **🛠️ PROMPTS POR ETAPA**

## **ETAPA 1: ESTRUTURA BASE**

### **Prompt para Replit:**

Crie a estrutura base de um SaaS "Criador de Sites IA" usando React \+ TypeScript \+ Tailwind.

ESTRUTURA DE PASTAS:

src/ ├── components/ │ ├── ui/ \# Componentes básicos (Button, Input, etc) │ ├── layout/ \# Header, Sidebar, Footer │ └── features/ \# Componentes específicos ├── pages/ \# Páginas principais ├── hooks/ \# Custom hooks ├── services/ \# APIs e integrações ├── types/ \# TypeScript types └── utils/ \# Funções utilitárias

COMPONENTES BÁSICOS NECESSÁRIOS:  
\- Button (variants: primary, secondary, ghost)  
\- Input (com validation states)  
\- Card (container básico)  
\- Badge (status indicators)  
\- Spinner (loading states)

LAYOUT PRINCIPAL:  
\- Header fixo com logo e menu  
\- Sidebar colapsável (para navegação)  
\- Main content area responsiva  
\- Footer simples

SETUP:  
\- React Router configurado  
\- Tailwind CSS configurado  
\- TypeScript rigoroso  
\- Estrutura de arquivos organizada

DESIGN:  
\- Interface moderna e limpa  
\- Cores: azul primário (\#3B82F6), cinza neutro  
\- Responsivo (desktop/tablet/mobile)  
\- Dark mode preparado (sem implementar ainda)

Crie apenas a estrutura e navegação básica, sem funcionalidades específicas ainda.

---

## **ETAPA 2: AUTENTICAÇÃO**

### **Prompt para Replit:**

Adicione sistema de autenticação simples ao projeto.

PÁGINAS NECESSÁRIAS:  
1\. \*\*Login\*\* (/login):  
   \- Formulário: email \+ senha  
   \- Botão "Entrar"  
   \- Link "Criar conta"  
   \- Design centralizado e elegante

2\. \*\*Registro\*\* (/register):  
   \- Formulário: nome \+ email \+ senha \+ confirmar senha  
   \- Botão "Criar conta"  
   \- Link "Já tenho conta"

3\. \*\*Dashboard\*\* (/ \- protegida):  
   \- Só acessível se logado  
   \- Header com avatar do usuário  
   \- Botão logout

FUNCIONALIDADES:  
\- Validação de formulários em tempo real  
\- Estados de loading nos botões  
\- Mensagens de erro/sucesso  
\- Redirecionamento automático após login  
\- Proteção de rotas (PrivateRoute component)

ARMAZENAMENTO:  
\- localStorage para dados do usuário (temporário)  
\- Context para estado global de auth  
\- Hook useAuth() para acessar auth em qualquer lugar

COMPONENTS NECESSÁRIOS:  
\`\`\`typescript  
// types/auth.ts  
interface User {  
  id: string;  
  name: string;  
  email: string;  
}

// contexts/AuthContext.tsx  
const AuthContext \= createContext\<{  
  user: User | null;  
  login: (email: string, password: string) \=\> Promise\<void\>;  
  register: (data: RegisterData) \=\> Promise\<void\>;  
  logout: () \=\> void;  
  loading: boolean;  
}\>();

// hooks/useAuth.ts  
export const useAuth \= () \=\> {  
  const context \= useContext(AuthContext);  
  if (\!context) throw new Error('useAuth must be used within AuthProvider');  
  return context;  
};

Por enquanto, use validação local (sem backend real). Foque na UX e estrutura.

\---

\#\# \*\*ETAPA 3: DASHBOARD\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie o Dashboard principal do sistema.

LAYOUT DO DASHBOARD:

┌─────────────────────────────────────────┐  
│ Header: Logo \+ "Novo Projeto" \+ Avatar  │  
├─────────────────────────────────────────┤  
│ Stats: Total Projetos | Concluídos      │  
├─────────────────────────────────────────┤  
│ Grid de Cards dos Projetos              │  
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐         │  
│ │Proj1│ │Proj2│ │Proj3│ │ \+   │         │  
│ └─────┘ └─────┘ └─────┘ └─────┘         │  
└─────────────────────────────────────────┘

COMPONENTES:

1. **Header Dashboard**:

   * Logo "Criador de Sites IA"  
   * Botão "Novo Projeto" (primary)  
   * Menu do usuário (avatar \+ dropdown)  
2. **Stats Cards**:

   * Total de projetos  
   * Projetos concluídos  
   * Última atividade  
   * Design com ícones e números grandes  
3. **Project Card**:

interface Project {  
  id: string;  
  name: string;  
  clientName: string;  
  siteType: 'corporativo' | 'servicos' | 'curso\_online';  
  status: 'briefing' | 'conteudo' | 'template' | 'concluido';  
  currentStep: 1 | 2 | 3 | 4;  
  createdAt: string;  
  updatedAt: string;  
}

FUNCIONALIDADES DO PROJECT CARD:

* Nome do projeto \+ cliente  
* Badge do tipo de site  
* Progress bar (etapa atual)  
* Status badge (colorido)  
* Botões: "Continuar", "Editar", "Deletar"  
* Hover effects  
4. **Empty State**:

   * Quando não há projetos  
   * Ilustração \+ texto motivacional  
   * Botão CTA "Criar Primeiro Projeto"  
5. **Create Project Card**:

   * Card especial com ícone "+"  
   * "Criar Novo Projeto"  
   * Click abre modal de criação

DADOS MOCK: Crie 3-4 projetos fictícios para demonstração com diferentes status e tipos.

RESPONSIVIDADE:

* Desktop: 4 cards por linha  
* Tablet: 2 cards por linha  
* Mobile: 1 card por linha

Use estado local por enquanto (useState). Depois conectaremos com banco.

\---

\#\# \*\*ETAPA 4: CRIAÇÃO DE PROJETO\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie o fluxo de criação de projeto com modal em 2 sub-etapas.

MODAL DE CRIAÇÃO:

* Título: "Criar Novo Projeto"  
* 2 sub-etapas com navegação  
* Botões: "Voltar", "Continuar", "Criar Projeto"  
* Pode fechar com X ou ESC

SUB-ETAPA 1: TIPO DO SITE Seleção entre 3 opções (cards selecionáveis):

const SITE\_TYPES \= \[  
  {  
    id: 'corporativo',  
    title: 'Site para uma Empresa',  
    subtitle: '\[institucional\]',  
    description: 'Site institucional para apresentar a empresa',  
    icon: 'building',  
    sections: \['home', 'sobre', 'diferenciais', 'servicos', 'depoimentos', 'contato'\]  
  },  
  {  
    id: 'servicos',  
    title: 'Site para um Profissional',   
    subtitle: '\[prestação de serviço\]',  
    description: 'Site para profissionais autônomos e freelancers',  
    icon: 'user',  
    sections: \['home', 'sobre-mim', 'servicos', 'portfolio', 'depoimentos', 'contato'\]  
  },  
  {  
    id: 'curso\_online',  
    title: 'Site para Curso Online',  
    subtitle: '\[landing page\]',   
    description: 'Landing page para vender cursos e capturar leads',  
    icon: 'graduation-cap',  
    sections: \['problema', 'solucao', 'beneficios', 'conteudo', 'instrutor', 'oferta'\]  
  }  
\];

SUB-ETAPA 2: DADOS DA EMPRESA Formulário completo:

interface ProjectData {  
  // Básico  
  projectName: string;  
  clientName: string;  
  siteType: string;  
    
  // Empresa  
  companyName: string;  
  segment: string;  
  location: string;  
  email: string;  
  whatsapp: string;  
    
  // Descrições (com botão "Gerar com IA")  
  businessDescription: string;  
  siteObjectives: string;  
}

CAMPOS COM IA:

* businessDescription: textarea \+ botão "Gerar com IA"  
* siteObjectives: textarea \+ botão "Gerar com IA"

DROPDOWN SEGMENT: \['Marketing Digital', 'Medicina e Saúde', 'Nutrição', 'Personal Trainer', 'Psicologia', 'Restaurante', 'Serviços Automotivos', 'Turismo', 'Veterinária e Pet Shop', 'Consultoria', 'Educação', 'Tecnologia', 'Outro'\]

VALIDAÇÕES:

* Todos campos obrigatórios exceto email  
* WhatsApp com máscara  
* Não pode criar projeto com nome duplicado

FUNCIONALIDADES IA (mock por enquanto):

* Simular loading de 2-3 segundos  
* Gerar texto fictício baseado no segmento escolhido  
* Feedback visual de carregamento

Ao finalizar, adiciona projeto ao estado global e redireciona para /projeto/\[id\]/briefing

\---

\#\# \*\*ETAPA 5: BRIEFING ESTRATÉGICO\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie a Etapa 1 do projeto: Briefing Estratégico.

LAYOUT:

┌─────────────────────────────────────────┐  
│ Header: Voltar | Projeto Name | Step 1/4│  
├─────────────────────────────────────────┤  
│ Progress Bar: ████████░░░░ (25%)        │  
├─────────────────────────────────────────┤  
│ Main Content: Formulário de Briefing    │  
├─────────────────────────────────────────┤  
│ Footer: \[Salvar\] \[Gerar com IA\] \[Próx\] │  
└─────────────────────────────────────────┘

CAMPOS DO BRIEFING:

interface Briefing {  
  siteObjective: string;      // O que o site deve alcançar  
  targetAudience: string;     // Quem vai usar o site    
  differentials: string;      // O que torna a empresa única  
  preferredColors: string;    // Paleta de cores preferida  
  visualStyle: string;        // Estilo e personalidade  
  features: string;           // Funcionalidades necessárias  
  references: string;         // Sites de inspiração  
}

COMPONENTES:

1. **Project Header**:

   * Botão voltar (← Dashboard)  
   * Nome do projeto \+ cliente  
   * Indicador de etapa (1/4)  
2. **Progress Bar**:

   * Barra visual mostrando 25% completo  
   * Labels das etapas: Briefing | Conteúdo | Template | Prompt  
3. **Briefing Form**:

   * Cada campo em um FormField component  
   * Labels descritivos e placeholders úteis  
   * Textareas com altura automática  
   * Validação em tempo real  
4. **AI Generation**:

   * Botão "Gerar Briefing Completo com IA"  
   * Loading state que preenche todos os campos  
   * Baseado nos dados da empresa (da criação)  
5. **Footer Actions**:

   * Botão "Salvar Rascunho" (secondary)  
   * Botão "Gerar com IA" (magic variant)  
   * Botão "Continuar" (primary) \- só ativo se válido

PLACEHOLDER EXAMPLES:

* siteObjective: "Ex: Gerar leads qualificados, apresentar serviços, aumentar credibilidade..."  
* targetAudience: "Ex: Empresas de médio porte, pessoas de 25-45 anos que buscam qualidade..."  
* differentials: "Ex: Atendimento personalizado, 15 anos de experiência, certificações..."

VALIDAÇÕES:

* Todos campos obrigatórios  
* Mínimo 50 caracteres por campo  
* Mostrar contador de caracteres

NAVEGAÇÃO:

* Salva automaticamente a cada alteração (debounce)  
* Pode voltar para dashboard  
* Só pode continuar se válido  
* Próxima tela: /projeto/\[id\]/conteudo

Mock da IA por enquanto com dados relevantes ao segmento da empresa.

\---

\#\# \*\*ETAPA 6: CONTEÚDO DAS SEÇÕES\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie a Etapa 2: Geração de Conteúdo das Seções.

LAYOUT:

┌─────────────────────────────────────────┐  
│ Header: Voltar | Projeto Name | Step 2/4│  
├─────────────────────────────────────────┤  
│ Progress Bar: ████████████░░ (50%)      │  
├─────────────────────────────────────────┤  
│ ┌─────────────┐ ┌─────────────────────┐  │  
│ │   ABAS      │ │    WIREFRAME        │  │  
│ │ ┌─────────┐ │ │                     │  │  
│ │ │  Home   │ │ │   \[Visual Preview\]  │  │  
│ │ ├─────────┤ │ │                     │  │  
│ │ │  Sobre  │ │ │                     │  │  
│ │ ├─────────┤ │ │                     │  │  
│ │ │Serviços │ │ │                     │  │  
│ │ └─────────┘ │ │                     │  │  
│ │ \[Gerar Tudo\]│ │                     │  │  
│ └─────────────┘ └─────────────────────┘  │  
├─────────────────────────────────────────┤  
│ Footer: \[Voltar\] \[Gerar Todas\] \[Próx\]  │  
└─────────────────────────────────────────┘

FUNCIONALIDADES:

1. **Seções Dinâmicas**: Baseadas no tipo de site escolhido na criação:

const SECTIONS\_BY\_TYPE \= {  
  corporativo: \[  
    { key: 'home', name: 'Home', description: 'Página inicial' },  
    { key: 'sobre', name: 'Sobre', description: 'História da empresa' },  
    { key: 'diferenciais', name: 'Diferenciais', description: 'Por que nos escolher' },  
    { key: 'servicos', name: 'Serviços', description: 'Serviços oferecidos' },  
    { key: 'depoimentos', name: 'Depoimentos', description: 'Cases de sucesso' },  
    { key: 'contato', name: 'Contato', description: 'Informações de contato' }  
  \],  
  servicos: \[  
    { key: 'home', name: 'Home', description: 'Apresentação pessoal' },  
    { key: 'sobre-mim', name: 'Sobre Mim', description: 'Background profissional' },  
    { key: 'servicos', name: 'Serviços', description: 'O que ofereço' },  
    { key: 'portfolio', name: 'Portfólio', description: 'Trabalhos realizados' },  
    { key: 'depoimentos', name: 'Depoimentos', description: 'Feedback de clientes' },  
    { key: 'contato', name: 'Contato', description: 'Vamos trabalhar juntos' }  
  \],  
  curso\_online: \[  
    { key: 'problema', name: 'Problema', description: 'Dor do público' },  
    { key: 'solucao', name: 'Solução', description: 'Como o curso resolve' },  
    { key: 'beneficios', name: 'Benefícios', description: 'O que vai conquistar' },  
    { key: 'conteudo', name: 'Conteúdo', description: 'Módulos do curso' },  
    { key: 'instrutor', name: 'Instrutor', description: 'Quem ensina' },  
    { key: 'oferta', name: 'Oferta', description: 'Preço e condições' }  
  \]  
};

2. **Editor por Abas**:

   * Lista vertical das seções à esquerda  
   * Aba ativa destacada  
   * Para cada seção:  
     * Título da seção  
     * Textarea para conteúdo  
     * Botão "Gerar com IA" individual  
     * Contador de caracteres  
     * Status: vazio | carregando | pronto  
3. **Wireframe Preview** (lado direito):

   * Simulação visual do site  
   * Mostra seções empilhadas  
   * Conteúdo real (não placeholder)  
   * Seção ativa destacada  
   * Toggle desktop/mobile  
4. **Geração de Conteúdo**:

   * Botão "Gerar Todas as Seções" (no topo)  
   * Geração individual por seção  
   * Loading states distintos  
   * Baseado no briefing \+ dados da empresa

WIREFRAME STRUCTURE:

\<div className="wireframe"\>  
  \<header\>  
    \<div className="logo"\>\[Logo\]\</div\>  
    \<nav\>\[Menu\]\</nav\>  
  \</header\>  
    
  {sections.map(section \=\> (  
    \<section   
      key={section.key}  
      className={activeSection \=== section.key ? 'highlighted' : ''}  
    \>  
      \<h2\>{section.name}\</h2\>  
      \<div className="content"\>  
        {content\[section.key\] || 'Conteúdo será gerado...'}  
      \</div\>  
    \</section\>  
  ))}  
    
  \<footer\>  
    \<div\>Contato: {project.whatsapp}\</div\>  
  \</footer\>  
\</div\>

VALIDAÇÕES:

* Pelo menos 4 seções devem ter conteúdo  
* Mínimo 100 caracteres por seção  
* Botão "Continuar" só ativo se válido

MOCK IA:

* Gerar conteúdo específico para cada tipo de seção  
* Usar dados reais da empresa  
* Loading de 3-5 segundos por seção

Próxima tela: /projeto/\[id\]/template

\---

\#\# \*\*ETAPA 7: TEMPLATE VISUAL\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie a Etapa 3: Template e Estrutura Visual.

LAYOUT:

┌─────────────────────────────────────────┐  
│ Header: Voltar | Projeto Name | Step 3/4│  
├─────────────────────────────────────────┤  
│ Progress Bar: ████████████████░ (75%)   │  
├─────────────────────────────────────────┤  
│ ┌─────────────┐ ┌─────────────────────┐  │  
│ │ TEMPLATE    │ │    PREVIEW          │  │  
│ │ SETTINGS    │ │                     │  │  
│ │             │ │   \[Site Preview\]    │  │  
│ │ Cores       │ │                     │  │  
│ │ Layout      │ │                     │  │  
│ │ Tipografia  │ │                     │  │  
│ │ Features    │ │                     │  │  
│ │             │ │                     │  │  
│ │ \[Gerar\]     │ │                     │  │  
│ └─────────────┘ └─────────────────────┘  │  
├─────────────────────────────────────────┤  
│ Footer: \[Voltar\] \[Gerar Template\] \[Próx\]│  
└─────────────────────────────────────────┘

CONFIGURAÇÕES DO TEMPLATE:

1. **Cores** (baseadas no briefing):

const COLOR\_SCHEMES \= {  
  azul\_corporativo: {  
    primary: '\#3B82F6',  
    secondary: '\#1E40AF',  
    accent: '\#F59E0B'  
  },  
  verde\_saude: {  
    primary: '\#10B981',  
    secondary: '\#047857',   
    accent: '\#F97316'  
  },  
  roxo\_criativo: {  
    primary: '\#8B5CF6',  
    secondary: '\#7C3AED',  
    accent: '\#F59E0B'  
  }  
  // ... mais esquemas  
};

2. **Layout Options**:

   * Header fixo: sim/não  
   * Sidebar: sim/não  
   * Footer style: simples/completo  
   * Seções: largura completa/container  
3. **Tipografia**:

   * Títulos: Serif/Sans-serif  
   * Corpo: Legível/Moderna  
   * Tamanhos: Pequeno/Médio/Grande  
4. **Features**:

   * WhatsApp flutuante: ✓  
   * Botão scroll to top: ✓  
   * Animações suaves: ✓  
   * Dark mode toggle: opcional  
   * Formulário contato: ✓  
   * Google Maps: ✓

PREVIEW EM TEMPO REAL:

* Mostrar site completo com:  
  * Cores aplicadas  
  * Layout escolhido  
  * Tipografia aplicada  
  * Conteúdo real das seções  
  * Features visuais ativas

GERAÇÃO DE TEMPLATE: Botão "Gerar Template Otimizado" que:

* Analisa o briefing  
* Considera o tipo de site  
* Sugere cores adequadas ao segmento  
* Define layout baseado no público-alvo  
* Escolhe tipografia apropriada

TEMPLATE JSON:

interface Template {  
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

VALIDAÇÃO:

* Template deve ser gerado  
* Cores devem estar definidas  
* Preview deve renderizar corretamente

Próxima tela: /projeto/\[id\]/prompt

\---

\#\# \*\*ETAPA 8: PROMPT FINAL\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Crie a Etapa 4 (Final): Geração do Prompt de Codificação.

LAYOUT:

┌─────────────────────────────────────────┐  
│ Header: Voltar | Projeto Name | Step 4/4│  
├─────────────────────────────────────────┤  
│ Progress Bar: ████████████████████ (100%)│  
├─────────────────────────────────────────┤  
│ ┌─────────────────────────────────────┐   │  
│ │        RESUMO DO PROJETO            │   │  
│ │ Nome: Pet Shop Doguinhu             │   │  
│ │ Tipo: Site Institucional            │   │  
│ │ Seções: 6 seções completas          │   │  
│ │ Status: ✓ Pronto para gerar         │   │  
│ └─────────────────────────────────────┘   │  
│                                           │  
│ ┌─────────────────────────────────────┐   │  
│ │         PROMPT DE CODIFICAÇÃO       │   │  
│ │ ┌─────────────────────────────────┐ │   │  
│ │ │ Crie um site institucional...   │ │   │  
│ │ │                                 │ │   │  
│ │ │ \[Prompt completo aqui\]          │ │   │  
│ │ │                                 │ │   │  
│ │ │                                 │ │   │  
│ │ └─────────────────────────────────┘ │   │  
│ │ 📝 2,847 caracteres                │   │  
│ │ \[Editar\] \[Copiar\] \[Baixar\]         │   │  
│ └─────────────────────────────────────┘   │  
├─────────────────────────────────────────┤  
│ Footer: \[Voltar\] \[Gerar Prompt\] \[Finalizar\]│  
└─────────────────────────────────────────┘

COMPONENTES:

1. **Resumo do Projeto**:

interface ProjectSummary {  
  projectName: string;  
  clientName: string;  
  companyName: string;  
  siteType: string;  
  sectionsCount: number;  
  allStepsComplete: boolean;  
  estimatedPages: number;  
}

2. **Prompt Display**:

   * Container escuro estilo código  
   * Syntax highlighting básico  
   * Scroll vertical se necessário  
   * Contador de caracteres em tempo real  
   * Fonte monospace  
3. **Ações do Prompt**:

   * **Editar**: Transforma em textarea editável  
   * **Copiar**: Copy to clipboard com feedback  
   * **Baixar**: Download como .txt  
   * **Regenerar**: Gera novo prompt

ESTRUTURA DO PROMPT FINAL:

const generatePrompt \= (project: Project) \=\> \`  
Crie um site ${project.siteType} completo para ${project.companyName} usando HTML, CSS e JavaScript.

📋 INFORMAÇÕES DA EMPRESA:  
\- Nome: ${project.companyName}  
\- Segmento: ${project.segment}  
\- Localização: ${project.location}  
\- WhatsApp: ${project.whatsapp}  
\- Email: ${project.email}  
\- Descrição: ${project.businessDescription}

🎯 BRIEFING ESTRATÉGICO:  
\- Objetivo: ${project.briefing.siteObjective}  
\- Público-alvo: ${project.briefing.targetAudience}  
\- Diferenciais: ${project.briefing.differentials}  
\- Estilo: ${project.briefing.visualStyle}

📄 CONTEÚDO DAS SEÇÕES:  
${project.sections.map(section \=\> \`  
${section.name.toUpperCase()}:  
${project.content\[section.key\]}  
\`).join('\\n')}

🎨 TEMPLATE E DESIGN:  
\- Cores: ${project.template.colors.primary} (primária), ${project.template.colors.secondary} (secundária)  
\- Layout: ${project.template.layout}  
\- Tipografia: ${project.template.typography}  
\- Features: ${project.template.features.join(', ')}

🔧 ESPECIFICAÇÕES TÉCNICAS:  
\- HTML5 semântico e acessível  
\- CSS responsivo (mobile-first)  
\- JavaScript vanilla para interações  
\- Integração WhatsApp: ${project.whatsapp}  
\- Formulário de contato funcional  
\- Otimização SEO básica  
\- Performance otimizada

✨ FUNCIONALIDADES OBRIGATÓRIAS:  
\- Botão WhatsApp flutuante  
\- Menu responsivo  
\- Animações suaves no scroll  
\- Formulário com validação  
\- Google Maps integrado  
\- Compatibilidade com todos navegadores

Crie um site completo, profissional e funcional.  
\`;

FUNCIONALIDADES:

4. **Geração Inteligente**:

   * Consolida TODOS os dados das 4 etapas  
   * Template específico por tipo de site  
   * Instruções técnicas detalhadas  
   * Conteúdo personalizado incluído  
5. **Validações Finais**:

   * Todas etapas devem estar completas  
   * Prompt deve ter mínimo 2000 caracteres  
   * Todos dados obrigatórios incluídos  
6. **Copy to Clipboard**:

   * Feedback visual de sucesso  
   * Toast notification "Prompt copiado\!"  
   * Funciona em todos navegadores  
7. **Download Feature**:

   * Arquivo .txt com nome: "prompt-\[projeto-nome\].txt"  
   * Inclui metadata no cabeçalho  
   * Data de geração  
8. **Finalização**:

   * Botão "Finalizar Projeto"  
   * Marca projeto como "concluído"  
   * Redireciona para dashboard  
   * Toast de sucesso

STATUS DO PROJETO: Ao finalizar, atualiza projeto para:

* status: 'concluido'  
* completedAt: new Date()  
* promptGenerated: true

Este é o grand finale\! O usuário deve sair com a sensação de "WOW, funcionou perfeitamente\!"

\---

\#\# \*\*ETAPA 9: NAVEGAÇÃO E VALIDAÇÕES\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Adicione navegação fluida e validações robustas ao sistema.

NAVEGAÇÃO ENTRE ETAPAS:

1. **URL Structure**:

   * /dashboard (lista projetos)  
   * /projeto/\[id\]/briefing (etapa 1\)  
   * /projeto/\[id\]/conteudo (etapa 2\)  
   * /projeto/\[id\]/template (etapa 3\)  
   * /projeto/\[id\]/prompt (etapa 4\)  
2. **Project Header** (em todas etapas):

\<ProjectHeader\>  
  \<BackButton onClick={() \=\> router.push('/dashboard')} /\>  
  \<ProjectInfo\>  
    \<ProjectName\>{project.name}\</ProjectName\>  
    \<ClientName\>{project.clientName}\</ClientName\>  
  \</ProjectInfo\>  
  \<StepIndicator current={currentStep} total={4} /\>  
\</ProjectHeader\>

3. **Progress Bar Global**:

   * Etapa 1: 25% (azul)  
   * Etapa 2: 50% (azul)  
   * Etapa 3: 75% (azul)  
   * Etapa 4: 100% (verde)  
4. **Footer Navigation**:

\<ProjectFooter\>  
  \<Button   
    variant="secondary"   
    onClick={goToPreviousStep}  
    disabled={isFirstStep}  
  \>  
    ← Voltar  
  \</Button\>  
    
  \<Button  
    onClick={saveProgress}  
    variant="ghost"  
    loading={saving}  
  \>  
    {saving ? 'Salvando...' : 'Salvo automaticamente'}  
  \</Button\>  
    
  \<Button  
    variant="primary"  
    onClick={goToNextStep}  
    disabled={\!canAdvanceToNext}  
  \>  
    {isLastStep ? 'Finalizar' : 'Continuar →'}  
  \</Button\>  
\</ProjectFooter\>

VALIDAÇÕES POR ETAPA:

const validateStep \= (step: number, data: any): ValidationResult \=\> {  
  const errors: string\[\] \= \[\];  
    
  switch (step) {  
    case 1: // Briefing  
      if (\!data.siteObjective || data.siteObjective.length \< 50\) {  
        errors.push('Objetivo do site deve ter pelo menos 50 caracteres');  
      }  
      if (\!data.targetAudience || data.targetAudience.length \< 50\) {  
        errors.push('Público-alvo deve ser bem detalhado');  
      }  
      if (\!data.differentials || data.differentials.length \< 30\) {  
        errors.push('Descreva pelo menos 2-3 diferenciais');  
      }  
      break;  
        
    case 2: // Conteúdo  
      const sectionsWithContent \= Object.values(data.content).filter(Boolean);  
      if (sectionsWithContent.length \< 4\) {  
        errors.push('Pelo menos 4 seções devem ter conteúdo');  
      }  
      // Validar mínimo de caracteres por seção  
      break;  
        
    case 3: // Template  
      if (\!data.template || \!data.template.colors) {  
        errors.push('Template deve ser configurado');  
      }  
      break;  
        
    case 4: // Prompt  
      if (\!data.prompt || data.prompt.length \< 2000\) {  
        errors.push('Prompt deve ser gerado');  
      }  
      break;  
  }  
    
  return {  
    isValid: errors.length \=== 0,  
    errors,  
    canAdvance: errors.length \=== 0  
  };  
};

AUTO-SAVE:

* Salva automaticamente a cada alteração (debounce 2s)  
* Indicador visual de "salvando..." / "salvo"  
* Recupera dados se usuário sair e voltar

PROTEÇÃO DE ROTAS:

* Não pode acessar etapa se anterior não está completa  
* Redirect automático para etapa atual do projeto  
* 404 se projeto não existe ou não é do usuário

FEEDBACK VISUAL:

* Loading states em todas operações  
* Toasts para ações importantes  
* Confirmação antes de sair sem salvar  
* Highlight de campos com erro

BREADCRUMBS: Dashboard \> Projeto \> \[Etapa Atual\]

Implemente estas validações e navegação mantendo UX fluida.

\---

\#\# \*\*ETAPA 10: POLIMENTOS FINAIS\*\*

\#\#\# \*\*Prompt para Replit:\*\*

Adicione polimentos finais para uma experiência premium.

MELHORIAS UX:

1. **Animações Suaves**:

   * Transições entre etapas (slide)  
   * Hover effects nos cards  
   * Loading skeletons  
   * Fade in/out para modais  
   * Progress bar animada  
2. **Estados Vazios**:

   * Dashboard sem projetos (ilustração \+ CTA)  
   * Seções sem conteúdo (ícone \+ texto motivacional)  
   * Erro de conexão (retry button)  
3. **Feedback Aprimorado**:

// Toasts para ações  
const showToast \= (type: 'success' | 'error' | 'warning', message: string) \=\> {  
  // Implementar sistema de toast  
};

// Exemplos:  
\- "Projeto criado com sucesso\!" (verde)  
\- "Briefing salvo automaticamente" (azul)  
\- "Prompt copiado para área de transferência\!" (verde)  
\- "Erro ao gerar conteúdo. Tente novamente." (vermelho)

4. **Atalhos de Teclado**:

   * Ctrl+S: Salvar  
   * ESC: Fechar modal  
   * Enter: Próxima etapa (se válido)  
   * Ctrl+G: Gerar com IA  
5. **Responsividade Perfeita**:

   * Mobile: Navigation drawer  
   * Tablet: Layout adaptado  
   * Desktop: Layout completo  
   * Testes em diferentes resoluções  
6. **Performance**:

   * Lazy loading de componentes  
   * Memoização de components pesados  
   * Debounce em inputs  
   * Compression de imagens  
7. **Acessibilidade**:

   * ARIA labels adequados  
   * Navegação por teclado  
   * Contrast ratio adequado  
   * Screen reader friendly  
8. **Dark Mode** (opcional):

   * Toggle no header  
   * Persistir preferência  
   * Cores adaptadas

FEATURES EXTRAS:

9. **Duplicar Projeto**:

   * Botão no project card  
   * Copia todos os dados  
   * Abre para edição  
10. **Histórico de Versões**:

    * Salvar versões do prompt  
    * Comparar versões  
    * Restaurar versão anterior  
11. **Templates Pré-definidos**:

    * Templates por segmento  
    * "Usar template de Restaurante"  
    * Acelera criação  
12. **Export Avançado**:

    * PDF com especificações  
    * JSON com dados estruturados  
    * Compartilhamento via link

COMPONENT LIBRARY: Organizar todos componentes em um design system:

// components/ui/index.ts  
export { Button } from './Button';  
export { Input } from './Input';  
export { Card } from './Card';  
export { Toast } from './Toast';  
export { Modal } from './Modal';  
export { Skeleton } from './Skeleton';  
// ... todos componentes

ERROR BOUNDARIES:

* Capturar erros JS  
* Fallback UI elegante  
* Log de erros para debug

LOADING STATES:

* Skeleton screens  
* Progressive loading  
* Spinners contextuais

META TAGS:

* SEO otimizado  
* Open Graph  
* Twitter Cards

Foque na experiência premium e detalhes que fazem a diferença\!

\---

\#\# \*\*📋 RESUMO FINAL\*\*

\#\#\# \*\*Ordem de Desenvolvimento:\*\*  
1\. ✅ Estrutura base (1 dia)  
2\. ✅ Autenticação (1 dia)    
3\. ✅ Dashboard (1 dia)  
4\. ✅ Criação projeto (1 dia)  
5\. ✅ Briefing (2 dias)  
6\. ✅ Conteúdo (2 dias)  
7\. ✅ Template (2 dias)  
8\. ✅ Prompt final (1 dia)  
9\. ✅ Navegação (1 dia)  
10\. ✅ Polimentos (1 dia)

\#\#\# \*\*Resultado Final:\*\*  
\- Sistema completo e funcional  
\- UX profissional  
\- Componentização extrema  
\- Pronto para produção  
\- Escalável e manutenível

\*\*Cada prompt é independente e pode ser executado em sequência. Comece pela Etapa 1 e avance progressivamente\!\*\* 🚀

