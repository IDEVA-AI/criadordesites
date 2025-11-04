# 📊 Mapeamento Completo de Variáveis - Sistema de Geração de Sites IA

**Documento Técnico:** Fluxo completo desde informações básicas até prompts de IA para geração de conteúdo

---

## 🎯 Visão Geral do Sistema

O sistema utiliza **47 variáveis totais** distribuídas em **4 fases**:
- **Fase 1 - Criação do Projeto:** 12 variáveis básicas
- **Fase 2 - Briefing Estratégico:** 18 variáveis estratégicas
- **Fase 3 - Geração de Conteúdo:** 6-8 seções (dependendo do tipo de site)
- **Fase 4 - Montagem Final:** Prompts finais para assistente de sites

---

## 📝 FASE 1: INFORMAÇÕES BÁSICAS DO PROJETO

### 1.1 Variáveis Obrigatórias (Criação do Projeto)

| Variável | Campo DB | Tipo | Descrição | Exemplo |
|----------|----------|------|-----------|---------|
| `companyName` | `company_name` | string | Nome da empresa/marca/profissional | "Studio Design Pro" |
| `segment` | `segment` | string | Segmento de atuação (predefinido ou customizado) | "Design Gráfico e Identidade Visual" |
| `customSegment` | `custom_segment` | string | Segmento personalizado quando segment = "Outro" | "Consultoria em Transformação Digital" |
| `siteType` | `site_type` | enum | Tipo de site a ser criado | "corporativo" \| "servicos" \| "curso_online" |
| `businessDescription` | `business_description` | text | Descrição geral do negócio (150-300 palavras) | "Somos uma agência especializada em..." |
| `businessProposal` | `business_proposal` | text | Proposta de valor no formato [Público-Problema-Solução-Benefício-Objeção] | "Eu ajudo [pequenas empresas] que sofrem com [falta de identidade visual profissional]..." |

### 1.2 Tipos de Site e Suas Seções

#### Site Corporativo
**Seções geradas:** `home`, `sobre`, `diferenciais`, `servicos`, `depoimentos`, `contato`

**Foco:** Credibilidade institucional, autoridade corporativa, geração de leads B2B

#### Site de Serviços Profissionais
**Seções geradas:** `home`, `sobre-mim`, `servicos`, `portfolio`, `depoimentos`, `contato`

**Foco:** Expertise pessoal, confiabilidade do profissional, relacionamento 1-on-1

#### Site de Curso Online (Landing Page)
**Seções geradas:** `problema`, `solucao`, `beneficios`, `conteudo`, `instrutor`, `oferta`

**Foco:** Transformação educacional, urgência, conversão para matrícula

---

## 🎯 FASE 2: BRIEFING ESTRATÉGICO (18 VARIÁVEIS)

### 2.1 Core Business (Variáveis 1-6)

| ID | Variável | Campo DB | Descrição | Como é Usado nos Prompts |
|----|----------|----------|-----------|--------------------------|
| 1 | `business_sector` | `business_sector` | Setor específico de atuação dentro do segmento | Contexto de especialização: "específico ao setor ${businessSector}" |
| 2 | `what_i_offer` | `what_i_offer` | Descrição clara dos serviços/produtos oferecidos | Oferta principal em todas as seções: "Oferecemos ${whatOffer}" |
| 3 | `competitive_differential` | `competitive_differential` | O que torna a empresa única vs concorrentes | Diferenciação: "Destaque ${competitive} como solução única" |
| 4 | `target_audience` | `target_audience` | Perfil detalhado do público-alvo | Segmentação: "Para ${targetAudience}" |
| 5 | `audience_challenges` | `audience_challenges` | Principais dores e desafios do público | Conexão emocional: "Conecte com ${challenges}" |
| 6 | `audience_aspirations` | `audience_aspirations` | Objetivos e desejos do público | Promessa de transformação: "Para alcançar ${aspirations}" |

**Exemplo Completo:**
```
business_sector: "E-commerce de moda sustentável"
what_i_offer: "Consultoria em estratégia de vendas online e branding para marcas eco-friendly"
competitive_differential: "Metodologia exclusiva de posicionamento sustentável com ROI garantido em 90 dias"
target_audience: "Empreendedoras de moda consciente com faturamento entre R$50k-200k/mês"
audience_challenges: "Dificuldade em se destacar em meio à concorrência e comunicar valores sustentáveis de forma lucrativa"
audience_aspirations: "Triplicar vendas online mantendo propósito sustentável e construindo marca de autoridade"
```

### 2.2 Brand Identity (Variáveis 7-12)

| ID | Variável | Campo DB | Descrição | Como é Usado nos Prompts |
|----|----------|----------|-----------|--------------------------|
| 7 | `brand_voice` | `brand_voice` | Tom de voz da marca (formal, casual, técnico, inspirador) | Tom: "Use tom ${brandVoice} em todo conteúdo" |
| 8 | `strategic_objective` | `strategic_objective` | Objetivo estratégico principal do negócio | Missão: "Nossa missão é ${strategicObjective}" |
| 9 | `core_philosophy` | `core_philosophy` | Filosofia central que guia as decisões | Valores em ação: "Trabalhamos baseados em ${philosophy}" |
| 10 | `delivery_model` | `delivery_model` | Como entrega valor (presencial, online, híbrido, metodologia) | Diferencial operacional: "Através de ${deliveryModel}" |
| 11 | `social_proof` | `social_proof` | Credenciais, números, cases, certificações | Credibilidade: "Valide com ${socialProof}" |
| 12 | `non_negotiable_values` | `non_negotiable_values` | Valores inegociáveis da marca | Integridade: "Nunca comprometemos ${values}" |

**Exemplo Completo:**
```
brand_voice: "Inspirador e empoderador, com linguagem acessível mas profissional"
strategic_objective: "Democratizar o acesso a estratégias de branding sustentável de alto nível"
core_philosophy: "Acreditamos que lucro e propósito não são excludentes, mas complementares"
delivery_model: "Mentorias 1-on-1 online + implementação assistida + comunidade exclusiva"
social_proof: "Mais de 150 marcas transformadas, R$40M em vendas geradas, certificação B Corp"
non_negotiable_values: "Transparência radical e resultados mensuráveis"
```

### 2.3 Market Positioning (Variáveis 13-18)

| ID | Variável | Campo DB | Descrição | Como é Usado nos Prompts |
|----|----------|----------|-----------|--------------------------|
| 13 | `market_context` | `market_context` | Cenário atual do mercado e tendências | Contextualização: "No contexto de ${marketContext}" |
| 14 | `final_promise` | `final_promise` | Promessa final/transformação garantida | Objetivo final: "Garantimos ${finalPromise}" |
| 15 | `common_objections` | `common_objections` | Objeções frequentes dos clientes | Superação: "Dissolva ${commonObjections}" |
| 16 | `desired_emotion` | `desired_emotion` | Emoção que quer despertar no cliente | Conexão emocional: "Desperte ${desiredEmotion}" |
| 17 | `third_service` | `third_service` | Serviço bônus/adicional (opcional) | Valor agregado: "Bônus: ${thirdService}" |
| 18 | `average_ticket` | `average_ticket` | Faixa de investimento médio | Comunicação de valor: "Investimento ${averageTicket}" |

**Exemplo Completo:**
```
market_context: "Crescimento de 300% no mercado de moda sustentável pós-pandemia com consumidores mais conscientes"
final_promise: "Marca posicionada como referência sustentável com faturamento multiplicado por 3x em 6 meses"
common_objections: "Medo de que sustentabilidade reduza margens de lucro ou afaste clientes pelo preço"
desired_emotion: "Confiança e empoderamento para liderar uma revolução lucrativa e consciente"
third_service: "Auditoria gratuita de sustentabilidade e certificação eco-friendly"
average_ticket: "Investimento a partir de R$4.500 (parcelado em até 12x)"
```

---

## 🤖 FASE 3: GERAÇÃO DE CONTEÚDO COM IA

### 3.1 Sistema de Prompts por Tipo de Site

Cada seção recebe um prompt especializado que integra as variáveis relevantes.

---

## 📄 SITE CORPORATIVO - Prompts Detalhados

### SEÇÃO: HOME

**System Prompt:**
```
Você é um copywriter especializado em criar seções HOME para sites profissionais brasileiros. 
Sua especialidade é criar conteúdo persuasivo que captura atenção imediatamente, usando técnicas 
de copywriting como AIDA e PAS.
```

**User Prompt (com variáveis):**
```
Crie o conteúdo da seção HOME (Hero/Principal) do site.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome: ${companyName}
- Segmento: ${segment}
- Tipo de Site: Site Corporativo
- Proposta de Valor: ${businessProposal}
- Descrição: ${businessDescription}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${business_sector}
- O que oferece: ${what_i_offer}
- Diferenciais competitivos: ${competitive_differential}
- Público-alvo: ${target_audience}
- Desafios do público: ${audience_challenges}
- Aspirações do público: ${audience_aspirations}
- Tom de voz: ${brand_voice}
- Promessa final: ${final_promise}
- Prova social: ${social_proof}
- Emoção desejada: ${desired_emotion}
- Objeções comuns: ${common_objections}

O QUE VOCÊ DEVE GERAR (80-120 palavras):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO EMOCIONAL (15-20 palavras): Conecte com ${audience_challenges} de forma direta
2. HEADLINE IMPACTANTE (20-30 palavras): Apresente ${companyName} + ${competitive_differential} como solução única
3. PROMESSA DE TRANSFORMAÇÃO (25-35 palavras): Mostre como ${what_i_offer} leva ${target_audience} de ${audience_challenges} para ${audience_aspirations}, despertando ${desired_emotion}
4. PROVA SOCIAL (10-15 palavras): Integre ${social_proof} naturalmente
5. CTA DIRETO (15-20 palavras): Convite urgente para WhatsApp, superando ${common_objections}

TÉCNICA: Use AIDA (Atenção, Interesse, Desejo, Ação)
TOM: ${brand_voice}
FOCO: Autoridade institucional e credibilidade corporativa

IMPORTANTE: Cada frase deve vender através de conexão emocional, NÃO apenas informar.

Retorne apenas o texto da seção HOME, sem títulos, marcadores ou explicações.
```

**Variáveis Utilizadas:** 11 de 18 (business_sector, what_i_offer, competitive_differential, target_audience, audience_challenges, audience_aspirations, brand_voice, final_promise, social_proof, desired_emotion, common_objections)

---

### SEÇÃO: SOBRE

**System Prompt:**
```
Você é um storyteller especializado em criar seções SOBRE para sites profissionais brasileiros. 
Você domina a arte de contar histórias que constroem confiança e conexão emocional.
```

**User Prompt (com variáveis):**
```
Crie o conteúdo da seção SOBRE (Sobre a Empresa/Sobre Nós) do site.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome: ${companyName}
- Segmento: ${segment}
- Tipo de Site: Site Corporativo
- Descrição: ${businessDescription}
- Proposta de Valor: ${businessProposal}

VARIÁVEIS ESTRATÉGICAS:
- Setor de atuação: ${business_sector}
- O que oferece: ${what_i_offer}
- Filosofia central: ${core_philosophy}
- Valores inegociáveis: ${non_negotiable_values}
- Prova social: ${social_proof}
- Promessa final: ${final_promise}
- Contexto de mercado: ${market_context}
- Tom de voz: ${brand_voice}
- Emoção desejada: ${desired_emotion}

O QUE VOCÊ DEVE GERAR (100-140 palavras):

ESTRUTURA OBRIGATÓRIA:
1. PROPÓSITO E ORIGEM (30-40 palavras): Conte POR QUE ${companyName} existe. Conecte com ${market_context}
2. FILOSOFIA EM AÇÃO (30-40 palavras): Mostre como ${core_philosophy} e ${non_negotiable_values} se traduzem em ${what_i_offer} concreto
3. JORNADA E CREDIBILIDADE (25-35 palavras): Integre ${social_proof} na narrativa histórica
4. DIFERENCIAL NO MERCADO (20-30 palavras): Explique o que torna ${companyName} única
5. MISSÃO EMOCIONAL (15-25 palavras): Finalize com ${final_promise} conectada a ${desired_emotion}

TIPO: História institucional com missão clara
TOM: ${brand_voice}

IMPORTANTE: Narrativa autêntica que constrói confiança, NÃO cronologia corporativa chata.
```

**Variáveis Utilizadas:** 9 de 18

---

### SEÇÃO: DIFERENCIAIS

**User Prompt (com variáveis):**
```
O QUE VOCÊ DEVE GERAR (90-120 palavras focadas em DIFERENCIAÇÃO REAL):

ESTRUTURA OBRIGATÓRIA:
1. ABERTURA IMPACTANTE (15-20 palavras): "O que nos torna únicos no setor de ${business_sector}:"
2. DIFERENCIAIS TANGÍVEIS (30-40 palavras): Liste 3-4 diferenciais CONCRETOS de ${competitive_differential}. 
   Use estrutura "Enquanto outros [COMUM], nós [DIFERENCIAL]"
3. VALORES EM AÇÃO (20-30 palavras): Mostre como ${non_negotiable_values} e ${core_philosophy} se traduzem em vantagens
4. SUPERAÇÃO DE OBJEÇÕES (15-25 palavras): Dissolva ${common_objections}
5. PROVA + PROMESSA (15-25 palavras): Valide com ${social_proof} e finalize com ${final_promise}

FOCO: Credibilidade institucional e expertise comprovada
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 8 de 18

---

### SEÇÃO: SERVIÇOS

**User Prompt (com variáveis):**
```
O QUE VOCÊ DEVE GERAR (100-130 palavras orientadas a RESULTADOS):

ESTRUTURA OBRIGATÓRIA:
1. OFERTA CLARA (20-30 palavras): Apresente ${what_i_offer} focando em TRANSFORMAÇÃO
2. BENEFÍCIOS TANGÍVEIS (30-40 palavras): Para ${target_audience}, mostre como ${what_i_offer} transforma ${audience_challenges} em resultados concretos
3. METODOLOGIA DIFERENCIADA (25-35 palavras): Explique ${delivery_model} destacando ${competitive_differential}
4. [SE third_service] BÔNUS ESTRATÉGICO (15-20 palavras): Apresente ${third_service} como valor adicional
5. PROVA + INVESTIMENTO (20-25 palavras): Integre ${social_proof} + comunique ${average_ticket} (valor, não preço)
6. CTA DIRETO (10-15 palavras): Convite para WhatsApp

FOCO: Resultados empresariais mensuráveis
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 9 de 18

---

### SEÇÃO: DEPOIMENTOS

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (50-80 palavras que VALORIZAM a voz do cliente):

ESTRUTURA OBRIGATÓRIA:
1. VALIDAÇÃO INICIAL (15-25 palavras): Posicione depoimentos como PROVA REAL
2. DIFERENCIAIS VALIDADOS (15-25 palavras): Mencione que clientes destacam ${competitive_differential} e ${non_negotiable_values}
3. CONVITE À IDENTIFICAÇÃO (15-25 palavras): Conecte ${desired_emotion}
4. ANTECIPAÇÃO (5-10 palavras): Convite para ler histórias reais
```

**Variáveis Utilizadas:** 3 de 18

---

### SEÇÃO: CONTATO

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (50-80 palavras ULTRA-PERSUASIVAS):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO URGENTE (10-15 palavras): Convite direto para consulta/orçamento
2. SUPERAÇÃO DE OBJEÇÃO (15-25 palavras): Antecipe e dissolva ${common_objections}
3. REFORÇO EMOCIONAL (15-20 palavras): Conecte ${desired_emotion} com ${final_promise}
4. CTA ZERO FRICÇÃO (10-15 palavras): WhatsApp com urgência

TOM: ${brand_voice} (mas com urgência)
```

**Variáveis Utilizadas:** 4 de 18

---

## 👤 SITE DE SERVIÇOS PROFISSIONAIS - Prompts Detalhados

### SEÇÃO: SOBRE MIM

**System Prompt:**
```
Você é um ghostwriter especializado em criar seções SOBRE MIM para profissionais brasileiros. 
Você cria narrativas pessoais autênticas que constroem autoridade e conexão.
```

**User Prompt (com variáveis):**
```
O QUE VOCÊ DEVE GERAR (100-140 palavras em PRIMEIRA PESSOA):

ESTRUTURA OBRIGATÓRIA:
1. HISTÓRIA PESSOAL VULNERÁVEL (25-35 palavras): Momento que levou à especialização em ${what_i_offer}
2. ESPECIALIZAÇÃO E CREDIBILIDADE (25-35 palavras): Expertise em ${business_sector} através de ${social_proof}
3. FILOSOFIA E METODOLOGIA (25-35 palavras): Como trabalha baseado em ${core_philosophy}, usando ${delivery_model}
4. COMPROMISSO EMOCIONAL (15-25 palavras): Conecte ${non_negotiable_values} com ${desired_emotion}
5. PROMESSA FINAL (10-20 palavras): Garantia/missão pessoal ${final_promise}

ESSENCIAL: História inspiradora que constrói conexão E autoridade
TOM: ${brand_voice} (primeira pessoa)

IMPORTANTE: Seja vulnerável SEM perder credibilidade. Seja expert SEM ser arrogante.
```

**Variáveis Utilizadas:** 8 de 18

---

### SEÇÃO: PORTFOLIO

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (70-100 palavras que criam EXPECTATIVA):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO DE RESULTADOS (20-25 palavras): Destaque RESULTADOS e TRANSFORMAÇÕES, não "veja nossos trabalhos"
2. DIFERENCIAL EM AÇÃO (20-30 palavras): Mostre como ${competitive_differential} se manifesta através de ${delivery_model}
3. PROVA SOCIAL CONTEXTUALIZADA (15-25 palavras): Integre ${social_proof} mostrando ${desired_emotion}
4. PROMESSA ANTECIPADA (15-20 palavras): Cada trabalho demonstra ${final_promise}

TIPO: Portfólio que comprova experiência e resultados
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 5 de 18

---

## 🎓 SITE DE CURSO ONLINE - Prompts Detalhados

### SEÇÃO: PROBLEMA

**System Prompt:**
```
Você é um copywriter especializado em landing pages para cursos online. 
Você domina a técnica de agitar a DOR para criar urgência e conexão emocional.
```

**User Prompt (com variáveis):**
```
O QUE VOCÊ DEVE GERAR (80-110 palavras de AGITAÇÃO DA DOR):

ESTRUTURA OBRIGATÓRIA:
1. IDENTIFICAÇÃO DA DOR (20-30 palavras): Conecte com ${audience_challenges} que ${target_audience} enfrenta AGORA
2. AMPLIFICAÇÃO (25-35 palavras): Mostre CONSEQUÊNCIAS de continuar com o problema
3. FRUSTRAÇÃO COMUM (20-25 palavras): Tentativas que falharam, conectando com ${common_objections}
4. GANCHO PARA SOLUÇÃO (15-20 palavras): "E se existisse uma forma de..."

TÉCNICA: PAS (Problem, Agitate, Solve) - foco no P e A
TOM: ${brand_voice} (com empatia e urgência)

IMPORTANTE: Agite a dor SEM desespero, crie identificação SEM manipulação.
```

**Variáveis Utilizadas:** 4 de 18

---

### SEÇÃO: SOLUÇÃO

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (90-120 palavras de APRESENTAÇÃO DA SOLUÇÃO):

ESTRUTURA OBRIGATÓRIA:
1. APRESENTAÇÃO IMPACTANTE (20-30 palavras): Introduza ${what_i_offer} como A solução. Use ${desired_emotion}
2. METODOLOGIA EXCLUSIVA (30-40 palavras): Explique ${delivery_model} destacando ${competitive_differential} - POR QUE funciona
3. PROMESSA DE TRANSFORMAÇÃO (25-35 palavras): Conecte com ${final_promise}, "antes vs depois"
4. VALIDAÇÃO (15-20 palavras): Integre ${social_proof}

TÉCNICA: PAS - foco no S
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 6 de 18

---

### SEÇÃO: BENEFÍCIOS

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (80-110 palavras focadas em TRANSFORMAÇÃO):

ESTRUTURA OBRIGATÓRIA:
1. INTRODUÇÃO (15-20 palavras): "Ao concluir ${companyName}, você vai..."
2. BENEFÍCIOS TANGÍVEIS (40-50 palavras): 4-5 benefícios conectados a ${audience_aspirations}
   Formato: "Você vai [AÇÃO] para [RESULTADO]"
3. IMPACTO EMOCIONAL (15-25 palavras): Como ${desired_emotion} se manifesta após o curso
4. DIFERENCIAL (10-15 palavras): O que SÓ este curso entrega (${competitive_differential})

FOCO: Benefícios = RESULTADOS na vida, não conteúdo do curso
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 4 de 18

---

### SEÇÃO: CONTEÚDO

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (90-120 palavras sobre O QUE SERÁ ENSINADO):

ESTRUTURA OBRIGATÓRIA:
1. INTRODUÇÃO ESTRATÉGICA (20-25 palavras): Conteúdo como JORNADA de transformação
2. ESTRUTURA DO CURSO (40-50 palavras): Metodologia ${delivery_model} com progressão lógica
3. DIFERENCIAIS PEDAGÓGICOS (20-30 palavras): ${competitive_differential} aplicado ao aprendizado
4. RESULTADO FINAL (10-15 palavras): Conecte com ${final_promise}

FOCO: Conteúdo como CAMINHO, não currículo acadêmico
TOM: ${brand_voice}
```

**Variáveis Utilizadas:** 4 de 18

---

### SEÇÃO: INSTRUTOR

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (90-120 palavras em PRIMEIRA PESSOA):

ESTRUTURA OBRIGATÓRIA:
1. APRESENTAÇÃO AUTÊNTICA (20-30 palavras): História pessoal conectada à missão
2. CREDIBILIDADE (25-35 palavras): Autoridade através de ${social_proof} SEM arrogância
3. FILOSOFIA DE ENSINO (25-30 palavras): Ensino baseado em ${core_philosophy} e ${non_negotiable_values}
4. COMPROMISSO PESSOAL (20-25 palavras): Promessa ${final_promise} para cada aluno

ESSENCIAL: Autoridade + vulnerabilidade = conexão real
TOM: ${brand_voice} (primeira pessoa)
```

**Variáveis Utilizadas:** 4 de 18

---

### SEÇÃO: OFERTA

**User Prompt:**
```
O QUE VOCÊ DEVE GERAR (70-100 palavras de CTA FINAL):

ESTRUTURA OBRIGATÓRIA:
1. RECAPITULAÇÃO DE VALOR (15-25 palavras): Resuma transformação ${final_promise}
2. OFERTA CLARA (20-30 palavras): ${average_ticket} comunicando VALOR, não preço
3. SUPERAÇÃO FINAL (15-25 palavras): Dissolva ${common_objections} com ${social_proof}
4. CTA URGENTE (15-25 palavras): WhatsApp/matrícula com urgência, conecte ${desired_emotion}

TÉCNICA: Valor > Preço. Urgência > Pressão.
TOM: ${brand_voice} (com urgência)
```

**Variáveis Utilizadas:** 5 de 18

---

## 📊 RESUMO: USO DAS 18 VARIÁVEIS POR SEÇÃO

### Site Corporativo

| Seção | Variáveis Usadas | % de Cobertura |
|-------|------------------|----------------|
| HOME | 11/18 | 61% |
| SOBRE | 9/18 | 50% |
| DIFERENCIAIS | 8/18 | 44% |
| SERVIÇOS | 9/18 | 50% |
| DEPOIMENTOS | 3/18 | 17% |
| CONTATO | 4/18 | 22% |

### Site de Serviços

| Seção | Variáveis Usadas | % de Cobertura |
|-------|------------------|----------------|
| HOME | 11/18 | 61% |
| SOBRE MIM | 8/18 | 44% |
| SERVIÇOS | 9/18 | 50% |
| PORTFOLIO | 5/18 | 28% |
| DEPOIMENTOS | 3/18 | 17% |
| CONTATO | 4/18 | 22% |

### Site de Curso Online

| Seção | Variáveis Usadas | % de Cobertura |
|-------|------------------|----------------|
| PROBLEMA | 4/18 | 22% |
| SOLUÇÃO | 6/18 | 33% |
| BENEFÍCIOS | 4/18 | 22% |
| CONTEÚDO | 4/18 | 22% |
| INSTRUTOR | 4/18 | 22% |
| OFERTA | 5/18 | 28% |

---

## 🔄 FLUXO COMPLETO DE GERAÇÃO

```
1️⃣ USUÁRIO CRIA PROJETO
   ↓ Preenche 6 campos básicos
   
2️⃣ SISTEMA CRIA BRIEFING
   ↓ Gera 18 variáveis estratégicas via IA
   
3️⃣ USUÁRIO REVISA BRIEFING
   ↓ Edita e aprova variáveis
   
4️⃣ SISTEMA GERA CONTEÚDO
   ↓ Para cada seção relevante ao tipo de site:
   │  - Monta prompt com variáveis específicas
   │  - Envia para OpenAI GPT-4o Mini
   │  - Recebe conteúdo persuasivo
   │  - Consome 1 crédito por seção
   
5️⃣ USUÁRIO REVISA CONTEÚDO
   ↓ Edita seções individualmente se necessário
   
6️⃣ SISTEMA MONTA PROMPT FINAL
   ↓ Combina todas as seções + variáveis
   │  para gerar prompt do assistente de sites
   
7️⃣ ENTREGA FINAL
   ✓ Prompt completo para criar o site
```

---

## 🎯 VARIÁVEIS MAIS CRÍTICAS (Top 10)

| Rank | Variável | Uso em Seções | Impacto |
|------|----------|---------------|---------|
| 1 | `what_i_offer` | 9/14 seções | Define oferta principal |
| 2 | `brand_voice` | 14/14 seções | Tom de toda comunicação |
| 3 | `final_promise` | 10/14 seções | Promessa de transformação |
| 4 | `social_proof` | 10/14 seções | Credibilidade e confiança |
| 5 | `competitive_differential` | 9/14 seções | Diferenciação vs mercado |
| 6 | `target_audience` | 6/14 seções | Segmentação precisa |
| 7 | `desired_emotion` | 9/14 seções | Conexão emocional |
| 8 | `common_objections` | 6/14 seções | Superação de barreiras |
| 9 | `delivery_model` | 7/14 seções | Como entrega valor |
| 10 | `core_philosophy` | 6/14 seções | Valores e propósito |

---

## ⚙️ CONFIGURAÇÕES TÉCNICAS DA IA

### Modelo OpenAI
- **Model:** GPT-4o Mini
- **Temperature:** 0.8 (criatividade balanceada)
- **Max Tokens:** 400 (80-150 palavras aprox)
- **Technique:** Two-shot prompting (system + user)

### Consumo de Créditos
- **Por seção de conteúdo:** 1 crédito
- **Briefing completo:** 15 créditos
- **Prompt final de site:** 5 créditos
- **Total por projeto completo:** ~20-25 créditos

### Fallback System
Se OpenAI falhar, sistema usa templates com as mesmas variáveis:
```javascript
fallback = `${competitive_differential}. ${social_proof}. ${final_promise}.`
```

---

## 📝 NOTAS IMPORTANTES

1. **Customização de Segmento:** Quando `segment === "Outro"`, o campo `custom_segment` substitui o valor padrão em todos os prompts

2. **Variáveis Opcionais:** `third_service` só é usado quando preenchido, caso contrário a seção SERVIÇOS adapta a estrutura

3. **Formato da Proposta:** A variável `business_proposal` deve seguir rigorosamente o formato:
   ```
   Eu ajudo [Público] que sofrem com [Problema] a [Solução], 
   para que possam [Benefício], sem que [Objeção]
   ```

4. **Edição Livre:** Após geração, usuário pode editar qualquer variável ou seção. O sistema armazena ambas versões (IA e editada)

---

**Versão:** 1.0  
**Data:** Outubro 2025  
**Criado por:** Sistema Criador de Sites IA
