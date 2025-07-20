# 🗺️ MAPA COMPLETO DO SISTEMA - CRIADOR DE SITES IA

## 📋 VISÃO GERAL
Sistema SaaS que coleta dados empresariais e gera prompts perfeitos para criação de sites profissionais usando ferramentas de IA (Replit, Cursor, Lovable).

---

## 🏗️ ARQUITETURA GERAL

```
┌─────────────────────────────────────────────────────────────────┐
│                    CRIADOR DE SITES IA                         │
│                                                                 │
│  Frontend (React + TypeScript)    Backend (Express + Node.js)  │
│  ┌─────────────────────────┐     ┌─────────────────────────┐   │
│  │  • Vite Build System    │────▶│  • Express.js Server   │   │
│  │  • Tailwind CSS         │     │  • TypeScript Runtime  │   │
│  │  • shadcn/ui Components │     │  • JWT Authentication  │   │
│  │  • React Query State    │     │  • Drizzle ORM         │   │
│  │  • Wouter Routing       │     │  • API Routes          │   │
│  └─────────────────────────┘     └─────────────────────────┘   │
│              │                              │                  │
│              └──────────────┬───────────────┘                  │
│                             │                                  │
│                   ┌─────────▼──────────┐                      │
│                   │  PostgreSQL (Neon) │                      │
│                   │  • alunos          │                      │
│                   │  • projects        │                      │
│                   │  • briefings       │                      │
│                   │  • contentSections │                      │
│                   │  • templates       │                      │
│                   │  • prompts         │                      │
│                   └────────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 SISTEMA DE AUTENTICAÇÃO

### Fluxo de Login/Registro
```
Usuario ──► Login/Register ──► JWT Token ──► HTTP Cookie ──► Database
   │              │               │             │             │
   │              │               │             │             │
   ▼              ▼               ▼             ▼             ▼
Interface    Validation     Token Creation  Secure Storage  alunos
  Form        (Zod)         (jsonwebtoken)   (httpOnly)     Table
```

### Estrutura de Autenticação
- **Tabela**: `alunos` (id, email, password, name)
- **Criptografia**: BCrypt para senhas
- **Tokens**: JWT com expiração de 7 dias
- **Storage**: HTTP-only cookies
- **Middleware**: Verificação automática em rotas protegidas

---

## 📊 MODELO DE DADOS

### Relacionamentos das Tabelas
```
alunos (1) ──► (N) projects ──► (1) briefings
                    │
                    ├──► (N) contentSections
                    │
                    ├──► (1) templates  
                    │
                    └──► (1) prompts
```

### Esquema Detalhado
```sql
-- Usuários do sistema
alunos {
  id: SERIAL PRIMARY KEY
  email: VARCHAR UNIQUE NOT NULL
  password: VARCHAR NOT NULL (BCrypt)
  name: VARCHAR NOT NULL
  createdAt, updatedAt: TIMESTAMP
}

-- Projetos principais
projects {
  id: SERIAL PRIMARY KEY
  alunoId: INTEGER → alunos.id
  name, clientName, companyName: VARCHAR
  siteType: 'corporativo' | 'servicos' | 'curso_online'
  segment, location, email, whatsapp: VARCHAR
  businessDescription, siteObjectives: TEXT
  status: 'briefing' | 'conteudo' | 'template' | 'prompt' | 'concluido'
  currentStep: 1 | 2 | 3 | 4
  createdAt, updatedAt, completedAt: TIMESTAMP
}

-- Briefing estratégico (Passo 1)
briefings {
  id: SERIAL PRIMARY KEY
  projectId: INTEGER → projects.id
  differentials, targetAudience: TEXT
  mainObjectives, designPreferences: TEXT
  createdAt, updatedAt: TIMESTAMP
}

-- Seções de conteúdo (Passo 2)
contentSections {
  id: SERIAL PRIMARY KEY
  projectId: INTEGER → projects.id
  sectionKey: VARCHAR ('hero', 'about', 'services', etc.)
  sectionName: VARCHAR
  content: TEXT
  createdAt, updatedAt: TIMESTAMP
}

-- Templates visuais (Passo 3)
templates {
  id: SERIAL PRIMARY KEY
  projectId: INTEGER → projects.id
  templateType, colorScheme, layout: VARCHAR
  designNotes: TEXT
  createdAt, updatedAt: TIMESTAMP
}

-- Prompts finais (Passo 4)
prompts {
  id: SERIAL PRIMARY KEY
  projectId: INTEGER → projects.id
  finalPrompt: TEXT
  aiTool: VARCHAR
  createdAt: TIMESTAMP
}
```

---

## 🔄 FLUXO DO WORKFLOW (4 ETAPAS)

### Etapa 1: Strategic Briefing
```
Login ──► Dashboard ──► Criar Projeto ──► Briefing
  │           │             │              │
  │           │             │              ▼
  │           │             │         ┌─────────────┐
  │           │             │         │ Dados Base │
  │           │             │         │ • Nome      │
  │           │             │         │ • Segmento  │
  │           │             │         │ • Tipo Site │
  │           │             │         │ • WhatsApp  │
  │           │             │         └─────────────┘
  │           │             │              │
  │           │             │              ▼
  │           │             │         [Salvar no DB]
  │           │             │              │
  │           │             │              ▼
  │           │             │          Auto-advance
  │           │             │              │
  │           │             └──────────────▼
  │           │                      Etapa 2: Conteúdo
  │           │
  │           ▼
  │     ┌──────────────┐
  │     │ Lista de     │
  │     │ Projetos     │
  │     │ • Status     │
  │     │ • Progresso  │
  │     │ • Ações      │
  │     └──────────────┘
  │
  ▼
┌─────────────────┐
│ Landing Page    │
│ • Hero Section  │
│ • Features      │
│ • CTA Login     │
└─────────────────┘
```

### Etapa 2: Content Generation
```
Briefing Data ──► AI Generation ──► Content Sections ──► Template
     │                 │                  │                │
     ▼                 ▼                  ▼                ▼
┌──────────┐    ┌─────────────┐    ┌──────────────┐  ┌─────────┐
│ Company  │    │ Segment-    │    │ • Hero       │  │ Visual  │
│ Context  │────│ Specific    │────│ • About      │──│ Preview │
│ • Name   │    │ Content     │    │ • Services   │  │ • Mobile│
│ • Type   │    │ Templates   │    │ • Contact    │  │ • Desktop│
│ • Segment│    │ (10+ types) │    │ • WhatsApp   │  │ • Responsive│
└──────────┘    └─────────────┘    └──────────────┘  └─────────┘
                       │                  │
                       ▼                  ▼
                ┌─────────────┐    ┌──────────────┐
                │ AI Prompts  │    │ Content      │
                │ • Strategic │    │ Validation   │
                │ • Branded   │    │ Min 100 chars│
                │ • CTA Focus │    │ Min 4 sections│
                └─────────────┘    └──────────────┘
```

### Etapa 3: Visual Template
```
Content Data ──► Template Selection ──► Design Configuration ──► Prompt
     │                 │                        │                  │
     ▼                 ▼                        ▼                  ▼
┌──────────┐    ┌─────────────┐         ┌──────────────┐    ┌──────────┐
│ Section  │    │ Templates   │         │ • Color      │    │ Final    │
│ Content  │────│ • Modern    │─────────│ • Layout     │────│ AI-Ready │
│ • Hero   │    │ • Classic   │         │ • Typography │    │ Prompt   │
│ • About  │    │ • Minimal   │         │ • Components │    │ • 80-120 │
│ • Services│   │ • Corporate │         │ • Responsive │    │   words  │
└──────────┘    └─────────────┘         └──────────────┘    └──────────┘
```

### Etapa 4: Final Prompt
```
All Data ──► Prompt Generation ──► Copy/Download ──► External AI Tools
    │              │                    │                    │
    ▼              ▼                    ▼                    ▼
┌─────────┐  ┌─────────────┐      ┌─────────────┐     ┌──────────────┐
│ Company │  │ Structured  │      │ User Actions│     │ • Replit     │
│ Briefing│──│ Prompt      │──────│ • Copy      │─────│ • Cursor     │
│ Content │  │ Template    │      │ • Download  │     │ • Lovable    │
│ Design  │  │ • Context   │      │ • New Project│    │ • v0.dev     │
└─────────┘  └─────────────┘      └─────────────┘     └──────────────┘
```

---

## 🌐 ARQUITETURA FRONTEND

### Estrutura de Componentes
```
src/
├── components/
│   ├── ui/ (shadcn/ui base components)
│   └── layout/ (ProjectHeader, Navigation)
├── pages/
│   ├── Landing.tsx (página inicial)
│   ├── Login.tsx / Register.tsx
│   ├── Dashboard.tsx (lista projetos)
│   └── project/
│       ├── CreateProject.tsx (Passo 1)
│       ├── Content.tsx (Passo 2)
│       ├── Template.tsx (Passo 3)
│       └── Prompt.tsx (Passo 4)
├── hooks/
│   ├── useAuth.ts (autenticação)
│   └── useProjects.ts (projetos)
├── lib/
│   ├── queryClient.ts (React Query config)
│   └── authUtils.ts (utils de auth)
└── types/
    └── project.ts (tipos TypeScript)
```

### Sistema de Roteamento (Wouter)
```
/ ────────────► Landing Page (não logado) / Dashboard (logado)
/login ───────► Login Form
/register ────► Register Form
/projeto/:id/briefing ──► Etapa 1: Strategic Briefing
/projeto/:id/conteudo ──► Etapa 2: Content Generation
/projeto/:id/template ──► Etapa 3: Visual Template
/projeto/:id/prompt ────► Etapa 4: Final Prompt
```

### Gerenciamento de Estado
```
React Query (Server State)        React useState (Local State)
├── User authentication           ├── Form inputs
├── Projects list                 ├── UI interactions
├── Project details               ├── Content drafts
├── Content sections              ├── Preview modes
├── Templates                     └── Active sections
└── Prompts
```

---

## ⚙️ ARQUITETURA BACKEND

### Estrutura de APIs
```
server/
├── index.ts (Express setup)
├── routes.ts (API endpoints)
├── storage.ts (Database operations)
├── auth.ts (JWT middleware)
└── db.ts (Database connection)
```

### Endpoints da API
```
Authentication:
POST /api/auth/login     ── Login do usuário
POST /api/auth/register  ── Registro de usuário
GET  /api/aluno         ── Dados do usuário logado

Projects:
GET    /api/projects                    ── Lista projetos do usuário
POST   /api/projects                    ── Criar novo projeto
GET    /api/projects/:id                ── Detalhes do projeto
PATCH  /api/projects/:id                ── Atualizar projeto
DELETE /api/projects/:id                ── Deletar projeto (cascata)

Briefing:
GET    /api/projects/:id/briefing       ── Buscar briefing
POST   /api/projects/:id/briefing       ── Salvar briefing

Content:
GET    /api/projects/:id/content        ── Buscar seções de conteúdo
POST   /api/projects/:id/content        ── Salvar seção de conteúdo

Templates:
GET    /api/projects/:id/template       ── Buscar template
POST   /api/projects/:id/template       ── Salvar template

Prompts:
GET    /api/projects/:id/prompt         ── Buscar prompt final
POST   /api/projects/:id/prompt         ── Salvar prompt final

AI Generation:
POST   /api/generate                    ── Geração de conteúdo IA
```

---

## 🧠 SISTEMA DE IA

### Fluxo de Geração de Conteúdo
```
User Input ──► Context Building ──► AI Processing ──► Content Output
     │               │                    │                │
     ▼               ▼                    ▼                ▼
┌─────────┐   ┌─────────────┐      ┌─────────────┐  ┌──────────┐
│ Company │   │ Structured  │      │ AI Engine  │  │ Generated│
│ Data    │───│ Prompts     │──────│ (Mockup)    │──│ Content  │
│ • Name  │   │ • Strategic │      │ • Templates │  │ • Branded│
│ • Type  │   │ • Branded   │      │ • Industry  │  │ • Strategic│
│ • Segment│  │ • Contextual│      │ • WhatsApp  │  │ • CTA Focus│
└─────────┘   └─────────────┘      └─────────────┘  └──────────┘
```

### Tipos de Conteúdo Gerado
```
10+ Segmentos de Negócio:
├── Tecnologia      ├── Saúde         ├── Educação
├── E-commerce      ├── Alimentação   ├── Construção
├── Consultoria     ├── Beleza        ├── Advocacia
└── Marketing       └── Fitness

3 Tipos de Site:
├── Corporativo (institucional)
├── Serviços (vendas)
└── Curso Online (educacional)

Seções Personalizadas por Tipo:
Hero │ About │ Services │ Benefits │ Contact │ WhatsApp CTA
```

---

## 🔒 SISTEMA DE SEGURANÇA

### Autenticação e Autorização
```
Client Request ──► JWT Validation ──► Route Protection ──► Database Access
      │                  │                  │                   │
      ▼                  ▼                  ▼                   ▼
┌──────────────┐  ┌─────────────┐   ┌─────────────┐    ┌──────────────┐
│ HTTP Cookie  │  │ Token       │   │ User        │    │ Row Level    │
│ • httpOnly   │──│ Validation  │───│ Context     │────│ Security     │
│ • secure     │  │ • Signature │   │ • ID        │    │ • alunoId    │
│ • sameSite   │  │ • Expiry    │   │ • Session   │    │ • Ownership  │
└──────────────┘  └─────────────┘   └─────────────┘    └──────────────┘
```

### Proteção de Dados
- **Senhas**: BCrypt hash (salt rounds: 10)
- **JWT**: 256-bit secret key
- **Cookies**: HTTP-only, secure, sameSite
- **Database**: Row-level security por alunoId
- **API**: Rate limiting e validação Zod

---

## 📱 SISTEMA RESPONSIVO

### Breakpoints e Layout
```
Mobile First Design:
├── Mobile: 320px - 768px   (Stack layout)
├── Tablet: 768px - 1024px  (Hybrid layout)
└── Desktop: 1024px+        (Grid layout)

Components:
├── Forms: Single column mobile, multi-column desktop
├── Navigation: Hamburger menu mobile, navbar desktop
├── Cards: Full width mobile, grid desktop
└── Preview: Stacked mobile, side-by-side desktop
```

---

## 🚀 PERFORMANCE E OTIMIZAÇÃO

### Frontend Optimizations
```
Build Process:
├── Vite (Fast bundling)
├── Code splitting (Route-based)
├── Tree shaking (Unused code removal)
├── CSS optimization (Tailwind purge)
└── Asset optimization (Images, fonts)

Runtime Optimizations:
├── React Query (Caching, deduplication)
├── Virtual DOM (React reconciliation)
├── Lazy loading (Route components)
└── Memoization (useMemo, useCallback)
```

### Backend Optimizations
```
Database:
├── Indexes on foreign keys
├── Connection pooling (Neon)
├── Query optimization (Drizzle)
└── Prepared statements

API:
├── Middleware optimization
├── JSON parsing limits
├── Response compression
└── Error handling
```

---

## 🔄 DESENVOLVIMENTO E DEPLOY

### Local Development
```
npm run dev ──► Concurrent processes
     │
     ├── Frontend: Vite dev server (Port 5173)
     │   ├── Hot Module Replacement
     │   ├── TypeScript compilation
     │   └── Tailwind CSS processing
     │
     └── Backend: tsx server (Port 5000)
         ├── Express.js runtime
         ├── TypeScript execution
         ├── Database connection
         └── API route serving
```

### Production Build
```
Frontend Build:
npm run build ──► dist/public/
     │              ├── index.html
     │              ├── assets/ (JS, CSS)
     │              └── Static files

Backend Build:
esbuild ──► dist/index.js
     │       └── Compiled Node.js server

Deploy:
Express serves static files + API routes
```

---

## 📊 MÉTRICAS E MONITORAMENTO

### Status do Sistema (Auditoria 20/07/2025)
```
✅ RESOLVIDO (Prioridade Alta):
├── Autenticação unificada (JWT + alunos)
├── Endpoints consistentes (/api/aluno)
├── Schemas consolidados
├── ~200 linhas de código morto removidas
└── Erros LSP corrigidos

🔄 EM PROGRESSO (Prioridade Média):
├── Otimização de queries
├── Melhoria de UX
├── Testes automatizados
└── Documentação de API

⏳ PLANEJADO (Prioridade Baixa):
├── Métricas de uso
├── Cache Redis
├── Backup automático
└── Monitoramento APM
```

---

## 🎯 PRÓXIMOS PASSOS

### Roadmap Técnico
1. **Fase 1**: Completar correções de prioridade média
2. **Fase 2**: Implementar testes automatizados
3. **Fase 3**: Adicionar métricas e monitoramento
4. **Fase 4**: Otimização de performance

### Roadmap de Produto
1. **Novos templates** (5+ opções visuais)
2. **Integração API externa** (OpenAI, Claude)
3. **Export para múltiplas plataformas**
4. **Sistema de colaboração** (compartilhar projetos)

---

## 📚 DOCUMENTAÇÃO ADICIONAL

- **replit.md**: Configuração e preferências do projeto
- **AUDITORIA_COMPLETA.md**: Análise detalhada do sistema
- **package.json**: Dependências e scripts
- **drizzle.config.ts**: Configuração do ORM
- **vite.config.ts**: Configuração do build

---

*Mapa gerado em: 20 de Julho de 2025*
*Versão do Sistema: 1.0.0*
*Status: Produção (correções em andamento)*