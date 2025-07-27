# PROMPT COMPLETO PARA RECRIAR O CRIADOR DE SITES IA
## Baseado na Experiência Real de Desenvolvimento

**Contexto**: Este prompt foi criado após desenvolver completamente o sistema "Criador de Sites IA" no Replit, identificando todos os pontos críticos, armadilhas e otimizações necessárias.

---

## MISSÃO PRINCIPAL
Desenvolva uma plataforma SaaS completa "Criador de Sites IA" que automatiza a criação de sites profissionais através de análise empresarial inteligente. O sistema deve transformar dados básicos de empresas brasileiras em análises estruturadas JSON e prompts otimizados para ferramentas como Replit, Cursor e Lovable.

**Diferencial Único**: Sistema de 5 agentes IA sequenciais que constroem conhecimento progressivamente, culminando em análise psicográfica estruturada para insights empresariais profundos.

---

## ARQUITETURA TÉCNICA VALIDADA

### Stack Obrigatório (Testado em Produção)
```
Frontend: React 18 + TypeScript + Tailwind CSS + shadcn/ui
Backend: Express.js + TypeScript + PostgreSQL + Drizzle ORM
Autenticação: JWT cookies HTTP-only + BCrypt
State: React Query (@tanstack/react-query)
Build: Vite + esbuild
Deploy: Replit workflows
```

### Estrutura de Pastas Otimizada
```
/
├── client/src/
│   ├── components/
│   │   ├── auth/           # Login, Register
│   │   ├── ui/             # shadcn components
│   │   └── projects/       # CreateProjectModal, ProjectCard
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   └── project/        # Workflow pages
│   └── lib/                # Utils, queryClient
├── server/
│   ├── routes.ts           # API endpoints
│   ├── auth.ts             # Autenticação
│   └── index.ts            # Express server
├── shared/
│   └── schema.ts           # Drizzle schema + Zod
└── docs/                   # Documentação técnica
```

---

## SISTEMA DE IA - 5 AGENTES ESPECIALIZADOS
**Lição Aprendida**: Geração sequencial contextual é crucial para qualidade

### Agente 1: Resumo Inteligente do Negócio
**Localização**: Etapa 2 (botão "Gerar com IA")
**Input**: 
```javascript
{
  companyName: "Petshop Doguinhu",
  segment: "Saúde e Bem-estar", 
  location: "São Paulo, SP",
  siteType: "servicos",
  userInput: "texto manual opcional do usuário"
}
```
**Lógica Crítica**:
- Se `userInput` existe: aprimorar com contexto empresarial
- Se `userInput` vazio: gerar automático baseado em segmento + tipo
- Output: 2-3 frases profissionais, tom adequado ao segmento

### Agente 2: Proposta Estruturada
**Localização**: Etapa 3 (geração automática ao entrar)
**Input**: `businessSummary` + todos dados anteriores
**Formato Obrigatório**: "Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]"
**Execução**: Automática + permitir edição

### Agente 3: Descrição Detalhada
**Localização**: Etapa 3 (botão específico)
**Input**: `businessProposal` + contexto completo
**Output**: 2-3 parágrafos profissionais expandindo a proposta
**Tom**: Credibilidade + autoridade + call-to-action sutil

### Agente 4: Objetivos Estratégicos
**Localização**: Etapa 3 (botão específico)  
**Input**: TODAS as variáveis coletadas
**Output**: Objetivos práticos focados em conversão WhatsApp
**Características**: Mensuráveis, acionáveis, adaptados ao tipo de site

### Agente 5: Análise JSON Estruturada
**Localização**: Criação do projeto (silencioso)
**Input**: Conjunto completo de dados
**Output**: JSON estruturado com insights psicográficos

---

## WORKFLOW 3 ETAPAS - UX VALIDADA

### Etapa 1: Tipo do Site
**Interface**: 3 cards visuais grandes
**Comportamento Crítico**: Auto-avanço SEM botão "Próximo"
**Opções**:
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  CORPORATIVO    │  │   SERVIÇOS      │  │  CURSO ONLINE   │
│  Institucional  │  │  Captar clientes│  │  Educação/Vendas│
│  Credibilidade  │  │  Demonstrar     │  │  Treinamentos   │
│                 │  │  expertise      │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### Etapa 2: Dados + Resumo IA
**Armadilha Evitada**: Não sobrecarregar com campos
**Campos Essenciais**:
```
Nome da Empresa*     [input text]
Segmento*           [select dropdown 10+ opções]  
Localização*        [input text - "Cidade, Estado"]
WhatsApp*           [input mask - "(11) 99999-9999"]
Email               [input email - opcional]

Resumo do Negócio*  [textarea + botão "Gerar com IA"]
```

**Botão IA Crítico**:
- Posição: Ao lado do textarea
- Estados: Normal → Loading → Sucesso
- Permite edição após geração
- Validação: mínimo 10 caracteres

### Etapa 3: Geração Sequencial
**Fluxo UX Otimizado**:
1. **Entrada**: Proposta gerada automaticamente (spinner 3s)
2. **Botão 1**: "Gerar Descrição" → chama Agente 3
3. **Botão 2**: "Gerar Objetivos" → chama Agente 4  
4. **Validação**: Todos campos preenchidos
5. **Criação**: "Criar Projeto" → Agente 5 + salvar + redirect

**Interface**: Cards expansíveis com estados visuais claros

---

## ANÁLISE JSON - ESTRUTURA VALIDADA

```json
{
  "apresentacao_empresa": {
    "nome_tratado": "string - formatação consistente",
    "personalidade_comunicacao": "profissional|amigavel|tecnica|calorosa",
    "nivel_formalidade": "casual|equilibrado|formal",
    "foco_principal": "servicos|produtos|expertise|atendimento"
  },
  "diferencial_principal": {
    "tipo_diferencial": "experiencia|especializacao|atendimento|localizacao|preco",
    "mensagem_diferencial": "string - extraída da proposta",
    "prova_diferencial": "tempo_mercado|certificacoes|volume_clientes|metodologia_unica"
  },
  "facilitacao_contato": {
    "motivacao_contato": "orcamento|duvidas|consulta|agendamento", 
    "urgencia_contato": "baixa|media|alta",
    "tom_convite": "convidativo|profissional|urgente|educativo"
  },
  "estrutura_site": {
    "secoes_necessarias": ["Home", "Sobre", "Serviços", "Contato"],
    "enfase_visual": "credibilidade|modernidade|proximidade|profissionalismo",
    "call_to_action_principal": "string - CTA personalizado"
  }
}
```

**Uso Prático**: Base para templates, conteúdo e prompts finais

---

## SEGMENTOS VALIDADOS (10+)

### Lista Testada em Produção
```javascript
const SEGMENTS = [
  'Saúde e Bem-estar',    // Clínicas, terapeutas
  'Tecnologia',           // Dev, consultoria, SaaS  
  'Educação',             // Escolas, cursos
  'Consultoria',          // Business, RH, financeira
  'Advocacia',            // Escritórios jurídicos
  'Arquitetura',          // Projetos, interiores
  'Marketing',            // Agências, social media
  'E-commerce',           // Lojas online
  'Alimentação',          // Restaurantes, delivery
  'Diversos Setores'      // Catch-all
];
```

**Características IA por Segmento**:
- Saúde: Tom técnico + credibilidade + certificações
- Tecnologia: Inovação + resultados + cases
- Educação: Autoridade + metodologia + transformação
- [etc...]

---

## SCHEMA POSTGRESQL OTIMIZADO

### Tabela Principal: projects
```sql
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER REFERENCES alunos(id) ON DELETE CASCADE,
    
    -- Dados básicos (Etapas 1-2)
    name VARCHAR(255) NOT NULL,           -- Nome empresa
    client_name VARCHAR(255) NOT NULL,    -- Igual ao name
    segment VARCHAR(100) NOT NULL,        -- Segmento selecionado
    location VARCHAR(255) NOT NULL,       -- Cidade, Estado  
    site_type VARCHAR(50) NOT NULL,       -- corporativo|servicos|curso_online
    email VARCHAR(255),                   -- Opcional
    whatsapp VARCHAR(20) NOT NULL,        -- Obrigatório
    
    -- Conteúdo IA (Etapa 3)
    business_summary TEXT,                -- Agente 1
    business_proposal TEXT,               -- Agente 2  
    business_description TEXT,            -- Agente 3
    site_objectives TEXT,                 -- Agente 4
    company_analysis JSONB,               -- Agente 5
    
    -- Controle
    status VARCHAR(50) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Índices Críticos para Performance
```sql
CREATE INDEX idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX idx_projects_segment ON projects(segment);  
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_company_analysis_gin ON projects USING GIN (company_analysis);
CREATE INDEX idx_projects_aluno_status ON projects(aluno_id, status);
```

### Workflow Tables (Pós-Criação)
```sql
-- Briefing estratégico
CREATE TABLE briefings (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    site_objective TEXT,
    target_audience TEXT,
    differentials TEXT,
    preferred_colors TEXT,
    visual_style TEXT,
    features TEXT,
    references TEXT
);

-- Seções de conteúdo
CREATE TABLE content_sections (
    id SERIAL PRIMARY KEY, 
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    section_key VARCHAR(100) NOT NULL,  -- home, sobre, servicos, etc
    section_name VARCHAR(255),          -- Nome amigável
    title VARCHAR(255),
    content TEXT
);

-- Templates visuais
CREATE TABLE templates (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE, 
    template_data JSONB
);

-- Prompts finais
CREATE TABLE prompts (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    final_prompt TEXT,
    tool_target VARCHAR(50) DEFAULT 'replit'
);
```

---

## AUTENTICAÇÃO ROBUSTA - SOLUÇÃO TESTADA

### Sistema JWT + Cookies
**Lição Crítica**: Usar APENAS alunos table, não users

```typescript
// server/auth.ts
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '7d';

// Registro
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  
  // Validar email único
  const existingUser = await db.select().from(alunos).where(eq(alunos.email, email));
  if (existingUser.length > 0) {
    return res.status(400).json({ message: 'Email já cadastrado' });
  }
  
  // Hash senha
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Criar usuário
  const [user] = await db.insert(alunos).values({
    name, email, password: hashedPassword
  }).returning();
  
  // Gerar token
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  
  // Cookie HTTP-only
  res.cookie('authToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
  });
  
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
});
```

### Middleware de Autenticação
```typescript
const authenticateToken = async (req, res, next) => {
  const token = req.cookies.authToken;
  
  if (!token) {
    return res.status(401).json({ message: 'Token de acesso não fornecido' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [user] = await db.select().from(alunos).where(eq(alunos.id, decoded.userId));
    
    if (!user) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token inválido' });
  }
};
```

---

## API ENDPOINTS COMPLETOS

### Autenticação
```
POST /api/auth/register  - Cadastro usuário
POST /api/auth/login     - Login usuário  
POST /api/auth/logout    - Logout usuário
GET /api/aluno          - Verificar sessão (protegido)
```

### Geração IA (Endpoint Unificado)
```
POST /api/ai/generate
Headers: Cookie com authToken
Body: {
  "type": "business_summary|business_proposal|business_description|site_objectives|company_analysis",
  "context": {
    "companyName": "string",
    "segment": "string", 
    "location": "string",
    "siteType": "string",
    "userInput": "string?",      // Para business_summary
    "businessSummary": "string?", // Para proposal e description
    "businessProposal": "string?" // Para objectives
  }
}

Response: {
  "content": "string" // JSON string para company_analysis
}
```

### Projetos CRUD
```
GET /api/projects                - Listar projetos do usuário
POST /api/projects              - Criar projeto com análise IA
GET /api/projects/:id           - Detalhes projeto específico
PATCH /api/projects/:id         - Atualizar projeto
DELETE /api/projects/:id        - Deletar em cascata
```

### Workflow Pós-Criação
```
GET/POST /api/projects/:id/briefing     - Briefing estratégico
GET/POST /api/projects/:id/content      - Seções de conteúdo
GET/POST /api/projects/:id/template     - Template visual  
GET/POST /api/projects/:id/prompt       - Prompt final
```

---

## COMPONENTES REACT VALIDADOS

### CreateProjectModal.tsx (Componente Crítico)
```typescript
interface CreateProjectModalState {
  currentStep: 1 | 2 | 3;
  selectedSiteType: string;
  formData: {
    name: string;
    segment: string; 
    location: string;
    whatsapp: string;
    email?: string;
    businessSummary: string;
    businessProposal: string;
    businessDescription: string;
    siteObjectives: string;
  };
  aiLoading: {
    summary: boolean;
    proposal: boolean; 
    description: boolean;
    objectives: boolean;
  };
}

// Geração IA integrada
const generateAISummary = async () => {
  setAiLoading(prev => ({ ...prev, summary: true }));
  
  const response = await apiRequest('/api/ai/generate', {
    method: 'POST',
    body: JSON.stringify({
      type: 'business_summary',
      context: {
        companyName: formData.name,
        segment: formData.segment,
        location: formData.location, 
        siteType: selectedSiteType,
        userInput: formData.businessSummary
      }
    })
  });
  
  const result = await response.json();
  setFormData(prev => ({ ...prev, businessSummary: result.content }));
  setAiLoading(prev => ({ ...prev, summary: false }));
};
```

### Dashboard.tsx (Performance Otimizada)
```typescript
const Dashboard = () => {
  const { data: projects, isLoading } = useQuery({
    queryKey: ['/api/projects'],
    staleTime: 5 * 60 * 1000, // 5 minutos
    select: (data) => data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  });
  
  const createProject = useMutation({
    mutationFn: async (data) => {
      const response = await apiRequest('/api/projects', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      setCreateModalOpen(false);
    }
  });
  
  // ... resto do componente
};
```

---

## VALIDAÇÕES RIGOROSAS

### Frontend (Zod Schemas)
```typescript
// shared/schema.ts
export const createProjectSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  segment: z.enum(SEGMENTS, { required_error: 'Segmento é obrigatório' }),
  location: z.string().min(2, 'Localização é obrigatória'),
  siteType: z.enum(['corporativo', 'servicos', 'curso_online']),
  whatsapp: z.string().regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'WhatsApp inválido'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  businessSummary: z.string().min(10, 'Resumo muito curto'),
  businessProposal: z.string().min(20, 'Proposta muito curta'),
  businessDescription: z.string().min(50, 'Descrição muito curta'),
  siteObjectives: z.string().min(30, 'Objetivos muito curtos')
});
```

### Backend (Middleware Validação)
```typescript
const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      next(error);
    }
  };
};
```

---

## OTIMIZAÇÕES DE PERFORMANCE

### React Query Setup
```typescript
// lib/queryClient.ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutos
      cacheTime: 10 * 60 * 1000,   // 10 minutos  
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error.status === 404 || error.status === 403) return false;
        return failureCount < 3;
      }
    },
    mutations: {
      retry: 1
    }
  }
});

// Rate limiting para IA
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,  // 1 minuto
  max: 10,              // 10 requests por IP
  message: 'Muitas solicitações para IA. Tente novamente em 1 minuto.'
});
```

### Database Optimization
```sql
-- Query otimizada para dashboard
EXPLAIN ANALYZE
SELECT 
    p.id,
    p.name,
    p.segment,
    p.site_type,
    p.status,
    p.created_at,
    p.company_analysis->>'apresentacao_empresa'->>'personalidade_comunicacao' as personalidade
FROM projects p
WHERE p.aluno_id = $1
ORDER BY p.created_at DESC
LIMIT 20;

-- Resultado esperado: < 50ms
```

---

## WORKFLOW PÓS-CRIAÇÃO (4 ETAPAS)

### 1. Briefing
**Pré-preenchimento**: Usar dados do projeto + análise JSON
**Campos**: Objetivos, público-alvo, diferenciais, cores, estilo, funcionalidades

### 2. Content (6 Seções Essenciais)
```javascript
const CONTENT_SECTIONS = [
  { key: 'home', name: 'Home', description: 'Hero, proposta de valor, credibilidade' },
  { key: 'sobre', name: 'Sobre', description: 'História, missão, equipe' },
  { key: 'diferenciais', name: 'Diferenciais', description: 'Vantagens competitivas' },
  { key: 'servicos', name: 'Serviços', description: 'Ofertas principais' },
  { key: 'depoimentos', name: 'Depoimentos', description: 'Social proof' },
  { key: 'contato', name: 'Contato', description: 'Formulário, localização, WhatsApp' }
];
```

### 3. Template
**Baseado**: Campo `enfase_visual` da análise JSON
**Saídas**: Configurações cores, tipografia, layout

### 4. Prompt Final
**Estrutura**:
```
CONTEXTO DA EMPRESA:
[Dados básicos + análise JSON]

CONTEÚDO DO SITE:
[Todas as seções geradas]

CONFIGURAÇÕES VISUAIS:
[Template + briefing]

INSTRUÇÕES ESPECÍFICAS:
[Para Replit/Cursor/Lovable]
```

---

## ARMADILHAS EVITADAS (Experiência Real)

### 1. Autenticação
❌ **Erro**: Usar OAuth + users table + sessions complexas
✅ **Solução**: JWT simples + alunos table + cookies HTTP-only

### 2. Estado da IA
❌ **Erro**: Estados globais confusos
✅ **Solução**: Estados locais por componente + React Query cache

### 3. Performance
❌ **Erro**: Queries N+1, sem índices
✅ **Solução**: Índices otimizados + JSONB GIN + connection pooling

### 4. UX do Wizard
❌ **Erro**: Botões "Próximo" desnecessários
✅ **Solução**: Auto-avanço + validação em tempo real

### 5. Validação
❌ **Erro**: Validação apenas frontend
✅ **Solução**: Zod compartilhado + middleware backend

---

## TESTES CRÍTICOS DE ACEITAÇÃO

### Fluxo Principal (5 Minutos)
- [ ] Usuário se cadastra/loga em < 30s
- [ ] Escolhe tipo de site: clique único
- [ ] Preenche dados empresa: < 2min
- [ ] IA gera resumo: < 5s  
- [ ] Etapa 3 completa: < 2min
- [ ] Projeto criado e redirecionado

### Performance
- [ ] Dashboard carrega: < 2s
- [ ] IA responde: < 5s
- [ ] 50 usuários simultâneos: sem degradação

### Funcionalidade IA
- [ ] Resumo relevante para segmento
- [ ] Proposta formato correto
- [ ] Descrição expande proposta
- [ ] Objetivos focam conversão
- [ ] JSON estrutura válida

---

## DEPLOY E MONITORAMENTO

### Replit Configuration
```javascript
// package.json
{
  "scripts": {
    "dev": "NODE_ENV=development tsx server/index.ts",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "esbuild server/index.ts --bundle --platform=node --outfile=dist/index.js",
    "start": "node dist/index.js"
  }
}

// .replit
run = "npm run dev"
hidden = [".config", "tsconfig.json", "vite.config.ts"]

[nix]
channel = "stable-22_11"

[deployment]
run = ["sh", "-c", "npm run build && npm start"]
```

### Environment Variables
```bash
DATABASE_URL=postgresql://...     # Neon database
JWT_SECRET=secure_random_string
NODE_ENV=development|production
REPL_ID=auto_provided
```

### Health Monitoring
```typescript
// server/routes.ts
app.get('/api/health', async (req, res) => {
  try {
    // Test database
    await db.select().from(alunos).limit(1);
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy', 
      error: error.message
    });
  }
});
```

---

## MÉTRICAS DE SUCESSO

### Experiência do Usuário
- **Tempo criação projeto**: < 5 minutos
- **Taxa conclusão wizard**: > 80%
- **Relevância IA**: > 90% satisfação

### Performance Técnica  
- **Uptime**: > 99.5%
- **Response time**: API < 1s, IA < 5s
- **Concurrent users**: 100+ sem degradação

### Qualidade do Código
- **Zero**: Erros TypeScript
- **Zero**: Warnings console
- **100%**: Endpoints protegidos
- **Completa**: Documentação técnica

---

## PROMPT EXECUTION CHECKLIST

### Pré-Desenvolvimento
- [ ] Ler toda documentação base
- [ ] Configurar stack exato
- [ ] Criar schema PostgreSQL completo
- [ ] Implementar autenticação JWT primeiro

### Desenvolvimento Core
- [ ] Dashboard + autenticação funcionando
- [ ] Wizard 3 etapas com UX validada
- [ ] 5 agentes IA integrados e testados
- [ ] Análise JSON estruturada implementada

### Workflow Pós-Criação
- [ ] 4 etapas do workflow funcionais
- [ ] Geração de conteúdo por seção
- [ ] Templates baseados em análise
- [ ] Prompts finais otimizados

### Qualidade e Deploy
- [ ] Testes de aceitação passando
- [ ] Performance dentro dos targets
- [ ] Deploy Replit configurado
- [ ] Documentação atualizada

---

**Este prompt representa a síntese de toda experiência real de desenvolvimento, incluindo armadilhas evitadas, otimizações validadas e arquitetura testada em produção. Seguindo exatamente estas especificações, o resultado será um sistema robusto, escalável e focado em resultados reais.**