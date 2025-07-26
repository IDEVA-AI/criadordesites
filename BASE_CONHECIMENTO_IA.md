# BASE DE CONHECIMENTO - CRIADOR DE SITES IA
## Documentação Completa para Treinamento de Inteligência Artificial

---

## 1. VISÃO GERAL DO PROJETO

### Propósito
Sistema SaaS que coleta dados empresariais e gera sites profissionais usando inteligência artificial. O foco é transformar informações básicas da empresa em análises estruturadas e prompts otimizados para ferramentas como Replit, Cursor e Lovable.

### Público-Alvo
- Empresários que precisam de sites profissionais
- Agências digitais que querem automatizar criação de sites
- Freelancers que desenvolvem sites para clientes
- Usuários brasileiros (sistema em português)

### Valor Único
- **Análise Inteligente**: Processa dados empresariais e gera insights estruturados em JSON
- **4 Agentes IA Especializados**: Sistema sequencial que evolui informações básicas em conteúdo profissional
- **Workflow Otimizado**: 3 etapas simples que coletam tudo necessário para criação de sites

---

## 2. ARQUITETURA TÉCNICA

### Stack Tecnológico
```
Frontend:
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- Wouter (roteamento)
- React Query (estado servidor)
- React Hook Form + Zod (formulários)

Backend:
- Express.js + TypeScript
- PostgreSQL + Drizzle ORM
- Neon Database (serverless)
- JWT Authentication
- BCrypt (senha)

Build & Deploy:
- Vite (frontend)
- esbuild (backend)
- Replit (hospedagem)
```

### Estrutura de Pastas
```
├── client/               # Frontend React
│   ├── src/
│   │   ├── components/   # Componentes reutilizáveis
│   │   ├── pages/        # Páginas principais
│   │   ├── hooks/        # Custom hooks
│   │   └── lib/          # Utilities
├── server/               # Backend Express
│   ├── routes.ts         # API endpoints
│   ├── storage.ts        # Database operations
│   └── index.ts          # Server entry point
├── shared/               # Código compartilhado
│   └── schema.ts         # Database schema
```

### Banco de Dados (PostgreSQL)
```sql
-- Tabela de usuários (alunos)
alunos:
- id (serial primary key)
- email (varchar, unique)
- password (varchar, hashed)
- name (varchar)

-- Tabela principal de projetos
projects:
- id (serial primary key)
- alunoId (foreign key → alunos.id)
- name (varchar) - Nome da empresa
- clientName (varchar) - Mesmo que name
- segment (varchar) - Segmento de atuação
- location (varchar) - Localização
- siteType (varchar) - Tipo do site
- email (varchar) - Email opcional
- whatsapp (varchar) - WhatsApp obrigatório
- businessSummary (text) - Resumo manual/IA
- businessProposal (text) - Proposta estruturada
- businessDescription (text) - Descrição detalhada
- siteObjectives (text) - Objetivos do site
- companyAnalysis (jsonb) - Análise estruturada em JSON
- status (varchar) - Status do projeto
- createdAt (timestamp)

-- Tabelas de workflow (briefings, content, templates, prompts)
briefings, content_sections, templates, prompts:
- Estruturas para armazenar dados das etapas de desenvolvimento
```

---

## 3. SISTEMA DE 4 AGENTES IA

### Agente 1: Resumo do Negócio
**Endpoint**: `/api/ai/generate` (type: 'business_summary')

**Função**: Combina input manual do usuário com dados da empresa coletados

**Input**:
- companyName: Nome da empresa
- segment: Segmento de atuação  
- location: Localização
- siteType: Tipo do site
- userInput: Texto digitado pelo usuário

**Lógica**:
- Se usuário digitou texto (>10 chars): Aprimora com contexto empresarial
- Se campo vazio: Gera resumo baseado em segmento + tipo de site
- Usa descrições específicas por segmento (Saúde, Tecnologia, Educação, etc.)

**Output**: Texto de 2-3 frases profissionais sobre a empresa

### Agente 2: Proposta Estruturada
**Endpoint**: `/api/ai/generate` (type: 'business_proposal')

**Função**: Gera proposta no formato estruturado específico

**Formato Obrigatório**: 
"Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]"

**Input**:
- Todos os dados da empresa (nome, segmento, localização, tipo)
- businessSummary: Resumo gerado/editado pelo usuário

**Lógica**:
- Identifica público-alvo baseado no segmento
- Define problemas comuns do segmento
- Propõe soluções específicas
- Menciona benefícios tangíveis
- Aborda objeções típicas

**Output**: Frase estruturada seguindo formato exato

### Agente 3: Descrição Detalhada
**Endpoint**: `/api/ai/generate` (type: 'business_description')

**Função**: Expande proposta em descrição profissional completa

**Input**:
- Todos dados anteriores
- businessProposal: Proposta estruturada gerada
- Contexto completo da empresa

**Lógica**:
- Usa descrições específicas por segmento (10+ segmentos predefinidos)
- Incorpora proposta como base
- Adiciona detalhes sobre metodologia e diferenciais
- Mantém tom profissional e convincente

**Output**: 2-3 parágrafos profissionais sobre a empresa

### Agente 4: Objetivos do Site
**Endpoint**: `/api/ai/generate` (type: 'site_objectives')

**Função**: Define objetivos estratégicos baseado em TODAS as variáveis

**Input**:
- companyName, segment, location, siteType
- businessSummary, businessProposal, businessDescription
- Contexto completo de todas as etapas

**Lógica**:
- Objetivos específicos por tipo de site
- Foco em WhatsApp como canal principal
- Prioriza credibilidade e geração de leads
- Menciona integração com WhatsApp quando aplicável

**Output**: Texto focado em resultados práticos e mensuráveis

### Agente 5: Análise Empresarial (JSON)
**Endpoint**: `/api/ai/generate` (type: 'company_analysis')

**Função**: Analisa TODOS os dados e gera JSON estruturado com insights

**Input**: Todas as variáveis coletadas nas etapas anteriores

**Output JSON Estruturado**:
```json
{
  "apresentacao_empresa": {
    "nome_tratado": "string",
    "personalidade_comunicacao": "profissional|amigavel|tecnica|calorosa",
    "nivel_formalidade": "casual|equilibrado|formal",
    "foco_principal": "servicos|produtos|expertise|atendimento"
  },
  "diferencial_principal": {
    "tipo_diferencial": "experiencia|especializacao|atendimento|localizacao|preco",
    "mensagem_diferencial": "string extraída da proposta",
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
    "call_to_action_principal": "string personalizada"
  }
}
```

**Lógica de Análise**:
- **Personalidade**: Analisa palavras-chave no conteúdo total
- **Formalidade**: Determina baseado em segmento e linguagem
- **Diferencial**: Extrai da proposta usando regex
- **Contato**: Adapta por tipo de site (curso_online = educativo)
- **Estrutura**: Define seções baseado em foco principal

---

## 4. WORKFLOW DE CRIAÇÃO DE PROJETO

### Etapa 1: Tipo do Site
**Interface**: Cards visuais com ícones coloridos

**Opções**:
1. **Corporativo** (azul): Apresentação institucional
2. **Serviços** (roxo): Prestação de serviços
3. **Curso Online** (verde): Educação/treinamento

**Comportamento**: Auto-avança para etapa 2 ao selecionar

### Etapa 2: Dados da Empresa
**Campos Obrigatórios**:
- Nome da Empresa (usado como nome do projeto)
- Segmento (10+ opções: Saúde, Tecnologia, Educação, etc.)
- Localização (cidade/estado)  
- WhatsApp (contato principal)
- Resumo do Negócio (com botão IA)

**Campo Opcional**: E-mail

**Botão IA - Resumo**:
- Ativa após preencher dados básicos
- Combina input manual com dados empresariais
- Estados visuais: loading, animação pulse

### Etapa 3: Configuração Final Inteligente
**4 Gerações Sequenciais**:

1. **Proposta** (automática ao entrar)
2. **Descrição** (botão IA)
3. **Objetivos** (botão IA) 
4. **Análise JSON** (silenciosa na criação)

**Fluxo de Execução**:
1. Usuário chega na etapa 3
2. Sistema gera proposta automaticamente
3. Usuário pode editar proposta
4. Clica "Gerar IA" para descrição (usa proposta + contexto)
5. Clica "Gerar IA" para objetivos (usa tudo anterior)
6. Ao criar projeto: executa análise JSON completa
7. Salva no banco com todos os dados + análise

---

## 5. SEGMENTOS SUPORTADOS

### Lista Completa com Descrições IA:
1. **Saúde e Bem-estar**: Cuidado, tecnologia de ponta, equipe qualificada
2. **Tecnologia**: Inovação, transformação digital, vanguarda
3. **Educação**: Formação profissional, metodologias modernas, excelência
4. **Consultoria**: Estratégia personalizada, análises precisas, soluções eficazes
5. **Advocacia**: Ética, transparência, compromisso total
6. **Arquitetura**: Funcionalidade, estética, sustentabilidade
7. **Marketing**: Estratégias integradas, engajamento, resultados mensuráveis
8. **E-commerce**: Otimização, conversões, experiência do cliente
9. **Alimentação**: Qualidade superior, sabor, nutrição
10. **Diversos Setores**: Versatilidade, adaptação, soluções específicas

---

## 6. COMPONENTES DE INTERFACE

### CreateProjectModal.tsx
**Responsabilidades**:
- Gerencia wizard de 3 etapas
- Estados de loading e validação
- Integração com 4 agentes IA
- Navegação entre etapas

**Estados Importantes**:
- currentStep (1-3)
- selectedSiteType
- projectData (todos os campos)
- generateAI.isPending (loading states)

**Funções Principais**:
- handleGenerateBusinessSummary()
- handleGenerateBusinessProposal() 
- handleGenerateBusinessDescription()
- handleGenerateSiteObjectives()
- handleCreateProject() (inclui análise JSON)

### Dashboard.tsx
**Funcionalidades**:
- Lista projetos do usuário
- Botão "Criar Projeto" (abre modal)
- Navegação para projetos existentes

### Sistema de Autenticação
**Login/Register**:
- JWT tokens em HTTP-only cookies
- BCrypt para senhas
- Sessões de 7 dias
- Integração com tabela alunos

---

## 7. APIS E ENDPOINTS

### Autenticação
```
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout
GET /api/aluno (verificar sessão)
```

### Projetos
```
GET /api/projects (listar projetos do usuário)
POST /api/projects (criar novo projeto)
GET /api/projects/:id (detalhes do projeto)
```

### Geração IA
```
POST /api/ai/generate
Body: {
  type: "business_summary|business_proposal|business_description|site_objectives|company_analysis",
  context: { dados específicos }
}
```

### Workflow (após criação)
```
GET /api/projects/:id/briefing
POST /api/projects/:id/briefing
GET /api/projects/:id/content
POST /api/projects/:id/content
etc...
```

---

## 8. REGRAS DE NEGÓCIO

### Validações
- Nome da empresa vira nome do projeto
- WhatsApp é obrigatório (canal principal)
- Resumo do negócio é obrigatório
- Todos campos da etapa 3 são obrigatórios

### Fluxo de Dados
1. **Coleta** → Dados básicos (etapas 1-2)
2. **Enriquecimento** → IA gera conteúdo profissional (etapa 3)
3. **Análise** → JSON estruturado com insights (criação)
4. **Armazenamento** → Banco com todos dados + análise
5. **Workflow** → Usuário segue para briefing/content/prompt

### Estados do Projeto
- "draft": Em criação
- "active": Ativo/em desenvolvimento  
- "completed": Finalizado

---

## 9. PADRÕES DE COMUNICAÇÃO

### Tom de Voz
- **Profissional mas acessível**
- **Português brasileiro**
- **Linguagem direta e objetiva**
- **Sem emojis na interface**

### Mensagens de Feedback
- Loading: "Gerando..." com spinner
- Sucesso: Atualização visual imediata
- Erro: Mensagens claras em português
- Estados vazios: Orientações claras

### UX/UI Guidelines
- **Cores**: Azul corporativo, verde (IA), gradientes sutis
- **Ícones**: Lucide React (consistência)
- **Componentes**: shadcn/ui (acessibilidade)
- **Responsividade**: Mobile-first
- **Loading States**: Spinners, animações pulse

---

## 10. CASOS DE USO TÍPICOS

### Usuário Iniciante
1. Faz cadastro/login
2. Clica "Criar Projeto" 
3. Escolhe tipo de site
4. Preenche dados básicos
5. Usa botão IA para gerar resumo
6. Avança para etapa 3
7. Edita proposta auto-gerada
8. Gera descrição e objetivos com IA
9. Cria projeto (análise automática)
10. Segue para workflow de desenvolvimento

### Usuário Experiente
1. Login rápido
2. Novo projeto
3. Preenche dados completos manualmente
4. Usa IA apenas para refinar conteúdo
5. Personaliza todos os campos
6. Cria projeto otimizado

### Agência Digital
1. Múltiplos projetos para clientes
2. Usa IA como base, personaliza depois
3. Aproveita análise JSON para insights
4. Gera prompts otimizados para desenvolvimento
5. Escala criação de sites para clientes

---

## 11. INTEGRAÇÃO COM FERRAMENTAS DE DESENVOLVIMENTO

### Objetivo Final
Gerar prompts otimizados para:
- **Replit**: Desenvolvimento full-stack
- **Cursor**: IDE com IA
- **Lovable**: No-code/low-code
- **ChatGPT/Claude**: Assistentes gerais

### Formato do Prompt Final
```
EMPRESA: [Nome]
SEGMENTO: [Segmento]
TIPO: [Site corporativo/serviços/curso]

PROPOSTA: [Proposta estruturada]
DESCRIÇÃO: [Descrição detalhada]
OBJETIVOS: [Objetivos específicos]

ANÁLISE TÉCNICA:
[JSON estruturado com insights]

INSTRUÇÕES PARA DESENVOLVIMENTO:
- Criar site responsivo
- Integrar WhatsApp
- Focar em [enfase_visual]
- CTA principal: [call_to_action_principal]
- Seções: [secoes_necessarias]
```

---

## 12. MÉTRICAS E MONITORAMENTO

### KPIs do Sistema
- Projetos criados por dia/mês
- Taxa de conclusão do wizard (3 etapas)
- Uso dos botões IA por etapa
- Tempo médio de criação de projeto
- Segmentos mais populares

### Performance
- Tempo de resposta das APIs IA
- Cache de consultas repetidas
- Otimização de queries do banco
- Estados de loading responsivos

---

## 13. ROADMAP E EVOLUTIÇÕES

### Funcionalidades Implementadas ✅
- Sistema de 4 agentes IA sequenciais
- Workflow de 3 etapas otimizado
- Análise JSON estruturada automática
- Integração com banco PostgreSQL
- Interface responsiva e profissional

### Próximas Implementações 🔄
- Geração de prompts finais otimizados
- Templates visuais de sites
- Integração com OpenAI API
- Sistema de exportação/compartilhamento
- Analytics de uso do sistema

### Possíveis Melhorias 💡
- Integração com APIs de WhatsApp
- Geração de mockups visuais
- Sistema de colaboração (equipes)
- Versionamento de projetos
- Marketplace de templates

---

Esta base de conhecimento fornece contexto completo para treinar uma IA que possa:
1. **Entender** a arquitetura e funcionalidades
2. **Replicar** o comportamento dos agentes
3. **Expandir** o sistema com novas funcionalidades
4. **Manter** consistência com padrões existentes
5. **Otimizar** performance e experiência do usuário

O sistema está projetado para ser escalável, mantível e focado na geração de valor real para usuários que precisam de sites profissionais.