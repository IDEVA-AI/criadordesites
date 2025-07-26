# SCHEMA DO BANCO DE DADOS - CRIADOR DE SITES IA
## Documentação Completa da Estrutura de Dados

**Projeto**: Criador de Sites IA  
**Versão**: 1.0  
**Data**: 25 de Julho de 2025  
**SGBD**: PostgreSQL 15+  
**ORM**: Drizzle ORM  

---

## 1. VISÃO GERAL

### 1.1 Arquitetura do Banco
- **Tipo**: Relacional (PostgreSQL)
- **Provider**: Neon Database (Serverless)
- **ORM**: Drizzle ORM com TypeScript
- **Migrações**: Drizzle Kit
- **Conexão**: @neondatabase/serverless

### 1.2 Estratégia de Dados
- **Normalização**: 3ª Forma Normal
- **Relacionamentos**: Foreign Keys com CASCADE
- **JSON**: JSONB para dados estruturados (análises IA)
- **Índices**: Otimizados para queries frequentes
- **Backup**: Automático via Neon

---

## 2. TABELAS PRINCIPAIS

### 2.1 Tabela: alunos
**Descrição**: Armazena dados dos usuários cadastrados na plataforma

```sql
CREATE TABLE alunos (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Colunas**:
- `id`: Identificador único do usuário (chave primária)
- `email`: Email único para login (índice único)
- `password`: Senha hasheada com BCrypt (salt rounds >= 10)
- `name`: Nome completo do usuário
- `created_at`: Data/hora de criação da conta

**Relacionamentos**:
- `1:N` com `projects` (um usuário pode ter múltiplos projetos)

**Índices**:
```sql
CREATE UNIQUE INDEX idx_alunos_email ON alunos(email);
CREATE INDEX idx_alunos_created_at ON alunos(created_at);
```

**Validações**:
- Email deve ser válido e único
- Password deve ter mínimo 6 caracteres antes do hash
- Name não pode ser vazio

### 2.2 Tabela: projects
**Descrição**: Tabela principal que armazena todos os dados dos projetos de sites

```sql
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER REFERENCES alunos(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    segment VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    site_type VARCHAR(50) NOT NULL CHECK (site_type IN ('corporativo', 'servicos', 'curso_online')),
    email VARCHAR(255),
    whatsapp VARCHAR(20) NOT NULL,
    business_summary TEXT,
    business_proposal TEXT,
    business_description TEXT,
    site_objectives TEXT,
    company_analysis JSONB,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Colunas Básicas**:
- `id`: Identificador único do projeto
- `aluno_id`: FK para o usuário proprietário
- `name`: Nome da empresa (usado como nome do projeto)
- `client_name`: Nome do cliente (geralmente igual ao name)
- `segment`: Segmento de atuação da empresa
- `location`: Localização (cidade, estado)
- `site_type`: Tipo do site (corporativo/servicos/curso_online)
- `email`: Email de contato (opcional)
- `whatsapp`: WhatsApp obrigatório para contato

**Colunas de Conteúdo IA**:
- `business_summary`: Resumo do negócio (manual + IA)
- `business_proposal`: Proposta estruturada gerada pela IA
- `business_description`: Descrição detalhada expandida
- `site_objectives`: Objetivos estratégicos do site
- `company_analysis`: Análise JSON estruturada completa

**Colunas de Controle**:
- `status`: Status do projeto (draft/active/completed)
- `created_at`: Data de criação
- `updated_at`: Data da última atualização

**Relacionamentos**:
- `N:1` com `alunos` (projeto pertence a um usuário)
- `1:N` com `briefings` (projeto pode ter briefing)
- `1:N` com `content_sections` (projeto tem múltiplas seções)
- `1:1` com `templates` (projeto tem um template)
- `1:1` com `prompts` (projeto gera um prompt final)

**Índices**:
```sql
CREATE INDEX idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX idx_projects_segment ON projects(segment);
CREATE INDEX idx_projects_site_type ON projects(site_type);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_projects_aluno_status ON projects(aluno_id, status);
CREATE INDEX idx_company_analysis_gin ON projects USING GIN (company_analysis);
```

**Constraints**:
```sql
ALTER TABLE projects ADD CONSTRAINT check_site_type 
CHECK (site_type IN ('corporativo', 'servicos', 'curso_online'));

ALTER TABLE projects ADD CONSTRAINT check_status 
CHECK (status IN ('draft', 'active', 'completed'));

ALTER TABLE projects ADD CONSTRAINT check_whatsapp_format 
CHECK (whatsapp ~ '^\(\d{2}\)\s\d{4,5}-\d{4}$');
```

---

## 3. TABELAS DO WORKFLOW

### 3.1 Tabela: briefings
**Descrição**: Armazena dados do briefing estratégico do projeto

```sql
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
```

**Relacionamento**: `1:1` com `projects`

### 3.2 Tabela: content_sections
**Descrição**: Armazena conteúdo gerado para diferentes seções do site

```sql
CREATE TABLE content_sections (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    section_key VARCHAR(100) NOT NULL,
    title VARCHAR(255),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Seções Típicas** (section_key):
- `home`: Página inicial
- `about`: Sobre nós
- `services`: Serviços
- `products`: Produtos
- `contact`: Contato
- `testimonials`: Depoimentos
- `portfolio`: Portfólio

**Relacionamento**: `N:1` com `projects`

### 3.3 Tabela: templates
**Descrição**: Configurações de template visual do projeto

```sql
CREATE TABLE templates (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    template_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Estrutura template_data**:
```json
{
  "colors": {
    "primary": "#3B82F6",
    "secondary": "#1F2937",
    "accent": "#10B981"
  },
  "typography": {
    "heading": "Inter",
    "body": "Inter"
  },
  "layout": {
    "header_style": "modern",
    "navigation": "horizontal",
    "footer_style": "minimal"
  },
  "sections": ["hero", "about", "services", "contact"]
}
```

### 3.4 Tabela: prompts
**Descrição**: Armazena o prompt final gerado para ferramentas de desenvolvimento

```sql
CREATE TABLE prompts (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    final_prompt TEXT,
    tool_target VARCHAR(50) DEFAULT 'replit', -- replit, cursor, lovable
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. TABELAS AUXILIARES

### 4.1 Tabela: sessions
**Descrição**: Gerenciamento de sessões de usuário (connect-pg-simple)

```sql
CREATE TABLE sessions (
    sid VARCHAR NOT NULL COLLATE "default",
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (sid)
);
```

**Índices**:
```sql
CREATE INDEX idx_sessions_expire ON sessions(expire);
```

### 4.2 Tabela: users (Legacy)
**Descrição**: Tabela mantida para compatibilidade (não utilizada ativamente)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 5. ESTRUTURA JSON DETALHADA

### 5.1 Campo: company_analysis (projects.company_analysis)
**Descrição**: Análise estruturada gerada pelo agente de IA

```json
{
  "apresentacao_empresa": {
    "nome_tratado": "string - Nome formatado da empresa",
    "personalidade_comunicacao": "enum - profissional|amigavel|tecnica|calorosa",
    "nivel_formalidade": "enum - casual|equilibrado|formal",
    "foco_principal": "enum - servicos|produtos|expertise|atendimento"
  },
  "diferencial_principal": {
    "tipo_diferencial": "enum - experiencia|especializacao|atendimento|localizacao|preco",
    "mensagem_diferencial": "string - Mensagem extraída da proposta",
    "prova_diferencial": "enum - tempo_mercado|certificacoes|volume_clientes|metodologia_unica"
  },
  "facilitacao_contato": {
    "motivacao_contato": "enum - orcamento|duvidas|consulta|agendamento",
    "urgencia_contato": "enum - baixa|media|alta",
    "tom_convite": "enum - convidativo|profissional|urgente|educativo"
  },
  "estrutura_site": {
    "secoes_necessarias": "array - ['Home', 'Sobre', 'Serviços', 'Contato']",
    "enfase_visual": "enum - credibilidade|modernidade|proximidade|profissionalismo",
    "call_to_action_principal": "string - CTA personalizado"
  }
}
```

**Validação JSON Schema**:
```sql
ALTER TABLE projects ADD CONSTRAINT check_company_analysis_structure
CHECK (
    company_analysis IS NULL OR (
        company_analysis ? 'apresentacao_empresa' AND
        company_analysis ? 'diferencial_principal' AND
        company_analysis ? 'facilitacao_contato' AND
        company_analysis ? 'estrutura_site'
    )
);
```

---

## 6. QUERIES OTIMIZADAS

### 6.1 Dashboard - Listar Projetos do Usuário
```sql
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
```

### 6.2 Análise por Segmento
```sql
SELECT 
    segment,
    COUNT(*) as total_projetos,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completados,
    AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600) as tempo_medio_horas
FROM projects
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY segment
ORDER BY total_projetos DESC;
```

### 6.3 Busca por Personalidade de Comunicação
```sql
SELECT 
    p.name,
    p.segment,
    p.company_analysis->'apresentacao_empresa'->>'personalidade_comunicacao' as personalidade,
    p.company_analysis->'apresentacao_empresa'->>'foco_principal' as foco
FROM projects p
WHERE p.company_analysis->'apresentacao_empresa'->>'personalidade_comunicacao' = 'calorosa'
AND p.status = 'active';
```

---

## 7. TRIGGERS E FUNÇÕES

### 7.1 Trigger: Atualizar updated_at
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
```

### 7.2 Função: Estatísticas do Projeto
```sql
CREATE OR REPLACE FUNCTION get_project_stats(user_id INTEGER)
RETURNS TABLE (
    total_projects INTEGER,
    completed_projects INTEGER,
    draft_projects INTEGER,
    most_common_segment TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::INTEGER as total,
        COUNT(CASE WHEN status = 'completed' THEN 1 END)::INTEGER as completed,
        COUNT(CASE WHEN status = 'draft' THEN 1 END)::INTEGER as draft,
        (SELECT segment FROM projects WHERE aluno_id = user_id 
         GROUP BY segment ORDER BY COUNT(*) DESC LIMIT 1) as common_segment
    FROM projects 
    WHERE aluno_id = user_id;
END;
$$ LANGUAGE plpgsql;
```

---

## 8. CONFIGURAÇÃO DRIZZLE ORM

### 8.1 Schema TypeScript (shared/schema.ts)
```typescript
import { pgTable, serial, varchar, text, timestamp, integer, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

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
  alunoId: integer('aluno_id').references(() => alunos.id, { onDelete: 'cascade' }).notNull(),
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

// Relacionamentos
export const alunosRelations = relations(alunos, ({ many }) => ({
  projects: many(projects)
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  aluno: one(alunos, {
    fields: [projects.alunoId],
    references: [alunos.id]
  }),
  briefings: many(briefings),
  contentSections: many(contentSections),
  templates: many(templates),
  prompts: many(prompts)
}));
```

### 8.2 Configuração de Conexão
```typescript
// lib/db.ts
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from '../shared/schema';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, { schema });
```

---

## 9. BACKUP E RECUPERAÇÃO

### 9.1 Estratégia de Backup
- **Frequência**: Backup automático diário via Neon
- **Retenção**: 30 dias de histórico
- **Tipo**: Backup completo + logs de transação
- **Localização**: Multi-region via Neon

### 9.2 Scripts de Backup Manual
```bash
# Backup completo
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Backup apenas dados
pg_dump --data-only $DATABASE_URL > data_backup_$(date +%Y%m%d_%H%M%S).sql

# Backup apenas schema
pg_dump --schema-only $DATABASE_URL > schema_backup_$(date +%Y%m%d_%H%M%S).sql
```

---

## 10. PERFORMANCE E MONITORAMENTO

### 10.1 Métricas de Performance
```sql
-- Query mais lentas
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;

-- Uso de índices
SELECT 
    indexrelname,
    idx_tup_read,
    idx_tup_fetch,
    idx_scan
FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC;

-- Tamanho das tabelas
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(tablename::regclass)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(tablename::regclass) DESC;
```

### 10.2 Otimizações Implementadas
- **Connection Pooling**: Via Neon automático
- **Índices Compostos**: Para queries frequentes
- **JSONB GIN**: Para queries na análise JSON
- **Particionamento**: Considerado para tabelas grandes (futuro)

---

## 11. MIGRAÇÃO E VERSIONAMENTO

### 11.1 Controle de Versão
```sql
CREATE TABLE schema_migrations (
    version VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 11.2 Script de Migração Drizzle
```bash
# Gerar migração
npx drizzle-kit generate:pg

# Aplicar migração
npx drizzle-kit push:pg

# Verificar status
npx drizzle-kit check:pg
```

---

## 12. SEGURANÇA

### 12.1 Configurações de Segurança
- **SSL**: Obrigatório via Neon
- **Row Level Security**: Implementado via aplicação
- **Prepared Statements**: Via Drizzle ORM
- **Sanitização**: Automática com ORM

### 12.2 Permissões de Usuário
```sql
-- Usuário aplicação (somente DML)
CREATE USER app_user WITH PASSWORD 'secure_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- Usuário leitura (apenas SELECT)
CREATE USER readonly_user WITH PASSWORD 'readonly_password';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_user;
```

---

Este documento de schema serve como referência completa para a estrutura de dados do sistema "Criador de Sites IA", incluindo relacionamentos, otimizações e boas práticas de PostgreSQL.