# 📋 PRD - Criador de Sites IA
**Product Requirements Document**

---

## 📖 1. VISÃO GERAL DO PRODUTO

### 1.1 Resumo Executivo
**Produto:** Plataforma SaaS que transforma dados de negócio em sites profissionais através de IA especializada em copywriting e estratégia de marca.

**Missão:** Democratizar o acesso a sites profissionais com estratégia de marca e copywriting de alta conversão para empreendedores brasileiros.

**Visão:** Ser a principal plataforma de criação de sites inteligentes do Brasil, reconhecida pela qualidade estratégica e acessibilidade.

### 1.2 Problema e Oportunidade
**Problema:** 
- Sites profissionais custam R$ 3.000-15.000 e levam 2-4 semanas
- Soluções DIY carecem de estratégia de marca e copywriting profissional
- Pequenos empreendedores não têm acesso a consultoria estratégica

**Oportunidade:**
- Mercado de 17+ milhões de MEIs no Brasil
- Demanda crescente por presença digital profissional
- Lacuna entre ferramentas básicas e serviços premium

### 1.3 Proposta de Valor
- **Custo 50-100x menor** que desenvolvimento tradicional
- **Estratégia de marca profissional** incluída
- **Copywriting com técnicas avançadas** (PAS, AIDA, storytelling)
- **16 variáveis psicológicas** para posicionamento único
- **Especialização no mercado brasileiro**

---

## 🎯 2. OBJETIVOS E MÉTRICAS

### 2.1 Objetivos de Negócio
- **Receita:** R$ 50k MRR em 12 meses
- **Usuários:** 1.000 usuários ativos mensais
- **Retenção:** 85% de retenção mensal
- **NPS:** Score superior a 70

### 2.2 KPIs Principais
- **Conversão de trial para pago:** >15%
- **Tempo médio para primeiro projeto:** <24h
- **Satisfação com IA copywriting:** >4.5/5
- **Projetos completados por usuário/mês:** 3-5

### 2.3 Métricas de Produto
- **Time to value:** Primeiro projeto em <30 minutos
- **Taxa de conclusão de workflow:** >80%
- **Uso de créditos mensais:** 70-90% da cota
- **Qualidade de output:** Aprovação >90% do conteúdo gerado

---

## 👥 3. PERSONAS E PÚBLICO-ALVO

### 3.1 Persona Primária: "Empreendedor Digital"
**Demografia:**
- Idade: 28-45 anos
- Faturamento: R$ 10k-100k/mês
- Localização: Grandes centros urbanos

**Características:**
- Prestador de serviços especializado
- Conhecimento básico de tecnologia
- Foco em resultados e ROI
- Tempo limitado para marketing

**Necessidades:**
- Site profissional que converte
- Presença digital credível
- Copywriting que vende
- Solução rápida e eficiente

**Dores:**
- Alto custo de desenvolvimento
- Tempo longo de entrega
- Falta de conhecimento em marketing digital
- Dificuldade para transmitir valor

### 3.2 Persona Secundária: "Estudante Empreendedor"
**Demografia:**
- Idade: 22-35 anos
- Situação: Estudante de negócios ou recém-formado
- Renda: Limitada, buscando oportunidades

**Acesso:**
- Via parceria com escola de negócios
- Plano Smart com desconto especial
- Validação por CPF e email institucional

---

## 🛠️ 4. FUNCIONALIDADES PRINCIPAIS

### 4.1 Sistema de Autenticação
**RF001 - Cadastro e Login**
- Registro com email, nome e senha
- Validação de email obrigatória
- Login com JWT e cookies seguros
- Recuperação de senha por email

**RF002 - Validação de Parceria**
- Input de CPF e email para validação
- Integração com base Supabase de estudantes
- Aplicação automática de desconto Smart Plan
- Controle de uso único por CPF

### 4.2 Gestão de Projetos
**RF003 - Criação de Projeto**
- Formulário de dados básicos (nome, cliente, empresa)
- Seleção de tipo de site (corporativo, serviços, curso online)
- Definição de segmento de mercado
- Dados de contato (WhatsApp obrigatório)

**RF004 - Workflow de 3 Etapas**
- **Etapa 1:** Briefing estratégico completo
- **Etapa 2:** Geração de conteúdo por seção
- **Etapa 3:** Assembly do prompt final

**RF005 - Gestão de Status**
- Status tracking: briefing → conteudo → prompt → concluido
- Progress bar visual por etapa
- Prevenção de pulos de etapa

### 4.3 Briefing Estratégico
**RF006 - Coleta de Dados Estratégicos**
- Objetivo principal do site
- Definição detalhada do público-alvo
- Diferenciais competitivos
- Seleção de cores com psicologia aplicada
- Estilo visual da marca
- Funcionalidades específicas necessárias
- Sites de referência

**RF007 - Geração de Variáveis Estratégicas (IA)**
- Processamento de dados do briefing
- Geração de 16 variáveis psicológicas:
  - `what_i_offer`: Proposta de valor específica
  - `competitive_differential`: Diferencial único
  - `target_audience`: Avatar detalhado
  - `audience_challenges`: Dores identificadas
  - `audience_aspirations`: Desejos e objetivos
  - `brand_voice`: Tom de comunicação
  - `strategic_objective`: Objetivo estratégico
  - `core_philosophy`: Filosofia da empresa
  - `delivery_model`: Modelo de entrega
  - `social_proof`: Credibilidade
  - `non_negotiable_values`: Valores inegociáveis
  - `market_context`: Contexto de mercado
  - `final_promise`: Promessa de transformação
  - `common_objections`: Objeções do público
  - `desired_emotion`: Emoção desejada
  - `average_ticket`: Faixa de preço

### 4.4 Geração de Conteúdo IA
**RF008 - Sistema de Copywriting Profissional**
- Persona IA: Copywriter sênior especialista brasileiro
- Técnicas aplicadas: PAS, AIDA, storytelling, benefit-driven
- Briefings específicos por seção
- Integração das 16 variáveis estratégicas

**RF009 - Seções para Sites Corporativos/Serviços**
- **Home:** Hook emocional + diferencial + CTA
- **Sobre:** Storytelling + credibilidade + valores
- **Serviços:** Benefícios vs características + metodologia
- **Diferenciais:** Vantagens competitivas específicas
- **Depoimentos:** Social proof estratégico
- **Contato:** Eliminação de objeções + urgência

**RF010 - Seções para Cursos Online**
- **Problema:** Técnica PAS - agitação emocional
- **Solução:** Apresentação da oferta como resposta
- **Benefícios:** Transformações tangíveis
- **Conteúdo:** Módulos e metodologia
- **Instrutor:** Autoridade e credibilidade
- **Oferta:** Proposta irresistível com urgência

**RF011 - Edição de Conteúdo**
- Editor de texto com formatação básica
- Regeneração individual por seção
- Save automático de mudanças
- Histórico de versões

### 4.5 Sistema de Prompts Finais
**RF012 - Assembly de Prompt**
- Combinação de dados técnicos + conteúdo + design
- Instruções específicas para AI builders (Replit, Cursor, Lovable)
- Especificações de stack tecnológico
- Diretrizes visuais com cores definidas
- Integração de todos os conteúdos gerados

**RF013 - Exportação e Compartilhamento**
- Visualização completa do prompt
- Cópia com um clique
- Download em formato .txt
- Compartilhamento via link

### 4.6 Sistema de Créditos
**RF014 - Gestão de Créditos**
- 200 créditos mensais por usuário
- Reset automático todo dia 1º
- Tracking detalhado por operação:
  - Variáveis estratégicas: 5 créditos
  - Seção de conteúdo: 5 créditos
  - Análise final: 10 créditos
  - Projeto completo: 20 créditos (cap)

**RF015 - Controle de Uso**
- Verificação antes de cada operação
- Bloqueio quando créditos insuficientes
- Notificações de saldo baixo
- Histórico de consumo detalhado

### 4.7 Sistema de Segmentos Inteligente
**RF016 - Segmentos Pré-definidos**
- 20+ segmentos com variáveis específicas
- Templates otimizados por nicho
- Tons de voz especializados

**RF017 - Segmentos Personalizados**
- Campo "Outro" com input livre
- IA analisa e categoriza automaticamente
- Fallback inteligente para:
  - Advocacia/Jurídico
  - Arquitetura/Construção
  - Contabilidade/Financeiro
  - Medicina/Saúde
  - Tecnologia/Software

---

## 🎨 5. ESPECIFICAÇÕES DE UX/UI

### 5.1 Princípios de Design
- **Simplicidade:** Interface limpa e intuitiva
- **Progressão:** Workflow claro e guiado
- **Feedback:** Estado visual de cada operação
- **Acessibilidade:** Contraste adequado, navegação por teclado

### 5.2 Componentes Principais
- **Dashboard:** Overview de projetos e créditos
- **Wizard de criação:** 3 etapas com progress bar
- **Editor de conteúdo:** Interface rica de edição
- **Preview de prompt:** Visualização final formatada

### 5.3 Responsividade
- Design mobile-first
- Breakpoints: 320px, 768px, 1024px, 1440px
- Touch-friendly em dispositivos móveis

---

## 🏗️ 6. ARQUITETURA TÉCNICA

### 6.1 Stack Tecnológico

**Frontend:**
- React 18 com TypeScript
- Vite como build tool
- Wouter para roteamento
- TanStack Query para estado do servidor
- shadcn/ui + Radix UI para componentes
- Tailwind CSS para estilização
- React Hook Form + Zod para formulários

**Backend:**
- Node.js com ES modules
- Express.js + TypeScript
- Drizzle ORM
- PostgreSQL (Neon Database)
- OpenAI GPT-4o Mini
- JWT para autenticação
- bcrypt para hashing de senhas

### 6.2 Banco de Dados

**Tabelas Principais:**
```sql
alunos (usuários)
- id, email, password, name, partnership_plan, created_at

projects (projetos)  
- id, aluno_id, name, company_name, site_type, segment, status

briefings (dados estratégicos)
- id, project_id, strategic_variables, primary_color, secondary_color

content_sections (conteúdo gerado)
- id, project_id, section_key, content, created_at

prompts (prompts finais)
- id, project_id, content, character_count, prompt_type

user_credits (créditos)
- id, aluno_id, total_credits, used_credits, remaining_credits

partnership_validations (validações)
- id, email, cpf, validated_name, is_used, partnership_source
```

### 6.3 Integrações Externas
- **OpenAI API:** Geração de conteúdo via GPT-4o Mini
- **Supabase:** Validação de estudantes parceiros
- **Neon Database:** Hospedagem PostgreSQL

---

## 🔒 7. REQUISITOS NÃO-FUNCIONAIS

### 7.1 Performance
- **Tempo de resposta IA:** <5 segundos
- **Carregamento de páginas:** <2 segundos
- **Uptime:** 99.9%
- **Capacity:** 1000 usuários simultâneos

### 7.2 Segurança
- Autenticação JWT com refresh tokens
- Rate limiting por usuário e IP
- Sanitização de inputs
- HTTPS obrigatório
- Logs de auditoria para operações críticas

### 7.3 Escalabilidade
- Arquitetura stateless
- Database connection pooling
- Cache para consultas frequentes
- CDN para assets estáticos

### 7.4 Monitoramento
- Health checks automáticos
- Métricas de performance
- Alertas para falhas críticas
- Logs estruturados

---

## 💰 8. MODELO DE NEGÓCIO

### 8.1 Planos de Assinatura

**Smart Plan - R$ 27/mês**
- 200 créditos mensais
- 10 projetos completos
- Acesso via parceria educacional
- Suporte por email

**Pro Plan - R$ 49/mês**
- 576 créditos mensais (20% bônus)
- 28 projetos completos
- Todos os recursos
- Suporte prioritário

**Plus Plan - R$ 97/mês**
- 1.400 créditos mensais (40% bônus)
- 70 projetos completos
- Recursos premium futuros
- Suporte 1:1

### 8.2 Estrutura de Custos
- **Infraestrutura:** ~R$ 500/mês (Replit Pro, Neon, etc.)
- **OpenAI API:** ~R$ 0,50 por projeto gerado
- **Custos operacionais:** ~15% da receita

### 8.3 Projeções
- **Ano 1:** 500 usuários, R$ 25k MRR
- **Ano 2:** 2.000 usuários, R$ 100k MRR
- **Break-even:** Mês 8-10

---

## 🎯 9. GO-TO-MARKET

### 9.1 Estratégia de Lançamento
1. **Beta fechado:** 50 usuários da parceria educacional
2. **Lançamento suave:** Marketing orgânico + indicações
3. **Escala:** Ads direcionados + parcerias estratégicas

### 9.2 Canais de Aquisição
- **Parceria educacional:** Base inicial de usuários
- **Marketing de conteúdo:** Blog, YouTube, LinkedIn
- **Google Ads:** Palavras-chave de intenção alta
- **Indicações:** Programa de referral

### 9.3 Posicionamento
"A única plataforma que cria sites profissionais com estratégia de marca inclusa por menos de R$ 30/mês"

---

## 📈 10. ROADMAP DE DESENVOLVIMENTO

### 10.1 Fase 1: MVP Consolidado (Concluído)
✅ Sistema de autenticação completo
✅ Workflow de 3 etapas funcional  
✅ Geração de 16 variáveis estratégicas
✅ Copywriting IA com técnicas avançadas
✅ Sistema de créditos operacional
✅ Parceria educacional validada

### 10.2 Fase 2: Otimização (4-6 semanas)
- [ ] Testes automatizados (unit, integration, E2E)
- [ ] Monitoramento e observabilidade
- [ ] Rate limiting e segurança avançada
- [ ] Performance optimization
- [ ] UX/UI refinements baseado em feedback

### 10.3 Fase 3: Escala (3-4 semanas)
- [ ] Cache strategy e CDN
- [ ] Analytics e business intelligence
- [ ] A/B testing framework
- [ ] API pública para integrações
- [ ] Templates premium por segmento

### 10.4 Fase 4: Diferenciação (4-6 semanas)
- [ ] Marketplace de templates
- [ ] Integração WhatsApp direta
- [ ] Multi-tenant para agências
- [ ] IA fine-tuned para copywriting
- [ ] Recursos colaborativos

---

## 🧪 11. CRITÉRIOS DE SUCESSO

### 11.1 Métricas de Validação
- **Product-Market Fit:** NPS >50, retenção >70%
- **Qualidade IA:** 90% aprovação do conteúdo gerado
- **Eficiência:** <30 min para projeto completo
- **Monetização:** LTV/CAC >3:1

### 11.2 Marcos Importantes
- **Marco 1:** 100 usuários ativos mensais
- **Marco 2:** R$ 10k MRR
- **Marco 3:** 1000 projetos criados
- **Marco 4:** Break-even operacional

### 11.3 Indicadores de Risco
- Taxa de churn >20% mensal
- Uso de créditos <50% da cota
- Tempo de conclusão >60 minutos
- Satisfação com IA <4.0/5

---

## 📋 12. DEPENDÊNCIAS E RISCOS

### 12.1 Dependências Técnicas
- **OpenAI API:** Disponibilidade e pricing
- **Neon Database:** Performance e uptime
- **Replit Hosting:** Limitações de escala

### 12.2 Riscos de Negócio
- **Mudanças na API OpenAI:** Aumento de custos
- **Competição:** Grandes players entrando no mercado
- **Regulamentação:** Mudanças na legislação de IA

### 12.3 Planos de Contingência
- **Diversificação de providers IA:** Anthropic, Cohere como backup
- **Diferenciação pela especialização:** Foco no mercado brasileiro
- **Parcerias estratégicas:** Múltiplas fontes de aquisição

---

## 🔄 13. PROCESSO DE ITERAÇÃO

### 13.1 Ciclos de Desenvolvimento
- **Sprints:** 2 semanas
- **Releases:** Quinzenais com feature flags
- **Feedback:** Semanal via NPS e surveys

### 13.2 Métricas de Acompanhamento
- **Daily:** Uptime, performance, erros críticos
- **Weekly:** Usuários ativos, projetos criados, revenue
- **Monthly:** Churn, LTV, satisfação, product metrics

### 13.3 Processo de Feedback
- **In-app surveys:** Pós-conclusão de projeto
- **User interviews:** Mensais com power users
- **Analytics:** Funil de conversão e pontos de drop-off

---

**Documento aprovado em:** 12 de Agosto de 2025
**Versão:** 1.0
**Próxima revisão:** 12 de Setembro de 2025
**Owner:** Product Team
**Stakeholders:** Engineering, Design, Business