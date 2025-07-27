# PROMPT COMPLETO PARA CRIAÇÃO DO SISTEMA CRIADOR DE SITES IA

## MISSÃO PRINCIPAL
Desenvolva uma plataforma SaaS completa chamada "Criador de Sites IA" que automatiza a criação de sites profissionais através de análise empresarial inteligente e prompts otimizados. O sistema deve transformar dados básicos de empresas brasileiras em análises estruturadas e prompts perfeitos para ferramentas como Replit, Cursor e Lovable.

---

## ARQUITETURA TÉCNICA OBRIGATÓRIA

### Stack Tecnológico
- **Frontend**: React 18 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + TypeScript + PostgreSQL
- **Database**: PostgreSQL com Drizzle ORM (type-safe)
- **Autenticação**: JWT com cookies HTTP-only + BCrypt
- **Deploy**: Replit com workflows automatizados
- **Build**: Vite + esbuild para produção
- **State Management**: React Query (@tanstack/react-query)

### Estrutura de Pastas
```
/
├── client/src/          # Frontend React
├── server/              # Backend Express
├── shared/              # Schema e types compartilhados
├── attached_assets/     # Assets do usuário
└── documentação/        # Base de conhecimento
```

---

## SISTEMA DE IA - 5 AGENTES ESPECIALIZADOS

### 1. Agente de Resumo do Negócio
**Função**: Combinar input manual do usuário com dados empresariais
**Input**: Nome empresa + segmento + localização + tipo site + texto opcional do usuário
**Output**: Resumo profissional de 2-3 frases
**Lógica**: 
- Se usuário digitou texto: aprimorar com contexto empresarial
- Se campo vazio: gerar automático baseado em segmento + tipo de site

### 2. Agente de Proposta Estruturada
**Função**: Gerar proposta no formato específico de valor
**Input**: Resumo do negócio + todos dados anteriores
**Output**: "Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]"
**Execução**: Automática ao entrar na etapa 3

### 3. Agente de Descrição Detalhada
**Função**: Expandir proposta em descrição profissional
**Input**: Proposta estruturada + contexto completo anterior
**Output**: 2-3 parágrafos profissionais sobre a empresa
**Características**: Tom adequado ao segmento, credibilidade, call-to-action sutil

### 4. Agente de Objetivos do Site
**Função**: Definir objetivos estratégicos baseado em TODAS variáveis
**Input**: Todos dados coletados (empresa + resumo + proposta + descrição)
**Output**: Objetivos práticos e mensuráveis focados em conversão
**Foco**: Geração de leads via WhatsApp, credibilidade, autoridade

### 5. Agente de Análise Empresarial (JSON)
**Função**: Processar todos dados e gerar insights estruturados
**Input**: Conjunto completo de informações do projeto
**Output**: JSON estruturado com categorização psicográfica e estratégica

---

## WORKFLOW PRINCIPAL - 3 ETAPAS OBRIGATÓRIAS

### Etapa 1: Tipo do Site
**Interface**: Cards visuais com seleção única
**Opções**:
- **Site Corporativo**: Apresentação institucional e credibilidade
- **Site de Serviços**: Captação de clientes e demonstração expertise  
- **Site de Curso Online**: Educação e vendas de treinamentos

**Comportamento**: Auto-avanço imediato após seleção (sem botão "Próximo")

### Etapa 2: Dados da Empresa + Resumo IA
**Campos Obrigatórios**:
- Nome da empresa (será nome do projeto)
- Segmento (dropdown com 10+ opções)
- Localização (cidade, estado)
- WhatsApp (formato brasileiro obrigatório)
- Email (opcional)

**Campo Especial**: Resumo do Negócio
- Textarea com placeholder inteligente
- Botão "Gerar com IA" destacado
- Permite edição após geração
- Validação mínima de 10 caracteres

**Validação**: Todos campos obrigatórios + resumo preenchido

### Etapa 3: Geração Automática Sequencial
**Fluxo Automático**:
1. Usuário entra na etapa → proposta gerada automaticamente
2. Botão "Gerar Descrição" → chama agente de descrição
3. Botão "Gerar Objetivos" → chama agente de objetivos
4. Botão "Criar Projeto" → executa análise JSON + salva tudo

**Interface**: Cards com spinners, estados de loading, textos editáveis após geração

---

## ANÁLISE JSON ESTRUTURADA OBRIGATÓRIA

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
    "call_to_action_principal": "string - CTA personalizado para WhatsApp"
  }
}
```

---

## SEGMENTOS EMPRESARIAIS SUPORTADOS

### Lista Completa (10+ segmentos)
1. **Saúde e Bem-estar**: Clínicas, consultórios, terapeutas
2. **Tecnologia**: Desenvolvimento, consultoria, SaaS
3. **Educação**: Escolas, cursos, treinamentos
4. **Consultoria**: Business, RH, financeira
5. **Advocacia**: Escritórios, especialidades jurídicas
6. **Arquitetura**: Projetos, interiores, paisagismo
7. **Marketing**: Agências, freelancers, social media
8. **E-commerce**: Lojas online, marketplace
9. **Alimentação**: Restaurantes, delivery, catering
10. **Diversos Setores**: Outros negócios

### Características por Segmento
Cada segmento deve ter:
- Descrição específica para geração IA
- Palavras-chave características
- Tipo de público-alvo padrão
- Diferenciais comuns do setor
- Call-to-actions típicos

---

## WORKFLOW PÓS-CRIAÇÃO (4 ETAPAS)

### 1. Briefing Estratégico
**Campos**: Objetivos, público-alvo, diferenciais, cores preferidas, estilo visual, funcionalidades, referências
**Dados Pré-preenchidos**: Usar análise JSON + dados do projeto

### 2. Content (Geração de Conteúdo)
**Seções Obrigatórias**:
- Home (hero, valor, credibilidade)
- Sobre (história, missão, equipe)
- Diferenciais (vantagens competitivas)
- Serviços/Produtos (ofertas principais)
- Depoimentos (social proof)
- Contato (formulário, localização, WhatsApp)

**Geração**: Baseada em briefing + análise JSON + dados originais

### 3. Template Visual
**Configurações**: Layout, cores, tipografia, componentes
**Baseado**: Campo "enfase_visual" da análise JSON

### 4. Prompt Final
**Saída**: Prompt otimizado para Replit/Cursor/Lovable
**Inclui**: Análise JSON completa + todas seções + configurações visuais

---

## SCHEMA DE BANCO DE DADOS OBRIGATÓRIO

### Tabela: alunos
```sql
CREATE TABLE alunos (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- BCrypt hash
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: projects (Principal)
```sql
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER REFERENCES alunos(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    segment VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    site_type VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    whatsapp VARCHAR(20) NOT NULL,
    business_summary TEXT,
    business_proposal TEXT,
    business_description TEXT,
    site_objectives TEXT,
    company_analysis JSONB, -- Análise estruturada
    status VARCHAR(50) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Índices Obrigatórios
```sql
CREATE INDEX idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX idx_projects_segment ON projects(segment);
CREATE INDEX idx_company_analysis_gin ON projects USING GIN (company_analysis);
```

---

## SISTEMA DE AUTENTICAÇÃO OBRIGATÓRIO

### JWT + Cookies
- **Registro**: Nome, email único, senha (min 6 chars)
- **Login**: Email + senha com validação BCrypt
- **Token**: JWT 7 dias em cookie HTTP-only
- **Middleware**: Proteção todas rotas /api protegidas
- **Logout**: Limpeza cookie + invalidação client-side

### Endpoints Autenticação
```
POST /api/auth/register
POST /api/auth/login  
POST /api/auth/logout
GET /api/aluno (verificação sessão)
```

---

## API ENDPOINTS OBRIGATÓRIOS

### Geração IA
```
POST /api/ai/generate
Body: {
  type: 'business_summary|business_proposal|business_description|site_objectives|company_analysis',
  context: { /* dados específicos */ }
}
```

### Projetos
```
GET /api/projects (listar do usuário)
POST /api/projects (criar com análise)
GET /api/projects/:id (detalhes)
PATCH /api/projects/:id (atualizar)
DELETE /api/projects/:id (deletar em cascata)
```

### Workflow
```
GET/POST /api/projects/:id/briefing
GET/POST /api/projects/:id/content
GET/POST /api/projects/:id/template  
GET/POST /api/projects/:id/prompt
```

---

## REQUISITOS DE PERFORMANCE

### Tempos de Resposta
- **Páginas**: < 3 segundos carregamento
- **IA**: < 5 segundos resposta
- **APIs**: < 1 segundo queries banco

### Escalabilidade
- **Usuários**: 100+ simultâneos
- **Projetos**: 1000+ por dia
- **Rate Limiting**: 10 requests IA/min por usuário

### Otimizações
- **React Query**: Cache 5min, retry 3x
- **Índices**: PostgreSQL otimizados
- **Lazy Loading**: Componentes pesados
- **Debounce**: Inputs de busca

---

## INTERFACE DE USUÁRIO OBRIGATÓRIA

### Dashboard Principal
- **Header**: Logo + nome usuário + logout
- **Stats**: Total projetos, completados, em andamento
- **Lista**: Projetos com status, data, actions
- **CTA**: Botão "Criar Projeto" destacado

### Modal Wizard (3 Etapas)
- **Indicador**: Progresso visual 1→2→3
- **Navegação**: Voltar/Próximo com validação
- **Estados**: Loading, erro, sucesso
- **Responsivo**: Mobile-first design

### Componentes IA
- **Spinners**: Animações durante geração
- **Feedback**: Sucesso/erro claro
- **Edição**: Campos editáveis pós-geração
- **Rate Limit**: Mensagens quando bloqueado

---

## VALIDAÇÕES OBRIGATÓRIAS

### Frontend (Zod + React Hook Form)
```typescript
const projectSchema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  segment: z.enum(SEGMENTS),
  location: z.string().min(2, 'Localização obrigatória'),
  whatsapp: z.string().regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'WhatsApp inválido'),
  businessSummary: z.string().min(10, 'Resumo muito curto')
});
```

### Backend (Validação + Sanitização)
- **Middleware**: Validação Zod em todas rotas POST/PATCH
- **SQL Injection**: Prevenção via Drizzle ORM
- **XSS**: Sanitização inputs de texto
- **CSRF**: Proteção via cookies SameSite

---

## EXPERIÊNCIA DO USUÁRIO OBRIGATÓRIA

### Fluxo Principal Sem Fricção
1. **Login/Registro**: 1 tela, validação instantânea
2. **Dashboard**: Visão clara dos projetos
3. **Wizard**: 3 etapas lineares, auto-salvamento
4. **IA**: Geração rápida com feedback visual
5. **Resultado**: Projeto criado, redirecionamento workflow

### Estados de Interface
- **Loading**: Spinners com tempo estimado
- **Erro**: Mensagens claras em português
- **Sucesso**: Feedback positivo + próxima ação
- **Vazio**: Empty states com call-to-action

### Responsividade
- **Mobile**: Primeira prioridade de design
- **Tablet**: Adaptação intermediária
- **Desktop**: Aproveitamento espaço total

---

## DIFERENCIAIS COMPETITIVOS OBRIGATÓRIOS

### 1. Análise Psicográfica
- Categorização personalidade comunicação
- Detecção nível formalidade adequado
- Insights sobre diferencial principal

### 2. Geração Sequencial Contextual
- Cada agente usa output do anterior
- Construção progressiva de conhecimento
- Refinamento contínuo da análise

### 3. JSON Estruturado para Reuso
- Insights categorizados e reutilizáveis
- Base para futuras funcionalidades
- Analytics de padrões empresariais

### 4. Prompts Otimizados por Ferramenta
- Templates específicos Replit/Cursor/Lovable
- Instruções técnicas detalhadas
- Configurações de projeto incluídas

### 5. Foco Mercado Brasileiro
- Segmentos locais específicos
- Linguagem e cultura adaptadas
- WhatsApp como canal principal

---

## TESTES E VALIDAÇÃO OBRIGATÓRIOS

### Testes Funcionais
- [ ] Registro e login funcionam perfeitamente
- [ ] Wizard 3 etapas completa sem erros
- [ ] 5 agentes IA geram conteúdo adequado
- [ ] Análise JSON estruturada correta
- [ ] Workflow pós-criação funcional

### Testes de Performance
- [ ] Páginas carregam < 3s
- [ ] IA responde < 5s
- [ ] 50+ usuários simultâneos suportados
- [ ] Rate limiting funciona corretamente

### Testes de Segurança
- [ ] Autenticação JWT segura
- [ ] Senhas hasheadas BCrypt
- [ ] Usuários só acessam próprios dados
- [ ] Validação server-side todas entradas

---

## ENTREGÁVEIS FINAIS OBRIGATÓRIOS

### 1. Sistema Funcionando
- Login/registro operacional
- Criação projetos com IA
- Workflow completo 4 etapas
- Interface responsiva

### 2. Documentação Técnica
- Schema banco de dados
- API endpoints
- Componentes React
- Guia deployment

### 3. Base de Conhecimento
- Arquitetura sistema
- Casos de uso por segmento
- Exemplos práticos
- Troubleshooting

### 4. Sistema Escalável
- Performance otimizada
- Segurança implementada
- Monitoramento básico
- Backup automático

---

## OBSERVAÇÕES CRÍTICAS

### Prioridade Absoluta
1. **UX fluida**: Zero fricção na criação de projetos
2. **IA confiável**: Geração consistente e relevante
3. **Performance**: Sistema rápido e responsivo
4. **Segurança**: Dados protegidos e acesso controlado

### Evitar Armadilhas
- **Over-engineering**: Manter simplicidade essencial
- **IA inconsistente**: Validar outputs antes salvar
- **Performance**: Otimizar queries e caching
- **UX confusa**: Testar fluxo com usuários reais

### Sucesso Definido Por
- Usuário cria projeto completo em < 5 minutos
- IA gera conteúdo relevante 90%+ das vezes
- Sistema suporta crescimento sem refatoração major
- Zero erros críticos em produção

---

**Este prompt deve resultar em uma plataforma SaaS profissional, escalável e focada em resultados reais para empresários brasileiros que precisam de sites de qualidade.**