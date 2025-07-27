# 🗺️ MAPEAMENTO COMPLETO DE VARIÁVEIS - CRIADOR DE SITES IA

## 📋 VISÃO GERAL
Este documento mapeia TODAS as variáveis coletadas em cada micro-etapa do sistema, desde o cadastro até o prompt final. Cada variável está identificada com dupla chave {{}} para facilitar a implementação no banco de dados.

**Data de Análise**: 27 de Julho de 2025  
**Escopo**: Fluxo completo de 5 agentes IA sequenciais  

---

## 🔐 ETAPA 0: AUTENTICAÇÃO DE USUÁRIO

### Cadastro/Login de Aluno
**Tabela**: `alunos`

| Variável | Campo DB | Tipo | Obrigatório | Descrição |
|----------|----------|------|-------------|-----------|
| {{user_name}} | name | VARCHAR | ✅ | Nome completo do usuário |
| {{user_email}} | email | VARCHAR | ✅ | Email único para login |
| {{user_password}} | password | VARCHAR | ✅ | Senha hasheada com BCrypt |
| {{user_created_at}} | createdAt | TIMESTAMP | Auto | Data de criação da conta |
| {{user_updated_at}} | updatedAt | TIMESTAMP | Auto | Última atualização |

---

## 🏢 ETAPA 1: CRIAÇÃO DE PROJETO

### 1.1 Escolha do Tipo de Site
**Tabela**: `projects`  
**Componente**: CreateProjectModal - Step 1

| Variável | Campo DB | Tipo | Valores Possíveis | Descrição |
|----------|----------|------|-------------------|-----------|
| {{site_type}} | siteType | VARCHAR | 'corporativo', 'servicos', 'curso_online' | Tipo do site a ser criado |

**Detalhamento dos Tipos**:
- `corporativo`: Site institucional para empresas
- `servicos`: Site para profissionais/prestadores de serviços  
- `curso_online`: Landing page para cursos/educação

### 1.2 Dados da Empresa
**Tabela**: `projects`  
**Componente**: CreateProjectModal - Step 2

| Variável | Campo DB | Tipo | Obrigatório | Descrição |
|----------|----------|------|-------------|-----------|
| {{company_name}} | companyName | VARCHAR | ✅ | Nome da empresa/profissional |
| {{project_name}} | name | VARCHAR | ✅ | Nome do projeto (mesmo que company_name) |
| {{client_name}} | clientName | VARCHAR | ✅ | Nome do cliente (mesmo que company_name) |
| {{company_segment}} | segment | VARCHAR | ✅ | Segmento de atuação |
| {{company_location}} | location | VARCHAR | ✅ | Localização da empresa |
| {{company_whatsapp}} | whatsapp | VARCHAR | ✅ | WhatsApp para contato |
| {{company_email}} | email | VARCHAR | ❌ | Email opcional da empresa |
| {{business_summary}} | businessSummary | TEXT | ❌ | Resumo do negócio (pode ser gerado por IA) |

**Segmentos Disponíveis**:
```
Marketing Digital, Medicina e Saúde, Nutrição, Personal Trainer, 
Psicologia, Restaurante, Serviços Automotivos, Turismo, 
Veterinária e Pet Shop, Consultoria, Educação, Tecnologia, Outro
```

### 1.3 Geração IA - Resumo do Negócio (Agente 1)
**Endpoint**: `/api/ai/generate` - type: 'business_summary'  
**Contexto Enviado**:
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "siteType": "{{site_type}}",
  "userInput": "{{user_manual_input}}"
}
```

### 1.4 Conteúdo Estratégico (Etapa 3)
**Tabela**: `projects`  
**Componente**: CreateProjectModal - Step 3

| Variável | Campo DB | Tipo | Obrigatório | Descrição |
|----------|----------|------|-------------|-----------|
| {{business_proposal}} | businessProposal | TEXT | ✅ | Proposta estruturada (gerada por IA) |
| {{business_description}} | businessDescription | TEXT | ✅ | Descrição detalhada do negócio |
| {{site_objectives}} | siteObjectives | TEXT | ✅ | Objetivos do site |

### 1.5 Geração IA - Proposta Estruturada (Agente 2)
**Endpoint**: `/api/ai/generate` - type: 'business_proposal'  
**Contexto Enviado**:
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "siteType": "{{site_type}}",
  "businessSummary": "{{business_summary}}"
}
```

### 1.6 Geração IA - Descrição do Negócio (Agente 3)
**Endpoint**: `/api/ai/generate` - type: 'business_description'  
**Contexto Enviado**:
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "siteType": "{{site_type}}",
  "businessSummary": "{{business_summary}}",
  "businessProposal": "{{business_proposal}}"
}
```

### 1.7 Geração IA - Objetivos do Site (Agente 4)
**Endpoint**: `/api/ai/generate` - type: 'site_objectives'  
**Contexto Enviado**:
```json
{
  "companyName": "{{company_name}}",
  "siteType": "{{site_type}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "businessSummary": "{{business_summary}}",
  "businessProposal": "{{business_proposal}}",
  "businessDescription": "{{business_description}}"
}
```

### 1.8 Análise Empresarial Final
**Tabela**: `projects`  
**Campo**: companyAnalysis (JSONB)

| Variável | Campo DB | Tipo | Descrição |
|----------|----------|------|-----------|
| {{company_analysis_json}} | companyAnalysis | JSONB | Análise estruturada completa gerada pela IA |

### 1.9 Metadados do Projeto
**Tabela**: `projects`

| Variável | Campo DB | Tipo | Valor Padrão | Descrição |
|----------|----------|------|--------------|-----------|
| {{project_status}} | status | VARCHAR | 'briefing' | Status atual do projeto |
| {{current_step}} | currentStep | INTEGER | 1 | Etapa atual (1, 2 ou 3) |
| {{project_created_at}} | createdAt | TIMESTAMP | NOW() | Data de criação |
| {{project_updated_at}} | updatedAt | TIMESTAMP | NOW() | Última atualização |
| {{project_completed_at}} | completedAt | TIMESTAMP | NULL | Data de conclusão |

---

## 📝 ETAPA 2: BRIEFING ESTRATÉGICO

### 2.1 Dados Básicos do Briefing
**Tabela**: `briefings`  
**Componente**: BriefingPage

| Variável | Campo DB | Tipo | Obrigatório | Descrição |
|----------|----------|------|-------------|-----------|
| {{briefing_site_objective}} | siteObjective | TEXT | ❌ | Objetivo principal do site |
| {{briefing_target_audience}} | targetAudience | TEXT | ❌ | Público-alvo descrito |
| {{briefing_differentials}} | differentials | TEXT | ❌ | Diferenciais competitivos |
| {{briefing_preferred_colors}} | preferredColors | VARCHAR | ❌ | Cores preferidas |
| {{briefing_visual_style}} | visualStyle | VARCHAR | ❌ | Estilo visual desejado |
| {{briefing_features}} | features | TEXT | ❌ | Funcionalidades necessárias |
| {{briefing_references}} | references | TEXT | ❌ | Sites de referência |

### 2.2 Variáveis Estratégicas (13 Campos IA)
**Tabela**: `briefings`  
**Campo**: strategicVariables (JSONB)  
**Componente**: BriefingPage - Formulário de 13 campos

| Variável | JSON Key | Tipo | Descrição |
|----------|----------|------|-----------|
| {{what_i_offer}} | what_i_offer | STRING | O que eu ofereço - Descrição clara dos serviços/produtos |
| {{business_sector}} | business_sector | STRING | Setor de atuação - Área específica de mercado |
| {{competitive_differential}} | competitive_differential | STRING | Diferencial competitivo principal |
| {{target_audience}} | target_audience | STRING | Público-alvo (perfis, segmentos) |
| {{audience_challenges}} | audience_challenges | STRING | Desafios/dores do público |
| {{audience_aspirations}} | audience_aspirations | STRING | Desejos/aspirações do público |
| {{brand_voice}} | brand_voice | STRING | Tom de voz/personalidade de marca |
| {{strategic_objective}} | strategic_objective | STRING | Objetivo estratégico da marca (posicionamento) |
| {{core_philosophy}} | core_philosophy | STRING | Filosofia ou crença central da marca |
| {{delivery_model}} | delivery_model | STRING | Modelo de entrega/abordagem metodológica |
| {{social_proof}} | social_proof | STRING | Prova social/validação |
| {{non_negotiable_values}} | non_negotiable_values | STRING | Valores inegociáveis/o que não fazemos |
| {{market_context}} | market_context | STRING | Contexto de mercado |
| {{final_promise}} | final_promise | STRING | Promessa final/transformação entregue |

### 2.3 Geração IA - Variáveis Estratégicas (Agente 5)
**Endpoint**: `/api/projects/:id/generate-strategic-variables`  
**Contexto Enviado**:
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "siteType": "{{site_type}}",
  "businessSummary": "{{business_summary}}",
  "businessProposal": "{{business_proposal}}",
  "businessDescription": "{{business_description}}",
  "siteObjectives": "{{site_objectives}}"
}
```

### 2.4 Metadados do Briefing
**Tabela**: `briefings`

| Variável | Campo DB | Tipo | Descrição |
|----------|----------|------|-----------|
| {{briefing_project_id}} | projectId | INTEGER | Referência ao projeto |
| {{briefing_created_at}} | createdAt | TIMESTAMP | Data de criação |
| {{briefing_updated_at}} | updatedAt | TIMESTAMP | Última atualização |

---

## 📄 ETAPA 3: GERAÇÃO DE CONTEÚDO

### 3.1 Seções de Conteúdo
**Tabela**: `contentSections`  
**Componente**: ContentPage

| Variável | Campo DB | Tipo | Descrição |
|----------|----------|------|-----------|
| {{section_project_id}} | projectId | INTEGER | Referência ao projeto |
| {{section_key}} | sectionKey | VARCHAR | Chave da seção (home, sobre, servicos, etc.) |
| {{section_name}} | sectionName | VARCHAR | Nome exibido da seção |
| {{section_content}} | content | TEXT | Conteúdo gerado para a seção |
| {{section_created_at}} | createdAt | TIMESTAMP | Data de criação |
| {{section_updated_at}} | updatedAt | TIMESTAMP | Última atualização |

### 3.2 Seções por Tipo de Site

**Site Corporativo**:
- {{home_content}} - sectionKey: 'home'
- {{sobre_content}} - sectionKey: 'sobre'  
- {{diferenciais_content}} - sectionKey: 'diferenciais'
- {{servicos_content}} - sectionKey: 'servicos'
- {{depoimentos_content}} - sectionKey: 'depoimentos'
- {{contato_content}} - sectionKey: 'contato'

**Site de Serviços**:
- {{home_content}} - sectionKey: 'home'
- {{sobre_mim_content}} - sectionKey: 'sobre-mim'
- {{servicos_content}} - sectionKey: 'servicos'
- {{portfolio_content}} - sectionKey: 'portfolio'
- {{depoimentos_content}} - sectionKey: 'depoimentos'
- {{contato_content}} - sectionKey: 'contato'

**Site de Curso Online**:
- {{problema_content}} - sectionKey: 'problema'
- {{solucao_content}} - sectionKey: 'solucao'
- {{beneficios_content}} - sectionKey: 'beneficios'
- {{conteudo_content}} - sectionKey: 'conteudo'
- {{instrutor_content}} - sectionKey: 'instrutor'
- {{oferta_content}} - sectionKey: 'oferta'

### 3.3 Geração IA - Conteúdo das Seções (Agente Copy)
**Endpoint**: `/api/ai/generate` - type: 'content_section'  
**Contexto Enviado**:
```json
{
  "sectionKey": "{{section_key}}",
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "siteType": "{{site_type}}",
  "businessDescription": "{{business_description}}",
  "strategicVariables": {
    "what_i_offer": "{{what_i_offer}}",
    "competitive_differential": "{{competitive_differential}}",
    "target_audience": "{{target_audience}}",
    "audience_challenges": "{{audience_challenges}}",
    "audience_aspirations": "{{audience_aspirations}}",
    "brand_voice": "{{brand_voice}}",
    "strategic_objective": "{{strategic_objective}}",
    "core_philosophy": "{{core_philosophy}}",
    "delivery_model": "{{delivery_model}}",
    "social_proof": "{{social_proof}}",
    "non_negotiable_values": "{{non_negotiable_values}}",
    "market_context": "{{market_context}}",
    "final_promise": "{{final_promise}}"
  }
}
```

---

## 🎯 ETAPA 4: PROMPT FINAL

### 4.1 Prompt Compilado
**Tabela**: `prompts`  
**Componente**: PromptPage

| Variável | Campo DB | Tipo | Descrição |
|----------|----------|------|-----------|
| {{prompt_project_id}} | projectId | INTEGER | Referência ao projeto |
| {{prompt_content}} | content | TEXT | Prompt final compilado |
| {{prompt_character_count}} | characterCount | INTEGER | Contagem de caracteres |
| {{prompt_generated}} | generated | BOOLEAN | Se foi gerado automaticamente |
| {{prompt_created_at}} | createdAt | TIMESTAMP | Data de criação |
| {{prompt_updated_at}} | updatedAt | TIMESTAMP | Última atualização |

### 4.2 Estrutura do Prompt Final
O prompt final compila TODAS as variáveis anteriores em um formato estruturado:

```markdown
# PROMPT PARA CRIAÇÃO DE SITE - {{company_name}}

## DADOS DA EMPRESA
- Nome: {{company_name}}
- Segmento: {{company_segment}}
- Localização: {{company_location}}
- WhatsApp: {{company_whatsapp}}
- Email: {{company_email}}
- Tipo de Site: {{site_type}}

## RESUMO ESTRATÉGICO
{{business_summary}}

## PROPOSTA ESTRUTURADA
{{business_proposal}}

## DESCRIÇÃO DETALHADA
{{business_description}}

## OBJETIVOS DO SITE
{{site_objectives}}

## VARIÁVEIS ESTRATÉGICAS
- O que oferece: {{what_i_offer}}
- Setor: {{business_sector}}
- Diferencial: {{competitive_differential}}
- Público-alvo: {{target_audience}}
- Desafios do público: {{audience_challenges}}
- Aspirações do público: {{audience_aspirations}}
- Tom de voz: {{brand_voice}}
- Objetivo estratégico: {{strategic_objective}}
- Filosofia central: {{core_philosophy}}
- Modelo de entrega: {{delivery_model}}
- Prova social: {{social_proof}}
- Valores inegociáveis: {{non_negotiable_values}}
- Contexto de mercado: {{market_context}}
- Promessa final: {{final_promise}}

## CONTEÚDO GERADO
### [Para cada seção]
**{{section_name}}**: {{section_content}}

## BRIEFING ADICIONAL
- Objetivo do site: {{briefing_site_objective}}
- Público-alvo: {{briefing_target_audience}}
- Diferenciais: {{briefing_differentials}}
- Cores preferidas: {{briefing_preferred_colors}}
- Estilo visual: {{briefing_visual_style}}
- Funcionalidades: {{briefing_features}}
- Referências: {{briefing_references}}
```

---

## 📊 RESUMO QUANTITATIVO

### Total de Variáveis por Etapa:
- **Etapa 0 (Autenticação)**: 5 variáveis
- **Etapa 1 (Criação Projeto)**: 15 variáveis principais + JSON análise
- **Etapa 2 (Briefing)**: 7 variáveis básicas + 14 variáveis estratégicas  
- **Etapa 3 (Conteúdo)**: 6-9 seções × 4 campos = 24-36 variáveis
- **Etapa 4 (Prompt)**: 5 variáveis + compilação de todas anteriores

### **TOTAL GERAL**: ~70-80 variáveis únicas coletadas e armazenadas

### Tabelas do Banco de Dados:
1. `alunos` - 5 campos
2. `projects` - 15 campos + JSONB
3. `briefings` - 9 campos + JSONB (14 variáveis estratégicas)
4. `contentSections` - 5 campos (múltiplos registros)
5. `prompts` - 5 campos

### Agentes IA Utilizados:
1. **Agente Resumo** - business_summary
2. **Agente Proposta** - business_proposal  
3. **Agente Descrição** - business_description
4. **Agente Objetivos** - site_objectives
5. **Agente Variáveis Estratégicas** - strategic_variables
6. **Agente Copy** - content_section (usa todas as variáveis anteriores)

---

## 🔄 FLUXO DE DADOS ENTRE ETAPAS

```
ETAPA 0 (Usuário) → 
ETAPA 1 (Projeto + 4 Agentes IA) → 
ETAPA 2 (Briefing + Agente Estratégico) → 
ETAPA 3 (Conteúdo + Agente Copy) → 
ETAPA 4 (Prompt Final Compilado)
```

Cada etapa **DEPENDE** das variáveis coletadas nas etapas anteriores, criando um fluxo sequencial onde:
- O Agente Copy (Etapa 3) recebe TODAS as 14 variáveis estratégicas da Etapa 2
- O Prompt Final (Etapa 4) compila TODAS as ~70-80 variáveis coletadas
- Cada agente IA enriquece o contexto para os próximos agentes

Este mapeamento garante que **NENHUMA variável seja perdida** e que o banco de dados capture **TODO** o conhecimento gerado durante o processo.