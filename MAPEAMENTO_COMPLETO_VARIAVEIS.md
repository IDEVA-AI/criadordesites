# 🔗 Mapeamento Completo das Variáveis do Sistema

Este documento mapeia como TODOS os dados coletados ao longo da jornada são integrados ao prompt final MetaPrompt.

## 📊 FLUXO COMPLETO DE DADOS

### 1️⃣ **ETAPA 1: CRIAÇÃO DO PROJETO**
**Origem:** Formulário inicial de criação
**Destino:** Tabela `projects`

| Campo Coletado | Campo BD | Variável Prompt | Status |
|---|---|---|---|
| Nome da Empresa | `name` | `NOME_EMPRESA` | ✅ Conectado |
| Nome do Cliente | `clientName` | `NOME_CLIENTE` | ✅ Conectado |
| Nome da Empresa | `companyName` | `NOME_EMPRESA` (fallback) | ✅ Conectado |
| Tipo de Site | `siteType` | `TIPO_SITE` | ✅ Conectado |
| Segmento | `segment` | `SEGMENTO` + `SETOR_ATUACAO` | ✅ Conectado |
| Localização | `location` | `LOCALIZACAO` | ✅ Conectado |
| Email | `email` | `EMAIL` | ✅ Conectado |
| WhatsApp | `whatsapp` | `WHATSAPP` | ✅ Conectado |
| Resumo do Negócio | `businessSummary` | `RESUMO_NEGOCIO` | ✅ Conectado |
| Proposta do Negócio | `businessProposal` | `PROPOSTA_NEGOCIO` | ✅ Conectado |
| Descrição do Negócio | `businessDescription` | `DESCRICAO_NEGOCIO` | ✅ Conectado |
| Objetivos do Site | `siteObjectives` | `OBJETIVOS_SITE` | ✅ Conectado |

### 2️⃣ **ETAPA 2: BRIEFING ESTRATÉGICO**
**Origem:** Formulário de briefing + IA de variáveis estratégicas
**Destino:** Tabela `briefings`

#### 📝 Dados do Briefing Manual
| Campo Coletado | Campo BD | Variável Prompt | Status |
|---|---|---|---|
| Objetivo do Site | `siteObjective` | `OBJETIVO_BRIEFING` | ✅ Conectado |
| Público-alvo | `targetAudience` | `PUBLICO_ALVO_BRIEFING` | ✅ Conectado |
| Diferenciais | `differentials` | `DIFERENCIAIS_BRIEFING` | ✅ Conectado |
| Cores Preferidas | `preferredColors` | `CORES_PREFERIDAS` | ✅ Conectado |
| Estilo Visual | `visualStyle` | `ESTILO_VISUAL` | ✅ Conectado |
| Funcionalidades | `features` | `FUNCIONALIDADES` | ✅ Conectado |
| Referências | `references` | `REFERENCIAS` | ✅ Conectado |
| Cor Primária | `primaryColor` | `COR_PRIMARIA` | ✅ Conectado |
| Cor Secundária | `secondaryColor` | `COR_SECUNDARIA` | ✅ Conectado |

#### 🤖 Variáveis Estratégicas (IA)
**Origem:** Agente IA de análise estratégica
**Destino:** Campo `strategicVariables` (JSONB)

| Variável Estratégica | Campo JSON | Variável Prompt | Status |
|---|---|---|---|
| O que oferece | `o_que_oferece` | `O_QUE_EU_OFEREÇO` | ✅ Conectado |
| Setor de atuação | `setor_atuacao` | `SETOR_ATUACAO` | ✅ Conectado |
| Diferencial competitivo | `diferencial_competitivo` | `DIFERENCIAL_COMPETITIVO` | ✅ Conectado |
| Público-alvo | `publico_alvo` | `PUBLICO_ALVO` | ✅ Conectado |
| Desafios do público | `desafios_publico` | `DESAFIOS_PUBLICO` | ✅ Conectado |
| Aspirações do público | `aspiracoes_publico` | `ASPIRACOES_PUBLICO` | ✅ Conectado |
| Tom de voz | `tom_voz` | `TOM_VOZ` + `TOM_COMUNICACAO` | ✅ Conectado |
| Objetivo estratégico | `objetivo_estrategico` | `OBJETIVO_ESTRATEGICO` | ✅ Conectado |
| Filosofia central | `filosofia_central` | `FILOSOFIA_CENTRAL` | ✅ Conectado |
| Modelo de entrega | `modelo_entrega` | `MODELO_ENTREGA` | ✅ Conectado |
| Prova social | `prova_social` | `PROVA_SOCIAL` | ✅ Conectado |
| Valores inegociáveis | `valores_inegociaveis` | `VALORES_INEGOCIAVEIS` | ✅ Conectado |
| Contexto de mercado | `contexto_mercado` | `CONTEXTO_MERCADO` | ✅ Conectado |
| Promessa final | `promessa_final` | `PROMESSA_FINAL` | ✅ Conectado |

### 3️⃣ **ETAPA 3: GERAÇÃO DE CONTEÚDO**
**Origem:** Agente IA de copywriting + edição manual
**Destino:** Tabela `content_sections`

| Seção | Campo BD | Uso no Prompt | Status |
|---|---|---|---|
| Home/Hero | `sectionKey: 'home'` | Seção 1 - Hero Section | ✅ Conectado |
| Sobre | `sectionKey: 'sobre'` | Seção 2 - Sobre Nós | ✅ Conectado |
| Diferenciais | `sectionKey: 'diferenciais'` | Seção 3 - Diferenciais | ✅ Conectado |
| Serviços | `sectionKey: 'servicos'` | Seção 4 - Serviços | ✅ Conectado |
| Depoimentos | `sectionKey: 'depoimentos'` | Seção 5 - Depoimentos | ✅ Conectado |
| Contato | `sectionKey: 'contato'` | Seção 6 - Contato | ✅ Conectado |
| **Seções Dinâmicas** | Baseado no `siteType` | Seções Adicionais | ✅ Conectado |

### 4️⃣ **ETAPA 4: PROMPT FINAL**
**Origem:** Agregação de todos os dados
**Destino:** Tabela `prompts`

## 🔄 SISTEMA DE FALLBACKS

Para garantir que nenhuma variável fique vazia, implementamos fallbacks inteligentes:

### Exemplo 1: Nome da Empresa
```javascript
NOME_EMPRESA: ${project.name || project.companyName}
```

### Exemplo 2: Público-alvo
```javascript
PUBLICO_ALVO: ${strategicVars.publico_alvo || briefing.targetAudience || 'Não informado'}
```

### Exemplo 3: Seções de Conteúdo
```javascript
${contentBySection.sobre || contentBySection['sobre-nos'] || contentBySection['sobre-mim'] || 'Conteúdo não disponível'}
```

## 📈 ESTATÍSTICAS DE COBERTURA

### ✅ DADOS 100% CONECTADOS (25 variáveis)
- Dados básicos do projeto (8 campos)
- Dados do briefing (7 campos)  
- Variáveis estratégicas (14 campos)
- Todas as seções de conteúdo (6+ seções)

### 🎨 VARIÁVEIS DE DESIGN
- Cores primária e secundária do briefing
- Tom de voz das variáveis estratégicas
- Estilo visual do briefing

### 📱 VARIÁVEIS DE FUNCIONALIDADE
- WhatsApp para integração
- Email para contato
- Funcionalidades do briefing
- Seções baseadas no tipo de site

## 🚀 VANTAGENS DO SISTEMA ATUAL

1. **Cobertura Total**: Todos os dados coletados são utilizados
2. **Fallbacks Inteligentes**: Nunca há campos vazios
3. **Estrutura Organizada**: Dados agrupados por origem
4. **Flexibilidade**: Suporta diferentes tipos de site
5. **Escalabilidade**: Fácil adicionar novas variáveis

## 📋 CHECKLIST DE VALIDAÇÃO

- [x] Todos os campos de `projects` mapeados
- [x] Todos os campos de `briefings` mapeados  
- [x] Todas as 14 variáveis estratégicas mapeadas
- [x] Todas as seções de conteúdo mapeadas
- [x] Fallbacks implementados para todos os campos
- [x] Seções dinâmicas baseadas no tipo de site
- [x] Cores do briefing integradas
- [x] Sistema de preview funcionando
- [x] Geração automática funcionando

## 🎯 RESULTADO FINAL

O prompt MetaPrompt gerado contém **TODOS** os dados coletados durante a jornada, organizados em uma estrutura profissional que permite gerar sites completos e personalizados usando ferramentas de IA como Replit, Cursor ou Lovable.

**Status:** ✅ 100% dos dados do fluxo conectados ao prompt final