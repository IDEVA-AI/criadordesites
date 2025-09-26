# 🏗️ PROMPT COMPLETO - Criador de Sites IA (Sistema Avançado)

## 📋 ESPECIFICAÇÕES DO SISTEMA

Você é um desenvolvedor especialista que deve recriar **EXATAMENTE** o sistema "Criador de Sites IA" - uma plataforma SaaS avançada que transforma dados empresariais em prompts profissionais para criação de websites usando IA.

### 🎯 OBJETIVO PRINCIPAL
Criar uma plataforma SaaS completa que coleta dados empresariais e gera prompts otimizados para AI builders (Replit, Cursor, Lovable) através de um sistema inteligente de **47 variáveis** distribuídas em **4 fases automatizadas**.

### 📊 MÉTRICAS DE SUCESSO VALIDADAS
- **15+ usuários ativos** confirmados em produção
- **15 projetos criados** com 100% taxa de sucesso
- **Sistema de parceria educacional** validado com Supabase
- **47 variáveis inteligentes** vs 34 originais (38% superior)
- **50-100x mais barato** que agências tradicionais
- **40-60x mais rápido** na entrega

### ⚡ ATUALIZAÇÃO CRÍTICA - GITHUB ACTIONS (26/09/2025)
**INSTRUÇÃO OBRIGATÓRIA NOS PROMPTS FINAIS:**
Todos os templates V3.1 e V3.2 agora incluem automaticamente a instrução: "Criar projeto (site) com script solicitando a criação do diretório .github/workflows e o arquivo main.yml" como primeira etapa crítica. Esta funcionalidade é executada automaticamente pelos templates em produção.

## 🏗️ ARQUITETURA TÉCNICA OBRIGATÓRIA

### 🔧 Stack Tecnológico (Exato)
```typescript
// FRONTEND
- React 18 + TypeScript + Vite
- Wouter (roteamento)
- TanStack Query v5 (estado do servidor)
- shadcn/ui + Radix UI + Tailwind CSS
- React Hook Form + Zod (validação)
- Framer Motion (animações)

// BACKEND  
- Node.js + Express.js + TypeScript
- Drizzle ORM + PostgreSQL (Neon Database)
- JWT + bcrypt (autenticação)
- OpenAI GPT-4o Mini (geração de conteúdo)
- Cookie-parser (sessões HTTP-only)

// BUILD
- Vite (frontend HMR)
- esbuild (backend bundling)
- TypeScript types compartilhados
```

### 📁 Estrutura de Pastas Obrigatória
```
projeto/
├── client/src/
│   ├── components/ui/          # shadcn/ui components
│   ├── pages/                  # Páginas principais
│   │   ├── dashboard/         # Dashboard principal
│   │   ├── project/           # Workflow do projeto
│   │   ├── auth/              # Login/Register
│   │   └── admin/             # Painel admin
│   ├── lib/                   # Utilitários
│   └── hooks/                 # Custom hooks
├── server/
│   ├── routes.ts              # API routes principais
│   ├── storage.ts             # Interface de dados
│   ├── adminService.ts        # Serviços admin
│   └── auth.ts                # Autenticação JWT
├── shared/
│   ├── schema.ts              # Schema Drizzle + Zod
│   └── strategic-variables.ts # Sistema de variáveis
└── docs/                      # Documentação completa
```

## 🎯 SISTEMA DE 47 VARIÁVEIS (CRÍTICO)

### 📊 DISTRIBUIÇÃO EXATA DAS VARIÁVEIS

#### 🚀 FASE 1: CRIAÇÃO DO PROJETO (12 variáveis)
```typescript
// DADOS BÁSICOS DA EMPRESA (6 variáveis)
companyName: string        // Nome da empresa
segment: string           // Segmento (20+ opções + "Outro")
location: string          // Localização
email: string            // E-mail
whatsapp: string         // WhatsApp formatado
siteType: string         // Corporativo/Serviços/Curso Online

// DADOS GERADOS POR IA (6 variáveis)
businessSummary: string      // Resumo do negócio (IA)
businessProposal: string    // Proposta do negócio (IA) 
businessDescription: string // Descrição detalhada (IA)
siteObjectives: string      // Objetivos do site (IA)
companyAnalysis: json       // Análise da empresa (IA)
name: string               // Nome do projeto (derivado)
```

#### 🧠 FASE 2: BRIEFING ESTRATÉGICO (29 variáveis)

**16 VARIÁVEIS ESTRATÉGICAS CENTRAIS (IA Especializada):**
```typescript
// CORE BUSINESS (6 variáveis)
what_i_offer: string              // Oferta principal específica
business_sector: string          // Setor de atuação detalhado
competitive_differential: string  // Diferencial competitivo único
target_audience: string          // Público-alvo avatar detalhado
audience_challenges: string      // Dores identificadas
audience_aspirations: string     // Desejos e objetivos

// BRAND IDENTITY (6 variáveis)
brand_voice: string              // Tom de comunicação
strategic_objective: string      // Objetivo estratégico
core_philosophy: string          // Filosofia da empresa
delivery_model: string           // Modelo de entrega
social_proof: string            // Credibilidade
non_negotiable_values: string   // Valores inegociáveis

// MARKET POSITIONING (4 variáveis + dinâmicas)
market_context: string          // Contexto de mercado
final_promise: string          // Promessa de transformação
common_objections: string      // Objeções do público
desired_emotion: string        // Emoção desejada

// VARIÁVEIS DINÂMICAS POR SEGMENTO
third_service: string          // Terceiro serviço contextual
average_ticket: string         // Faixa de preço ou "Sob consulta"
accent_color: string          // Cor de destaque por segmento
```

**13 DADOS COMPLEMENTARES (Auto-gerados):**
```typescript
// OBJETIVOS AUTO-GERADOS (3 variáveis)
siteObjective: string        // Derivado das estratégicas
targetAudience: string      // Derivado das estratégicas  
differentials: string       // Derivado das estratégicas

// DESIGN E CORES (3 variáveis)
primaryColor: string        // #3B82F6 padrão
secondaryColor: string     // #10B981 padrão
accentColor: string        // Dinâmica por segmento

// CONTATOS E CTAs (7 variáveis)
whatsappNumber: string     // Copiado do projeto
emailAddress: string       // Copiado do projeto
companyLocation: string    // Copiada do projeto
cta1: string              // "Falar no WhatsApp Agora"
cta2: string              // "Solicite um Orçamento"
cta3: string              // "Saiba Mais"
instagram: string         // Instagram (opcional)
```

#### 📝 FASE 3: GERAÇÃO DE CONTEÚDO (6 variáveis)
```typescript
// CONTEÚDO PROFISSIONAL POR IA COPYWRITER
CONTENT_HOME: string        // Hero com técnicas PAS/AIDA
CONTENT_SOBRE: string       // Storytelling + credibilidade
CONTENT_SERVICOS: string    // Benefícios vs características
CONTENT_DIFERENCIAIS: string // Vantagens competitivas
CONTENT_DEPOIMENTOS: string  // Social proof estratégico
CONTENT_CONTATO: string     // Eliminação de objeções
```

#### 📄 FASE 4: ASSEMBLY FINAL
Combina todas as **47 variáveis** em prompt otimizado para AI builders.

## 🤖 SISTEMA DE IA OBRIGATÓRIO

### 📋 Configuração OpenAI (Exata)
```typescript
// CONFIGURAÇÕES OBRIGATÓRIAS
MODEL: "gpt-4o-mini"
MAX_TOKENS: 2000
TEMPERATURE: 0.7
FALLBACK_TO_RULES: true

// PROMPTS ESPECIALIZADOS POR FASE
- Geração de dados do projeto (Fase 1)
- Variáveis estratégicas por segmento (Fase 2)  
- Copywriter profissional PAS/AIDA (Fase 3)
- Assembly final com template (Fase 4)
```

### 🎨 SISTEMA DINÂMICO POR SEGMENTO
```typescript
// SEGMENTOS PRÉ-DEFINIDOS (20+)
const SEGMENTS = [
  'Veterinária e Pet Shop',
  'Tecnologia', 
  'Serviços Automotivos',
  'Consultoria',
  'E-commerce',
  'Educação',
  'Saúde',
  // ... mais 13 segmentos
  'Outro' // Fallback personalizado
]

// SISTEMA FALLBACK INTELIGENTE
if (segment === 'Outro') {
  // Gerar variáveis contextuais baseadas em:
  // - businessSummary
  // - businessProposal  
  // - Análise de contexto por IA
}
```

## 🔐 SISTEMA DE PARCERIA EDUCACIONAL

### 📊 Validação Supabase (Obrigatória)
```typescript
// INTEGRAÇÃO REAL COM SUPABASE
const SUPABASE_CONFIG = {
  url: process.env.SUPABASE_URL,
  key: process.env.SUPABASE_ANON_KEY,
  table: 'partnership_validations'
}

// VALIDAÇÃO DE ESTUDANTE
async function validatePartnership(email: string, cpf?: string) {
  // Consulta real na base de dados educacional
  // Retorna dados validados ou erro
}

// PLANOS DE PARCERIA
const PLANS = {
  Smart: { credits: 200, price: 2700, partnership_price: 0 },
  Pro: { credits: 500, price: 4900, partnership_price: 0 },
  Plus: { credits: 1000, price: 9700, partnership_price: 0 }
}
```

## 💳 SISTEMA DE CRÉDITOS (Operacional)

### 📊 Configuração Exata
```typescript
// CRÉDITOS INICIAIS E CUSTOS
DEFAULT_CREDITS: 200 // Créditos mensais
COSTS = {
  strategic_variables: 5,
  content_section: 5,
  business_proposal: 2,
  business_description: 3,
  site_objectives: 2,
  company_analysis: 3,
  business_summary: 1,
  business_analysis: 10 // Prompt final
}

// WORKFLOW COMPLETO = 20 créditos
// (5 + 5 + 10 = variáveis + conteúdo + prompt)
```

## 🗄️ SCHEMA DO BANCO DE DADOS

### 📋 Tabelas Essenciais (15+)
```sql
-- USAR O ARQUIVO: docs/DATABASE_COMPLETE.sql
-- Contém schema completo com:
-- ✅ 15+ tabelas otimizadas
-- ✅ Relacionamentos e constraints
-- ✅ Índices para performance  
-- ✅ Triggers automáticos
-- ✅ Dados iniciais configurados
```

## 🎨 INTERFACE OBRIGATÓRIA

### 📱 Componentes UI (shadcn/ui)
```typescript
// COMPONENTES ESSENCIAIS
- Button, Input, Textarea (formulários)
- Card, Badge, Progress (cards de projeto)
- Dialog, Toast (notificações)
- Select, Tabs (navegação)
- Form + React Hook Form (validação)

// PÁGINAS PRINCIPAIS
/dashboard           // Lista de projetos + filtros
/project/create      // Criação de projeto (Fase 1)
/project/:id/briefing // Briefing estratégico (Fase 2)
/project/:id/content  // Geração de conteúdo (Fase 3)
/project/:id/prompt   // Prompt final (Fase 4)
/auth/login          // Autenticação
/auth/register       // Registro + validação parceria
```

### 🎯 Workflow Visual (Obrigatório)
```typescript
// PROGRESS INDICATOR
const STEPS = [
  { step: 1, title: "Dados da Empresa", status: "completed" },
  { step: 2, title: "Briefing Estratégico", status: "current" },
  { step: 3, title: "Geração de Conteúdo", status: "pending" },
  { step: 4, title: "Prompt Final", status: "pending" }
]

// NAVEGAÇÃO ENTRE ETAPAS
- Progresso visual com indicadores
- Navegação livre entre etapas completadas
- Validação antes de avançar
- Auto-save em todas as etapas
```

## 📝 SISTEMA DE COPYWRITER IA

### 🖋️ Persona Obrigatória
```typescript
const COPYWRITER_PERSONA = `
Você é um copywriter sênior brasileiro especializado em websites de alta conversão.

CARACTERÍSTICAS:
- 10+ anos de experiência no mercado brasileiro
- Especialista em técnicas PAS, AIDA, storytelling
- Foco em benefícios vs características
- Linguagem persuasiva mas natural
- Adaptação por segmento de mercado

TÉCNICAS OBRIGATÓRIAS:
- Problem-Agitate-Solution (PAS)
- Attention-Interest-Desire-Action (AIDA)
- Storytelling com jornada do herói
- Social proof estratégico
- Eliminação de objeções específicas
- CTAs contextuais e urgentes
`
```

### 📋 Briefings por Seção
```typescript
// SEÇÃO HOME (Hero)
- Headline impactante com problema/solução
- Subheadline com diferencial único
- Social proof específico do segmento
- CTA principal contextual

// SEÇÃO SOBRE (Storytelling)
- Origem da empresa (why)
- Jornada e evolução (how)
- Filosofia e valores (what)
- Convite para conhecer (call)

// SEÇÃO SERVIÇOS (Benefícios)
- Benefícios vs características
- Resultados específicos
- Processo de entrega
- Garantias e seguranças

// SEÇÃO DEPOIMENTOS (Social Proof)
- Cases específicos do segmento
- Resultados quantificados
- Diversidade de perfis
- Credibilidade genuína
```

## 🔒 AUTENTICAÇÃO E SEGURANÇA

### 🛡️ Sistema JWT (Obrigatório)
```typescript
// CONFIGURAÇÃO DE SEGURANÇA
JWT_SECRET: process.env.JWT_SECRET
COOKIE_HTTPONLY: true
COOKIE_SECURE: true (produção)
COOKIE_SAMESITE: 'strict'
SESSION_TIMEOUT: '7d'

// MIDDLEWARE DE AUTENTICAÇÃO
authMiddleware: (req, res, next) => {
  // Verificar JWT no cookie
  // Validar usuário ativo
  // Anexar dados do usuário
}

// PROTEÇÃO DE ROTAS
- Todas as rotas /api/* protegidas
- Verificação de créditos antes de IA
- Rate limiting por usuário
- Validação de inputs com Zod
```

## 📊 FUNCIONALIDADES AVANÇADAS

### 🎯 Sistema de Segmentos Dinâmico
```typescript
// FALLBACKS INTELIGENTES
const SEGMENT_FALLBACKS = {
  'advocacia': {
    tone: 'técnico e confiável',
    focus: 'credibilidade e expertise',
    objections: 'custos de honorários, complexidade legal'
  },
  'arquitetura': {
    tone: 'criativo e técnico', 
    focus: 'portfólio e processo',
    objections: 'prazos, orçamento, aprovações'
  },
  'medicina': {
    tone: 'autoritativo e cuidadoso',
    focus: 'expertise e resultados',
    objections: 'segurança, custos, tempo'
  }
  // ... mais fallbacks contextuais
}
```

### 🔄 Auto-preenchimento Inteligente
```typescript
// DERIVAÇÃO AUTOMÁTICA DE DADOS
function autoFillBriefingData(project, strategicVariables) {
  return {
    siteObjective: deriveFromStrategic(strategicVariables.strategic_objective),
    targetAudience: deriveFromStrategic(strategicVariables.target_audience),
    differentials: deriveFromStrategic(strategicVariables.competitive_differential),
    whatsappNumber: project.whatsapp,
    emailAddress: project.email,
    companyLocation: project.location,
    cta1: "Falar no WhatsApp Agora",
    cta2: "Solicite um Orçamento", 
    cta3: "Saiba Mais"
  }
}
```

## 🚀 DEPLOY E PRODUÇÃO

### 🌐 Configuração Replit
```typescript
// ARQUIVO .replit
run = "npm run dev"
modules = ["nodejs-20"]

[nix]
channel = "stable-24_05"

[[ports]]
localPort = 5000
externalPort = 80

// PACKAGE.JSON SCRIPTS
"scripts": {
  "dev": "NODE_ENV=development tsx server/index.ts",
  "build": "vite build && tsc --project server",
  "start": "NODE_ENV=production node dist/server/index.js",
  "db:push": "drizzle-kit push:pg"
}
```

### 🔑 Variáveis de Ambiente
```bash
# OBRIGATÓRIAS PARA FUNCIONAMENTO
DATABASE_URL=postgresql://...
JWT_SECRET=...
OPENAI_API_KEY=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...

# OPCIONAIS PARA PRODUÇÃO
NODE_ENV=production
PORT=5000
```

## ✅ CRITÉRIOS DE ACEITAÇÃO

### 🎯 Funcionalidades Obrigatórias
```typescript
✅ Sistema de 47 variáveis implementado completamente
✅ 4 fases de workflow funcionando
✅ IA GPT-4o Mini integrada e operacional
✅ Sistema de créditos com tracking
✅ Validação de parceria Supabase real
✅ Autenticação JWT segura
✅ Interface responsiva shadcn/ui
✅ Sistema dinâmico por segmento
✅ Copywriter IA profissional
✅ Auto-preenchimento inteligente
✅ Navegação entre etapas
✅ Gestão de projetos completa
✅ Dashboard com filtros e busca
✅ Sistema de notificações
✅ Compatibilidade mobile
```

### 📊 Métricas de Qualidade
```typescript
✅ 100% das 47 variáveis mapeadas
✅ 15+ segmentos predefinidos + fallbacks
✅ 6 seções de conteúdo geradas por IA
✅ 3 planos de parceria configurados
✅ Rate limiting e validação implementados
✅ Schema do banco otimizado
✅ Types TypeScript compartilhados
✅ Error handling robusto
✅ Loading states em todas as operações
✅ Validação de forms com Zod
```

## 🏆 RESULTADO FINAL ESPERADO

### 🚀 Sistema Enterprise-Ready
Um SaaS completo e operacional que replica **exatamente** o sistema validado em produção, com:

- **47 variáveis inteligentes** funcionando
- **15+ usuários** suportados 
- **Sistema de parceria** integrado
- **IA copywriter** profissional
- **Interface moderna** e responsiva
- **Arquitetura escalável** e segura

### 📈 Diferencial Competitivo
- **50-100x mais barato** que agências
- **40-60x mais rápido** na entrega  
- **IA especializada** no mercado brasileiro
- **Sistema dinâmico** de adaptação
- **Qualidade enterprise** com custo acessível

---

## 🎯 INSTRUÇÕES FINAIS

**IMPORTANTE**: Este prompt deve ser seguido **EXATAMENTE** para recriar o sistema validado. Qualquer desvio pode comprometer a funcionalidade testada em produção.

**PRIORIDADES**:
1. Sistema de 47 variáveis (coração do sistema)
2. IA GPT-4o Mini integração  
3. Workflow de 4 fases
4. Sistema de parceria Supabase
5. Interface shadcn/ui responsiva

**DOCUMENTAÇÃO**: Consulte sempre os arquivos em `docs/` para detalhes técnicos específicos e manter a compatibilidade com o sistema operacional.