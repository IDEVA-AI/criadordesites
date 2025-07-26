# LEVANTAMENTO DE REQUISITOS - CRIADOR DE SITES IA
## Documento de Especificação de Requisitos de Sistema

**Projeto**: Criador de Sites IA  
**Versão**: 1.0  
**Data**: 25 de Julho de 2025  
**Responsável**: Equipe de Desenvolvimento  

---

## 1. INTRODUÇÃO

### 1.1 Propósito do Documento
Este documento define os requisitos funcionais e não-funcionais do sistema "Criador de Sites IA", uma plataforma SaaS que automatiza a criação de sites profissionais através de inteligência artificial.

### 1.2 Escopo do Sistema
O sistema coleta dados empresariais em um workflow de 3 etapas e utiliza 4 agentes de IA especializados para gerar análises estruturadas e prompts otimizados para ferramentas de desenvolvimento como Replit, Cursor e Lovable.

### 1.3 Público-Alvo
- **Primário**: Empresários brasileiros que precisam de sites profissionais
- **Secundário**: Agências digitais e freelancers que desenvolvem sites para clientes
- **Terciário**: Desenvolvedores que usam ferramentas de IA para criação de websites

### 1.4 Definições e Acrônimos
- **SaaS**: Software as a Service
- **IA**: Inteligência Artificial
- **JWT**: JSON Web Token
- **JSONB**: JSON Binary (PostgreSQL)
- **API**: Application Programming Interface
- **UI/UX**: User Interface/User Experience

---

## 2. REQUISITOS FUNCIONAIS

### 2.1 Sistema de Autenticação

#### RF001 - Cadastro de Usuário
**Descrição**: O sistema deve permitir que novos usuários se cadastrem na plataforma  
**Entradas**: Nome completo, email, senha (mínimo 6 caracteres)  
**Saídas**: Conta criada e usuário logado automaticamente  
**Regras**:
- Email deve ser único no sistema
- Senha deve ser hasheada com BCrypt
- Gerar token JWT com validade de 7 dias
- Armazenar token em cookie HTTP-only

#### RF002 - Login de Usuário  
**Descrição**: O sistema deve autenticar usuários cadastrados  
**Entradas**: Email e senha  
**Saídas**: Acesso à plataforma com sessão ativa  
**Regras**:
- Validar credenciais contra banco de dados
- Gerar novo token JWT em login bem-sucedido
- Redirecionar para dashboard após login

#### RF003 - Logout de Usuário
**Descrição**: O sistema deve permitir que usuários encerrem sua sessão  
**Entradas**: Solicitação de logout  
**Saídas**: Sessão encerrada e redirecionamento para login  
**Regras**:
- Limpar cookie de autenticação
- Invalidar token do lado do cliente

#### RF004 - Verificação de Sessão
**Descrição**: O sistema deve verificar se usuário está autenticado  
**Entradas**: Token JWT do cookie  
**Saídas**: Dados do usuário logado ou erro de autenticação  
**Regras**:
- Validar token JWT em cada requisição protegida
- Retornar dados do usuário se token válido

### 2.2 Gerenciamento de Projetos

#### RF005 - Listagem de Projetos
**Descrição**: O sistema deve exibir todos os projetos do usuário logado  
**Entradas**: Usuário autenticado  
**Saídas**: Lista de projetos com informações básicas  
**Regras**:
- Mostrar apenas projetos do usuário logado
- Ordenar por data de criação (mais recente primeiro)
- Exibir status, nome da empresa e segmento

#### RF006 - Criação de Projeto (Etapa 1 - Tipo do Site)
**Descrição**: O sistema deve permitir seleção do tipo de site  
**Entradas**: Seleção de uma das opções disponíveis  
**Saídas**: Avançar automaticamente para etapa 2  
**Opções**:
- Site Corporativo: Apresentação institucional
- Site de Serviços: Prestação de serviços
- Site de Curso Online: Educação e treinamentos
**Regras**:
- Seleção obrigatória para prosseguir
- Auto-avanço para próxima etapa ao selecionar

#### RF007 - Criação de Projeto (Etapa 2 - Dados da Empresa)
**Descrição**: O sistema deve coletar informações básicas da empresa  
**Entradas**: Nome, segmento, localização, WhatsApp, email (opcional), resumo do negócio  
**Saídas**: Dados validados e salvos temporariamente  
**Regras**:
- Nome da empresa será usado como nome do projeto
- WhatsApp é obrigatório (canal principal de contato)
- Segmento deve ser selecionado de lista predefinida
- Resumo do negócio pode ser gerado por IA

#### RF008 - Geração IA de Resumo do Negócio
**Descrição**: O sistema deve gerar resumo inteligente do negócio  
**Entradas**: Dados da empresa preenchidos + input manual opcional  
**Saídas**: Resumo profissional de 2-3 frases  
**Regras**:
- Se usuário digitou texto: aprimorar com contexto empresarial
- Se campo vazio: gerar baseado em segmento + tipo de site
- Permitir edição do resultado gerado

#### RF009 - Criação de Projeto (Etapa 3 - Configuração Final)
**Descrição**: O sistema deve gerar conteúdo profissional via IA  
**Entradas**: Todos dados das etapas anteriores  
**Saídas**: Proposta estruturada, descrição detalhada e objetivos do site  
**Regras**:
- Proposta gerada automaticamente ao entrar na etapa
- Descrição e objetivos gerados via botões IA específicos
- Todos campos devem ser preenchidos para criar projeto

#### RF010 - Geração IA de Proposta Estruturada
**Descrição**: O sistema deve gerar proposta no formato específico  
**Entradas**: Dados completos da empresa e resumo do negócio  
**Saídas**: Proposta no formato "Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]"  
**Regras**:
- Execução automática ao entrar na etapa 3
- Baseado em segmento e tipo de site
- Permitir edição manual após geração

#### RF011 - Geração IA de Descrição Detalhada
**Descrição**: O sistema deve expandir a proposta em descrição profissional  
**Entradas**: Proposta estruturada + contexto completo anterior  
**Saídas**: Descrição de 2-3 parágrafos sobre a empresa  
**Regras**:
- Usar proposta como base principal
- Incorporar dados de segmento específico
- Manter tom profissional e convincente

#### RF012 - Geração IA de Objetivos do Site
**Descrição**: O sistema deve definir objetivos estratégicos do site  
**Entradas**: Todas as variáveis coletadas nas etapas anteriores  
**Saídas**: Objetivos práticos e mensuráveis  
**Regras**:
- Focar em geração de leads via WhatsApp
- Priorizar credibilidade e conversão
- Adaptar por tipo de site (corporativo/serviços/curso)

#### RF013 - Análise Empresarial JSON
**Descrição**: O sistema deve gerar análise estruturada completa  
**Entradas**: Todos os dados coletados no projeto  
**Saídas**: JSON estruturado com insights categorizados  
**Estrutura JSON**:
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
    "mensagem_diferencial": "string",
    "prova_diferencial": "tempo_mercado|certificacoes|volume_clientes|metodologia_unica"
  },
  "facilitacao_contato": {
    "motivacao_contato": "orcamento|duvidas|consulta|agendamento",
    "urgencia_contato": "baixa|media|alta",
    "tom_convite": "convidativo|profissional|urgente|educativo"
  },
  "estrutura_site": {
    "secoes_necessarias": ["array de strings"],
    "enfase_visual": "credibilidade|modernidade|proximidade|profissionalismo",
    "call_to_action_principal": "string"
  }
}
```

#### RF014 - Criação Final do Projeto
**Descrição**: O sistema deve salvar projeto completo no banco de dados  
**Entradas**: Todos dados validados + análise JSON  
**Saídas**: Projeto criado e redirecionamento para workflow  
**Regras**:
- Executar análise JSON automaticamente antes de salvar
- Salvar todos campos no banco de dados
- Redirecionar para `/projeto/{id}/briefing`

### 2.3 Workflow de Desenvolvimento (Pós-Criação)

#### RF015 - Etapa Briefing
**Descrição**: O sistema deve permitir configuração de briefing estratégico  
**Entradas**: Objetivos, público-alvo, diferenciais, cores, estilo visual  
**Saídas**: Briefing salvo no banco de dados  
**Regras**:
- Usar dados do projeto como base pré-preenchida
- Permitir customização completa

#### RF016 - Etapa Content
**Descrição**: O sistema deve gerar conteúdo para seções específicas  
**Entradas**: Tipo de seção (home, sobre, serviços, etc.)  
**Saídas**: Conteúdo otimizado para cada seção  
**Regras**:
- Baseado no briefing e dados do projeto
- Adaptado por tipo de site

#### RF017 - Etapa Template
**Descrição**: O sistema deve sugerir estrutura visual  
**Entradas**: Dados do projeto e preferências visuais  
**Saídas**: Configuração de template recomendada  
**Regras**:
- Baseado na análise JSON (enfase_visual)
- Considerar segmento e tipo de site

#### RF018 - Etapa Prompt Final
**Descrição**: O sistema deve gerar prompt otimizado para ferramentas de desenvolvimento  
**Entradas**: Todos dados coletados no workflow  
**Saídas**: Prompt estruturado para Replit/Cursor/Lovable  
**Regras**:
- Incluir análise JSON completa
- Instruções específicas para desenvolvimento
- Formatação adequada para cada ferramenta

### 2.4 Integração com IA

#### RF019 - API de Geração IA
**Descrição**: O sistema deve fornecer endpoint unificado para geração IA  
**Entradas**: Tipo de geração + contexto específico  
**Saídas**: Conteúdo gerado pelo agente específico  
**Tipos Suportados**:
- business_summary: Resumo do negócio
- business_proposal: Proposta estruturada
- business_description: Descrição detalhada
- site_objectives: Objetivos do site
- company_analysis: Análise JSON estruturada

#### RF020 - Rate Limiting IA
**Descrição**: O sistema deve limitar requests para APIs de IA  
**Entradas**: Requests de usuários  
**Saídas**: Limite de requests por período  
**Regras**:
- Máximo 10 requests por minuto por usuário
- Mensagem de erro clara quando limite atingido

### 2.5 Dados e Segmentos

#### RF021 - Segmentos Suportados
**Descrição**: O sistema deve suportar múltiplos segmentos empresariais  
**Segmentos**:
- Saúde e Bem-estar
- Tecnologia  
- Educação
- Consultoria
- Advocacia
- Arquitetura
- Marketing
- E-commerce
- Alimentação
- Diversos Setores

#### RF022 - Descrições por Segmento
**Descrição**: O sistema deve ter descrições específicas para cada segmento  
**Entradas**: Segmento selecionado  
**Saídas**: Descrição personalizada para o segmento  
**Regras**:
- Cada segmento tem características específicas
- Usar nas gerações de IA para maior precisão

---

## 3. REQUISITOS NÃO-FUNCIONAIS

### 3.1 Performance

#### RNF001 - Tempo de Resposta
**Descrição**: O sistema deve ter tempos de resposta adequados  
**Critérios**:
- Páginas devem carregar em menos de 3 segundos
- APIs de IA devem responder em menos de 5 segundos
- Queries de banco devem executar em menos de 1 segundo

#### RNF002 - Capacidade
**Descrição**: O sistema deve suportar carga de usuários  
**Critérios**:
- Suportar pelo menos 100 usuários simultâneos
- Processar até 1000 projetos por dia
- Escalar horizontalmente conforme demanda

#### RNF003 - Disponibilidade
**Descrição**: O sistema deve estar disponível constantemente  
**Critérios**:
- 99,5% de uptime mensal
- Recovery time menor que 5 minutos
- Backups automáticos diários

### 3.2 Segurança

#### RNF004 - Autenticação
**Descrição**: O sistema deve garantir segurança de acesso  
**Critérios**:
- Senhas hasheadas com BCrypt (salt rounds >= 10)
- Tokens JWT com expiração em 7 dias
- Cookies HTTP-only para tokens

#### RNF005 - Autorização
**Descrição**: O sistema deve controlar acesso a recursos  
**Critérios**:
- Usuários só acessam seus próprios projetos
- Endpoints protegidos por middleware de autenticação
- Validação de ownership em todas operações

#### RNF006 - Proteção de Dados
**Descrição**: O sistema deve proteger dados sensíveis  
**Critérios**:
- Conexão HTTPS obrigatória
- Dados pessoais criptografados em trânsito
- Logs sem informações sensíveis

### 3.3 Usabilidade

#### RNF007 - Interface Responsiva
**Descrição**: O sistema deve funcionar em diferentes dispositivos  
**Critérios**:
- Design mobile-first
- Compatível com Chrome, Firefox, Safari, Edge
- Resolução mínima 320px (mobile)

#### RNF008 - Experiência do Usuário
**Descrição**: O sistema deve ser intuitivo e fácil de usar  
**Critérios**:
- Wizard de criação em 3 etapas claras
- Estados de loading visíveis
- Mensagens de erro em português claro

#### RNF009 - Acessibilidade
**Descrição**: O sistema deve ser acessível  
**Critérios**:
- Componentes shadcn/ui com acessibilidade nativa
- Contraste adequado entre cores
- Navegação por teclado funcional

### 3.4 Compatibilidade

#### RNF010 - Tecnologias
**Descrição**: O sistema deve usar tecnologias modernas e estáveis  
**Stack Tecnológico**:
- Frontend: React 18 + TypeScript + Tailwind CSS
- Backend: Express.js + TypeScript + PostgreSQL
- ORM: Drizzle ORM
- Build: Vite + esbuild
- Deploy: Replit

#### RNF011 - Integrações
**Descrição**: O sistema deve integrar com ferramentas externas  
**Integrações**:
- WhatsApp (links diretos)
- Replit (prompts otimizados)
- Cursor IDE (configurações)
- Lovable (templates)

### 3.5 Manutenibilidade

#### RNF012 - Qualidade do Código
**Descrição**: O código deve ser maintível e escalável  
**Critérios**:
- TypeScript para type safety
- Componentes reutilizáveis
- Separação clara de responsabilidades
- Documentação técnica completa

#### RNF013 - Monitoramento
**Descrição**: O sistema deve ter observabilidade  
**Critérios**:
- Logs estruturados com Winston
- Health checks automatizados
- Métricas de performance da IA

---

## 4. REGRAS DE NEGÓCIO

### RN001 - Dados Obrigatórios
- Nome da empresa, segmento, localização e WhatsApp são obrigatórios
- Resumo do negócio deve ter pelo menos 10 caracteres
- Todos campos da etapa 3 devem ser preenchidos

### RN002 - Geração Sequencial IA
- Proposta é gerada automaticamente ao entrar na etapa 3
- Descrição usa proposta + contexto anterior como input
- Objetivos usam TODAS as variáveis coletadas
- Análise JSON é executada silenciosamente na criação

### RN003 - Personalização por Segmento
- Cada segmento tem características específicas na geração IA
- Tipo de site influencia objetivos e estrutura sugerida
- Linguagem se adapta ao nível de formalidade detectado

### RN004 - Projeto como Unidade
- Nome da empresa vira nome do projeto automaticamente
- Projeto pertence sempre a um usuário específico
- Análise JSON é imutável após criação (snapshot)

---

## 5. CASOS DE USO

### UC001 - Empresário Criando Primeiro Site
**Ator**: Empresário sem experiência técnica  
**Fluxo**:
1. Cadastra-se na plataforma
2. Clica "Criar Projeto"
3. Escolhe tipo de site baseado no negócio
4. Preenche dados básicos da empresa
5. Usa IA para gerar resumo do negócio
6. Deixa IA gerar proposta automaticamente
7. Gera descrição e objetivos com IA
8. Cria projeto e segue para briefing

### UC002 - Agência Digital com Múltiplos Clientes
**Ator**: Agência digital experiente  
**Fluxo**:
1. Login na plataforma
2. Cria projeto para novo cliente
3. Preenche dados do cliente manualmente
4. Usa IA apenas para refinar conteúdo
5. Personaliza todos os campos conforme cliente
6. Aproveita análise JSON para insights
7. Gera prompt otimizado para desenvolvimento

### UC003 - Freelancer Otimizando Workflow
**Ator**: Desenvolvedor freelancer  
**Fluxo**:
1. Acessa projetos existentes
2. Cria novo projeto para cliente
3. Balança input manual com sugestões IA
4. Exporta prompt final para Cursor/Replit
5. Desenvolve site baseado na análise gerada

---

## 6. INTERFACES DE SISTEMA

### 6.1 Interface de Usuário
- **Login/Registro**: Formulários simples com validação
- **Dashboard**: Lista de projetos com actions rápidas
- **Wizard de Criação**: 3 etapas com indicador de progresso
- **Workflow de Desenvolvimento**: 4 etapas sequenciais

### 6.2 APIs Externas
- **WhatsApp Business**: Para links diretos de contato
- **Replit APIs**: Para integração com prompts
- **OpenAI (futuro)**: Para LLMs mais avançados

### 6.3 Banco de Dados
- **PostgreSQL**: Armazenamento principal
- **Neon**: Provider serverless
- **Drizzle ORM**: Interface type-safe

---

## 7. CRITÉRIOS DE ACEITAÇÃO

### 7.1 Funcionalidade
- [ ] Usuário consegue se cadastrar e fazer login
- [ ] Wizard de 3 etapas funciona completamente
- [ ] 4 agentes IA geram conteúdo adequado
- [ ] Análise JSON é gerada corretamente
- [ ] Projeto é salvo com todos os dados

### 7.2 Performance
- [ ] Páginas carregam em menos de 3 segundos
- [ ] IA responde em menos de 5 segundos
- [ ] Sistema suporta 50 usuários simultâneos

### 7.3 Qualidade
- [ ] Zero erros JavaScript no console
- [ ] Todas validações funcionam corretamente
- [ ] Interface responsiva em mobile e desktop
- [ ] Textos em português correto

### 7.4 Segurança
- [ ] Autenticação JWT implementada
- [ ] Senhas hasheadas com BCrypt
- [ ] Usuários só acessam próprios projetos
- [ ] Conexão HTTPS funcionando

---

## 8. RISCOS E MITIGAÇÕES

### 8.1 Riscos Técnicos
**Risco**: Performance da IA degradada  
**Impacto**: Alto  
**Probabilidade**: Média  
**Mitigação**: Rate limiting, cache de resultados, fallbacks

**Risco**: Banco de dados sobrecarregado  
**Impacto**: Alto  
**Probabilidade**: Baixa  
**Mitigação**: Índices otimizados, connection pooling

### 8.2 Riscos de Negócio
**Risco**: Conteúdo IA inadequado para segmento  
**Impacto**: Médio  
**Probabilidade**: Média  
**Mitigação**: Testes por segmento, feedback dos usuários

**Risco**: Concorrência com ferramentas similares  
**Impacto**: Médio  
**Probabilidade**: Alta  
**Mitigação**: Foco na qualidade da análise JSON, integrações únicas

---

## 9. CRONOGRAMA E ENTREGÁVEIS

### Fase 1: Implementação Core (Concluída)
- [x] Sistema de autenticação
- [x] Wizard de criação de projetos
- [x] 4 agentes IA especializados
- [x] Análise JSON estruturada
- [x] Interface responsiva

### Fase 2: Workflow de Desenvolvimento (Em Andamento)
- [ ] Etapas de briefing e content
- [ ] Geração de prompts finais
- [ ] Templates visuais
- [ ] Exportação para ferramentas

### Fase 3: Otimizações e Integrações (Planejada)
- [ ] Integração OpenAI API
- [ ] Sistema de colaboração
- [ ] Analytics de uso
- [ ] Marketplace de templates

---

## 10. APROVAÇÃO E ASSINATURAS

**Documento elaborado por**: Equipe de Desenvolvimento  
**Data**: 25 de Julho de 2025  
**Versão**: 1.0  

**Aprovado por**:
- [ ] Product Owner
- [ ] Tech Lead  
- [ ] Stakeholder Principal

---

Este documento de levantamento de requisitos serve como base para o desenvolvimento, testes e manutenção do sistema "Criador de Sites IA", garantindo que todas as funcionalidades estejam claramente especificadas e os critérios de qualidade sejam atendidos.