# Metacódigo JSON - Sistema Criador de Sites IA

## 📋 Estrutura Completa do JSON Gerado

```typescript
interface ProjectCompleteData {
  project: ProjectEntity;
  briefing: BriefingEntity;
  contentSections: ContentSectionEntity[];
}

interface ProjectEntity {
  id: number;                    // Auto-incrementado
  alunoId: number;              // Referência ao usuário autenticado
  name: string;                 // Nome do projeto (igual ao companyName)
  clientName: string;           // Nome do cliente (igual ao companyName)
  companyName: string;          // Nome da empresa
  siteType: SiteType;           // Tipo do site
  segment: BusinessSegment;     // Segmento de negócio
  location: string;             // Localização (cidade + estado)
  email: string | null;         // Email opcional
  whatsapp: string;             // WhatsApp obrigatório
  businessDescription: string;  // Descrição gerada pela IA
  siteObjectives: string;       // Objetivos gerados pela IA
  status: ProjectStatus;        // Status atual do projeto
  currentStep: number;          // Etapa atual (1-3)
  createdAt: string;           // ISO timestamp
  updatedAt: string;           // ISO timestamp
  completedAt: string | null;  // ISO timestamp quando finalizado
}

interface BriefingEntity {
  id: number;                   // Auto-incrementado
  projectId: number;            // Referência ao projeto
  siteObjective: string;        // Objetivo específico do site
  targetAudience: string;       // Público-alvo definido
  differentials: string;        // Diferenciais competitivos
  preferredColors: string;      // Paleta de cores preferida
  visualStyle: string;          // Estilo visual desejado
  features: string;             // Funcionalidades desejadas
  references: string;           // Referências visuais
}

interface ContentSectionEntity {
  id: number;                   // Auto-incrementado
  projectId: number;            // Referência ao projeto
  sectionKey: SectionKey;       // Chave única da seção
  sectionName: string;          // Nome legível da seção
  content: string;              // Conteúdo gerado pela IA
  createdAt: string;           // ISO timestamp
  updatedAt: string;           // ISO timestamp
}

// Enums e Types
type SiteType = 'corporativo' | 'servicos' | 'curso_online';

type BusinessSegment = 
  | 'Veterinária e Pet Shop'
  | 'Tecnologia'
  | 'Medicina e Saúde'
  | 'Educação'
  | 'Advocacia e Direito'
  | 'Consultoria'
  | 'E-commerce'
  | 'Alimentação'
  | 'Construção Civil'
  | 'Beleza e Estética';

type ProjectStatus = 'briefing' | 'conteudo' | 'prompt' | 'concluido';

type SectionKey = 
  | 'home'
  | 'sobre'
  | 'sobre-mim'
  | 'diferenciais'
  | 'servicos'
  | 'portfolio'
  | 'depoimentos'
  | 'contato'
  | 'problema'
  | 'solucao'
  | 'beneficios'
  | 'conteudo'
  | 'instrutor'
  | 'oferta';
```

## 🔄 Fluxo de Geração de Dados

### 1. Entrada do Usuário
```json
{
  "companyName": "string",      // Nome da empresa
  "siteType": "SiteType",       // Tipo do site
  "segment": "BusinessSegment", // Segmento de negócio
  "location": "string",         // Localização
  "email": "string?",           // Email (opcional)
  "whatsapp": "string"          // WhatsApp (obrigatório)
}
```

### 2. Processamento IA
```typescript
// Geração automática via IA
businessDescription = generateBusinessDescription({
  companyName, segment, location, siteType
});

siteObjectives = generateSiteObjectives({
  companyName, segment, siteType, location, businessDescription
});
```

### 3. Dados Pré-definidos (Briefing)
```json
{
  "siteObjective": "Gerar leads qualificados e aumentar a visibilidade da marca no mercado digital.",
  "targetAudience": "Empresas de médio porte e profissionais que buscam soluções de qualidade.",
  "differentials": "Atendimento personalizado, experiência consolidada no mercado e soluções inovadoras.",
  "preferredColors": "Azul corporativo, branco e cinza",
  "visualStyle": "Moderno, profissional e clean",
  "features": "Formulário de contato, integração WhatsApp, galeria de serviços",
  "references": "Sites corporativos modernos com design limpo e funcional"
}
```

### 4. Geração de Seções por Tipo de Site

#### Site Corporativo
```json
{
  "sections": ["home", "sobre", "diferenciais", "servicos", "depoimentos", "contato"]
}
```

#### Site de Serviços
```json
{
  "sections": ["home", "sobre-mim", "servicos", "portfolio", "depoimentos", "contato"]
}
```

#### Landing Page de Curso
```json
{
  "sections": ["home", "problema", "solucao", "beneficios", "conteudo", "instrutor", "depoimentos", "oferta"]
}
```

## 🎯 Prompts de IA Utilizados

### Descrição do Negócio
```
Você é um especialista em marketing digital e copywriting. 
Crie uma descrição profissional e atrativa para a empresa "${companyName}".

INFORMAÇÕES:
- Nome: ${companyName}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de site: ${siteType}

INSTRUÇÕES:
1. 80-120 palavras
2. Linguagem profissional mas acessível
3. Destaque principais serviços/produtos
4. Mencione diferenciais competitivos
5. Inclua benefícios para o cliente
6. Tom confiante e credível
7. NÃO use clichês
8. Seja específico
```

### Objetivos do Site
```
Você é um consultor de estratégia digital. 
Defina objetivos claros e específicos para o site da empresa "${companyName}".

CONTEXTO:
- Nome: ${companyName}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de site: ${siteType}
- Descrição: ${businessDescription}

INSTRUÇÕES:
1. 60-100 palavras
2. Objetivos práticos e mensuráveis
3. Priorize: apresentação da marca, contato via WhatsApp, credibilidade
4. Mencione integração WhatsApp
5. Linguagem orientada a resultados
6. Evite formulários
```

## 📊 Estrutura de Banco de Dados

### Tabelas Principais
```sql
-- Projetos
projects (
  id SERIAL PRIMARY KEY,
  aluno_id INTEGER REFERENCES alunos(id),
  name VARCHAR NOT NULL,
  company_name VARCHAR NOT NULL,
  site_type VARCHAR NOT NULL,
  segment VARCHAR NOT NULL,
  location VARCHAR NOT NULL,
  whatsapp VARCHAR NOT NULL,
  business_description TEXT,
  site_objectives TEXT,
  status VARCHAR DEFAULT 'briefing',
  current_step INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Briefings estratégicos
briefings (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  site_objective TEXT,
  target_audience TEXT,
  differentials TEXT,
  preferred_colors VARCHAR,
  visual_style VARCHAR,
  features TEXT,
  references TEXT
);

-- Seções de conteúdo
content_sections (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  section_key VARCHAR NOT NULL,
  section_name VARCHAR NOT NULL,
  content TEXT
);
```

## 🚀 Exemplo de JSON Final Gerado

```json
{
  "project": {
    "id": 19,
    "name": "IDEVA",
    "companyName": "IDEVA",
    "siteType": "corporativo",
    "segment": "Tecnologia",
    "location": "São Paulo SP",
    "whatsapp": "(61) 98150-8486",
    "businessDescription": "A IDEVA atua no mercado de Tecnologia...",
    "siteObjectives": "Apresentar a marca IDEVA como referência...",
    "status": "prompt",
    "currentStep": 3
  },
  "briefing": {
    "siteObjective": "Gerar leads qualificados...",
    "targetAudience": "Empresas de médio porte...",
    "preferredColors": "Azul corporativo, branco e cinza",
    "visualStyle": "Moderno, profissional e clean"
  },
  "contentSections": [
    {
      "sectionKey": "home",
      "sectionName": "Home",
      "content": "Bem-vindos à IDEVA! Somos uma empresa líder..."
    },
    {
      "sectionKey": "sobre",
      "sectionName": "Sobre", 
      "content": "A IDEVA nasceu da paixão por Tecnologia..."
    }
  ]
}
```

Este metacódigo define toda a estrutura de dados do sistema de criação de sites IA, desde a entrada do usuário até o JSON final gerado.