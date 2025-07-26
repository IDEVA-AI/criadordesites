# ESPECIFICAÇÕES TÉCNICAS - CRIADOR DE SITES IA
## Documentação Técnica Completa para Implementação

---

## 1. ARQUITETURA DE DADOS

### Schema PostgreSQL Completo

```sql
-- Tabela de usuários
CREATE TABLE alunos (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- BCrypt hash
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela principal de projetos
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER REFERENCES alunos(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- Nome da empresa
    client_name VARCHAR(255) NOT NULL, -- Igual ao name
    segment VARCHAR(100) NOT NULL, -- Segmento de atuação
    location VARCHAR(255) NOT NULL, -- Cidade, Estado
    site_type VARCHAR(50) NOT NULL, -- corporativo|servicos|curso_online
    email VARCHAR(255), -- Opcional
    whatsapp VARCHAR(20) NOT NULL, -- Obrigatório
    business_summary TEXT, -- Resumo do negócio (manual + IA)
    business_proposal TEXT, -- Proposta estruturada (IA)
    business_description TEXT, -- Descrição detalhada (IA)
    site_objectives TEXT, -- Objetivos do site (IA)
    company_analysis JSONB, -- Análise estruturada completa
    status VARCHAR(50) DEFAULT 'draft', -- draft|active|completed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX idx_projects_segment ON projects(segment);
CREATE INDEX idx_projects_site_type ON projects(site_type);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_company_analysis_gin ON projects USING GIN (company_analysis);

-- Tabelas do workflow (briefing, content, etc.)
CREATE TABLE briefings (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    site_objective TEXT,
    target_audience TEXT,
    differentials TEXT,
    preferred_colors TEXT,
    visual_style TEXT,
    features TEXT,
    references TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE content_sections (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    section_key VARCHAR(100) NOT NULL, -- home, about, services, etc.
    title VARCHAR(255),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE templates (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    template_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE prompts (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    final_prompt TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de sessões
CREATE TABLE sessions (
    sid VARCHAR NOT NULL COLLATE "default",
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (sid)
);
```

### Tipos TypeScript (shared/schema.ts)

```typescript
import { pgTable, serial, varchar, text, timestamp, integer, jsonb } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Tabela alunos
export const alunos = pgTable('alunos', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow()
});

// Tabela projects
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  alunoId: integer('aluno_id').references(() => alunos.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  clientName: varchar('client_name', { length: 255 }).notNull(),
  segment: varchar('segment', { length: 100 }).notNull(),
  location: varchar('location', { length: 255 }).notNull(),
  siteType: varchar('site_type', { length: 50 }).notNull(),
  email: varchar('email', { length: 255 }),
  whatsapp: varchar('whatsapp', { length: 20 }).notNull(),
  businessSummary: text('business_summary'),
  businessProposal: text('business_proposal'),
  businessDescription: text('business_description'),
  siteObjectives: text('site_objectives'),
  companyAnalysis: jsonb('company_analysis'),
  status: varchar('status', { length: 50 }).default('draft'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// Schemas de validação
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const selectProjectSchema = createSelectSchema(projects);

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type SelectProject = typeof projects.$inferSelect;

// Schema de análise da empresa
export const companyAnalysisSchema = z.object({
  apresentacao_empresa: z.object({
    nome_tratado: z.string(),
    personalidade_comunicacao: z.enum(['profissional', 'amigavel', 'tecnica', 'calorosa']),
    nivel_formalidade: z.enum(['casual', 'equilibrado', 'formal']),
    foco_principal: z.enum(['servicos', 'produtos', 'expertise', 'atendimento'])
  }),
  diferencial_principal: z.object({
    tipo_diferencial: z.enum(['experiencia', 'especializacao', 'atendimento', 'localizacao', 'preco']),
    mensagem_diferencial: z.string(),
    prova_diferencial: z.enum(['tempo_mercado', 'certificacoes', 'volume_clientes', 'metodologia_unica'])
  }),
  facilitacao_contato: z.object({
    motivacao_contato: z.enum(['orcamento', 'duvidas', 'consulta', 'agendamento']),
    urgencia_contato: z.enum(['baixa', 'media', 'alta']),
    tom_convite: z.enum(['convidativo', 'profissional', 'urgente', 'educativo'])
  }),
  estrutura_site: z.object({
    secoes_necessarias: z.array(z.string()),
    enfase_visual: z.enum(['credibilidade', 'modernidade', 'proximidade', 'profissionalismo']),
    call_to_action_principal: z.string()
  })
});

export type CompanyAnalysis = z.infer<typeof companyAnalysisSchema>;
```

---

## 2. API ENDPOINTS DETALHADOS

### Autenticação (`server/auth.ts`)

```typescript
// POST /api/auth/register
interface RegisterRequest {
  name: string;
  email: string;
  password: string; // Min 6 chars
}

interface RegisterResponse {
  success: boolean;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

// GET /api/aluno
interface AlunoResponse {
  id: number;
  name: string;
  email: string;
}
```

### Geração IA (`server/routes.ts`)

```typescript
// POST /api/ai/generate
interface AIGenerateRequest {
  type: 'business_summary' | 'business_proposal' | 'business_description' | 'site_objectives' | 'company_analysis';
  context: {
    companyName?: string;
    segment?: string;
    location?: string;
    siteType?: string;
    businessSummary?: string;
    businessProposal?: string;
    businessDescription?: string;
    siteObjectives?: string;
    whatsapp?: string;
    userInput?: string; // Para business_summary
  };
}

interface AIGenerateResponse {
  content: string; // JSON string para company_analysis
}

// Implementação dos agentes
const aiAgents = {
  business_summary: (context) => {
    // Lógica do agente de resumo
    // Combina input manual com dados da empresa
    // Retorna texto profissional de 2-3 frases
  },
  
  business_proposal: (context) => {
    // Lógica do agente de proposta
    // Formato: "Eu ajudo [Público] que sofrem com [Problema]..."
    // Retorna proposta estruturada
  },
  
  business_description: (context) => {
    // Lógica do agente de descrição
    // Usa proposta + dados anteriores
    // Retorna 2-3 parágrafos profissionais
  },
  
  site_objectives: (context) => {
    // Lógica do agente de objetivos
    // Usa TODAS as variáveis coletadas
    // Retorna objetivos práticos e mensuráveis
  },
  
  company_analysis: (context) => {
    // Lógica do agente de análise
    // Processa TODOS os dados
    // Retorna JSON estruturado com insights
  }
};
```

### Projetos (`server/routes.ts`)

```typescript
// GET /api/projects
interface ProjectsResponse {
  projects: SelectProject[];
}

// POST /api/projects
interface CreateProjectRequest extends InsertProject {
  businessProposal: string;
  companyAnalysis?: string; // JSON string da análise
}

interface CreateProjectResponse {
  project: SelectProject;
}

// GET /api/projects/:id
interface ProjectDetailResponse {
  project: SelectProject;
}
```

---

## 3. COMPONENTES FRONTEND

### CreateProjectModal.tsx - Estados e Lógica

```typescript
interface CreateProjectModalState {
  currentStep: 1 | 2 | 3;
  selectedSiteType: string;
  projectData: Partial<CreateProjectData & {
    businessSummary: string;
    businessProposal: string;
    businessDescription: string;
    siteObjectives: string;
  }>;
}

// Validação por etapa
const validateStep = (step: number, data: any, siteType: string) => {
  switch (step) {
    case 1:
      return !!siteType;
    case 2:
      return !!(data.companyName && data.segment && data.location && data.whatsapp && data.businessSummary);
    case 3:
      return !!(data.businessProposal && data.businessDescription && data.siteObjectives);
    default:
      return false;
  }
};

// Geradores de conteúdo IA
const aiGenerators = {
  generateBusinessSummary: async (context) => {
    // Chama API com type: 'business_summary'
    // Atualiza projectData.businessSummary
  },
  
  generateBusinessProposal: async (context) => {
    // Executa automaticamente ao entrar na etapa 3
    // Chama API com type: 'business_proposal'
    // Atualiza projectData.businessProposal
  },
  
  generateBusinessDescription: async (context) => {
    // Chama API com type: 'business_description'
    // Usa proposta + contexto anterior
    // Atualiza projectData.businessDescription
  },
  
  generateSiteObjectives: async (context) => {
    // Chama API com type: 'site_objectives'  
    // Usa TODAS as variáveis coletadas
    // Atualiza projectData.siteObjectives
  }
};

// Criação final do projeto
const createProject = async (finalData) => {
  // 1. Executa análise IA (company_analysis)
  const analysisResult = await generateAI({
    type: 'company_analysis',
    context: { ...finalData }
  });
  
  // 2. Cria projeto com análise incluída
  const projectData = {
    ...finalData,
    companyAnalysis: analysisResult.content
  };
  
  // 3. Salva no banco
  const newProject = await createProjectMutation(projectData);
  
  // 4. Redireciona para workflow
  navigate(`/projeto/${newProject.id}/briefing`);
};
```

### Dashboard.tsx - Gerenciamento de Projetos

```typescript
interface DashboardState {
  projects: SelectProject[];
  isLoading: boolean;
  createModalOpen: boolean;
}

// Query de projetos
const { data: projects, isLoading } = useQuery({
  queryKey: ['/api/projects'],
  queryFn: () => apiRequest('/api/projects').then(res => res.json())
});

// Criação de projeto
const createProject = useMutation({
  mutationFn: async (data: CreateProjectRequest) => {
    const response = await apiRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
  }
});
```

---

## 4. CONFIGURAÇÕES E INTEGRAÇÕES

### Drizzle ORM Configuration

```typescript
// drizzle.config.ts
import type { Config } from 'drizzle-kit';

export default {
  schema: './shared/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!
  }
} satisfies Config;

// Database connection
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from '../shared/schema';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
```

### Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
      '@assets': path.resolve(__dirname, './attached_assets')
    }
  },
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
});
```

### Tailwind Configuration

```javascript
// tailwind.config.ts
module.exports = {
  darkMode: ["class"],
  content: [
    './client/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        primary: "hsl(var(--primary))",
        // Cores customizadas para IA
        'ai-gradient': {
          'from': '#10b981', // green-500
          'to': '#3b82f6'    // blue-500
        }
      },
      animation: {
        'pulse-ai': 'pulse 1.5s ease-in-out infinite',
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
}
```

---

## 5. PERFORMANCE E OTIMIZAÇÃO

### Caching Strategy

```typescript
// React Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      cacheTime: 10 * 60 * 1000, // 10 minutos
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error.status === 404 || error.status === 403) {
          return false;
        }
        return failureCount < 3;
      }
    }
  }
});

// Cache invalidation patterns
const invalidateProjectData = (projectId: number) => {
  queryClient.invalidateQueries(['/api/projects']);
  queryClient.invalidateQueries([`/api/projects/${projectId}`]);
};
```

### Database Optimization

```sql
-- Índices específicos para queries comuns
CREATE INDEX CONCURRENTLY idx_projects_aluno_status ON projects(aluno_id, status);
CREATE INDEX CONCURRENTLY idx_projects_created_at ON projects(created_at DESC);

-- Análise JSONB otimizada
CREATE INDEX CONCURRENTLY idx_company_analysis_personality 
ON projects USING GIN ((company_analysis->'apresentacao_empresa'->>'personalidade_comunicacao'));

CREATE INDEX CONCURRENTLY idx_company_analysis_segment_focus
ON projects USING GIN ((company_analysis->'apresentacao_empresa'->>'foco_principal'));

-- Query otimizada para dashboard
EXPLAIN ANALYZE
SELECT p.*, a.name as owner_name 
FROM projects p 
JOIN alunos a ON p.aluno_id = a.id 
WHERE p.aluno_id = $1 
ORDER BY p.created_at DESC 
LIMIT 20;
```

### Frontend Performance

```typescript
// Lazy loading de componentes
const CreateProjectModal = lazy(() => import('./components/projects/CreateProjectModal'));
const ProjectDetail = lazy(() => import('./pages/project/ProjectDetail'));

// Debounce para inputs de busca
const useDebouncedSearch = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debouncedValue;
};

// Memoização de componentes pesados
const ProjectCard = memo(({ project }: { project: SelectProject }) => {
  return (
    <Card>
      <CardContent>
        <h3>{project.name}</h3>
        <p>{project.segment}</p>
        <Badge variant="outline">{project.status}</Badge>
      </CardContent>
    </Card>
  );
});
```

---

## 6. SEGURANÇA E VALIDAÇÃO

### Autenticação JWT

```typescript
// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const JWT_EXPIRES_IN = '7d';

// Token generation
const generateToken = (userId: number) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Token verification middleware
const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies.authToken;
  
  if (!token) {
    return res.status(401).json({ message: 'Token de acesso não fornecido' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    const user = await db.select().from(alunos).where(eq(alunos.id, decoded.userId)).limit(1);
    
    if (!user.length) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }
    
    req.user = user[0];
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token inválido' });
  }
};
```

### Validação de Dados

```typescript
// Middleware de validação
const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: error.errors
        });
      }
      next(error);
    }
  };
};

// Schemas de validação específicos
const createProjectSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  segment: z.enum(SEGMENTS),
  location: z.string().min(2, 'Localização é obrigatória'),
  siteType: z.enum(['corporativo', 'servicos', 'curso_online']),
  whatsapp: z.string().regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'WhatsApp inválido'),
  email: z.string().email('Email inválido').optional(),
  businessSummary: z.string().min(10, 'Resumo muito curto'),
  businessProposal: z.string().min(20, 'Proposta muito curta'),
  businessDescription: z.string().min(50, 'Descrição muito curta'),
  siteObjectives: z.string().min(30, 'Objetivos muito curtos')
});

// Rate limiting para IA
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // 10 requests por minuto por IP
  message: 'Muitas solicitações para IA. Tente novamente em 1 minuto.',
  standardHeaders: true,
  legacyHeaders: false
});
```

---

## 7. MONITORING E LOGS

### Sistema de Logs

```typescript
// Logger configuration
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Middleware de log
const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  });
  
  next();
};

// Log específico para IA
const logAIGeneration = (type: string, context: any, result: string, duration: number) => {
  logger.info('AI Generation', {
    type,
    contextSize: JSON.stringify(context).length,
    resultSize: result.length,
    duration: `${duration}ms`,
    timestamp: new Date().toISOString()
  });
};
```

### Health Checks

```typescript
// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    await db.select().from(alunos).limit(1);
    
    // Check environment variables
    const requiredEnvs = ['DATABASE_URL', 'JWT_SECRET'];
    const missingEnvs = requiredEnvs.filter(env => !process.env[env]);
    
    if (missingEnvs.length > 0) {
      throw new Error(`Missing environment variables: ${missingEnvs.join(', ')}`);
    }
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      environment: process.env.NODE_ENV
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});
```

---

Esta documentação técnica fornece todos os detalhes necessários para implementar, manter e escalar o sistema "Criador de Sites IA", incluindo esquemas de banco, APIs, componentes, configurações e práticas de segurança.