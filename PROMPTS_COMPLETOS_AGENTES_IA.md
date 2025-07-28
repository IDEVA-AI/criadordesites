# 🤖 DOCUMENTAÇÃO COMPLETA DOS AGENTES IA - CRIADOR DE SITES

## 📋 VISÃO GERAL
Este documento apresenta todos os 6 agentes de IA implementados no sistema, com seus prompts, lógicas de processamento e exemplos de saída. Cada agente tem uma função específica no fluxo sequencial de criação de sites.

**Data**: 27 de Julho de 2025  
**Total de Agentes**: 6 agentes especializados  
**Endpoint Principal**: `/api/ai/generate`  

---

## 🔄 FLUXO SEQUENCIAL DOS AGENTES

```
Agente 1 (Business Summary) → 
Agente 2 (Business Proposal) → 
Agente 3 (Business Description) → 
Agente 4 (Site Objectives) → 
Agente 5 (Strategic Variables) → 
Agente 6 (Content Copy)
```

---

## 🎯 AGENTE 1: BUSINESS SUMMARY

### Configuração
- **Endpoint**: `/api/ai/generate`
- **Type**: `business_summary`
- **Função**: Combina input manual do usuário com dados da empresa
- **Localização**: `CreateProjectModal.tsx` - Step 2

### Contexto de Entrada
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "siteType": "{{site_type}}",
  "userInput": "{{user_manual_input}}"
}
```

### Lógica de Processamento
```typescript
// Implementação no server/routes.ts
const generateBusinessSummary = (
  companyName: string, 
  segment: string, 
  location: string, 
  siteType: string, 
  userInput: string
) => {
  // Se usuário digitou texto (>10 chars): Aprimora com contexto empresarial
  if (userInput && userInput.length > 10) {
    return `${companyName} é uma empresa de ${segment} localizada em ${location}. ${userInput} Focamos em entregar soluções de qualidade que atendem às necessidades específicas de nossos clientes.`;
  }
  
  // Se campo vazio: Gera resumo baseado em segmento + tipo de site
  const segmentDescriptions = {
    'Veterinária e Pet Shop': 'especializada em cuidados veterinários e bem-estar animal',
    'Tecnologia': 'focada em soluções digitais inovadoras',
    'Medicina e Saúde': 'dedicada ao atendimento médico especializado',
    // ... outros segmentos
  };
  
  const description = segmentDescriptions[segment] || `atuante no segmento de ${segment}`;
  return `${companyName} é uma empresa ${description}, localizada em ${location}, comprometida em oferecer serviços de excelência.`;
};
```

### Exemplo de Saída
```
"VetLife é uma empresa especializada em cuidados veterinários e bem-estar animal, localizada em São Paulo. Oferecemos atendimento veterinário completo com uma equipe de profissionais qualificados e equipamentos modernos. Focamos em entregar soluções de qualidade que atendem às necessidades específicas de nossos clientes."
```

---

## 🎯 AGENTE 2: BUSINESS PROPOSAL

### Configuração
- **Endpoint**: `/api/ai/generate`
- **Type**: `business_proposal`
- **Função**: Gera proposta estruturada no formato específico
- **Localização**: `CreateProjectModal.tsx` - Step 3 (auto-gerado)

### Formato Obrigatório
```
"Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]."
```

### Contexto de Entrada
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "location": "{{company_location}}",
  "siteType": "{{site_type}}",
  "businessSummary": "{{business_summary}}"
}
```

### Lógica de Processamento
```typescript
const generateBusinessProposition = (
  companyName: string, 
  segment: string, 
  location: string, 
  siteType: string, 
  businessSummary: string
) => {
  const segmentMappings = {
    'Veterinária e Pet Shop': {
      publicoAlvo: 'tutores de pets',
      problemaComum: 'dificuldades para encontrar cuidados veterinários de qualidade',
      solucaoOfertada: 'oferecer atendimento veterinário especializado',
      beneficioEntregue: 'garantir a saúde e bem-estar dos seus animais',
      objecaoEvitada: 'se preocupar com a qualidade do atendimento'
    },
    'Tecnologia': {
      publicoAlvo: 'empresas e empreendedores',
      problemaComum: 'desafios tecnológicos e falta de soluções digitais eficientes',
      solucaoOfertada: 'desenvolver soluções tecnológicas personalizadas',
      beneficioEntregue: 'otimizar processos e aumentar a produtividade',
      objecaoEvitada: 'lidar com sistemas complexos'
    }
    // ... outros segmentos
  };
  
  const mapping = segmentMappings[segment] || defaultMapping;
  
  // Personaliza baseado no businessSummary se disponível
  if (businessSummary.includes('pet') || businessSummary.includes('animal')) {
    return `Eu ajudo tutores de pets que sofrem com dificuldades para encontrar cuidados veterinários de qualidade a garantir atendimento especializado, para que possam manter a saúde dos seus animais, sem que se preocupem com a qualidade.`;
  }
  
  return `Eu ajudo ${mapping.publicoAlvo} que sofrem com ${mapping.problemaComum} a ${mapping.solucaoOfertada}, para que possam ${mapping.beneficioEntregue}, sem que ${mapping.objecaoEvitada}.`;
};
```

### Exemplo de Saída
```
"Eu ajudo tutores de pets que sofrem com dificuldades para encontrar cuidados veterinários de qualidade a garantir atendimento especializado e produtos confiáveis, para que possam manter a saúde e bem-estar dos seus animais de estimação, sem que se preocupem com a qualidade do atendimento."
```

---

## 🎯 AGENTE 3: BUSINESS DESCRIPTION

### Configuração
- **Endpoint**: `/api/ai/generate`
- **Type**: `business_description`
- **Função**: Expande proposta em descrição profissional completa
- **Localização**: `CreateProjectModal.tsx` - Step 3

### Contexto de Entrada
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

### Lógica de Processamento
```typescript
const generateDetailedDescription = (
  name: string, 
  segment: string, 
  location: string, 
  siteType: string, 
  summary: string, 
  proposal: string
) => {
  const segmentDetails = {
    'Veterinária e Pet Shop': `A ${name} é uma clínica veterinária completa localizada em ${location}, dedicada ao cuidado integral de animais de estimação. Oferecemos consultas veterinárias especializadas, exames diagnósticos modernos, cirurgias, vacinação e tratamentos preventivos. Nossa equipe de profissionais qualificados utiliza tecnologia de ponta para garantir o melhor atendimento.`,
    
    'Tecnologia': `A ${name} é uma empresa de tecnologia sediada em ${location}, especializada em desenvolvimento de soluções digitais inovadoras. Oferecemos serviços de desenvolvimento de software personalizado, consultoria em TI, automação de processos e transformação digital.`,
    
    'Medicina e Saúde': `A ${name} é uma clínica médica localizada em ${location}, focada em oferecer atendimento médico especializado e humanizado. Contamos com profissionais qualificados, equipamentos modernos e uma abordagem integral da saúde.`
    // ... outros segmentos
  };
  
  const baseDescription = segmentDetails[segment] || `A ${name} é uma empresa líder em ${segment}`;
  
  // Enriquece com businessSummary se disponível
  if (summary && summary.length > 20) {
    return `${baseDescription} ${summary} Nossa missão é entregar resultados excepcionais e construir relacionamentos duradouros através de transparência, inovação e compromisso com a qualidade.`;
  }
  
  return baseDescription;
};
```

### Exemplo de Saída
```
"A VetLife é uma clínica veterinária completa localizada em São Paulo, dedicada ao cuidado integral de animais de estimação. Oferecemos consultas veterinárias especializadas, exames diagnósticos modernos, cirurgias, vacinação e tratamentos preventivos. Nossa equipe de profissionais qualificados utiliza tecnologia de ponta para garantir o melhor atendimento. Oferecemos atendimento veterinário completo com uma equipe de profissionais qualificados e equipamentos modernos. Nossa missão é entregar resultados excepcionais e construir relacionamentos duradouros através de transparência, inovação e compromisso com a qualidade."
```

---

## 🎯 AGENTE 4: SITE OBJECTIVES

### Configuração
- **Endpoint**: `/api/ai/generate`
- **Type**: `site_objectives`
- **Função**: Define objetivos estratégicos baseado em TODAS as variáveis
- **Localização**: `CreateProjectModal.tsx` - Step 3

### Contexto de Entrada
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "siteType": "{{site_type}}",
  "location": "{{company_location}}",
  "businessSummary": "{{business_summary}}",
  "businessProposal": "{{business_proposal}}",
  "businessDescription": "{{business_description}}"
}
```

### Prompt Estruturado
```typescript
const objectivesPrompt = `Você é um consultor de estratégia digital. Defina os objetivos principais que o site da empresa "${company}" deve alcançar.

INFORMAÇÕES DA EMPRESA:
- [Nome da Empresa]: ${company}
- [Segmento]: ${segment}
- [Localização]: ${location}
- [Tipo de site]: ${siteType === 'corporativo' ? 'Site corporativo' : siteType === 'servicos' ? 'Site de serviços' : 'Site de curso online'}
- [Resumo do Negócio]: ${businessSummary}
- [Proposta do Negócio]: ${businessProposal}
- [Descrição Completa]: ${businessDescription}

INSTRUÇÕES:
1. Escreva entre 60-100 palavras
2. Foque em objetivos práticos e mensuráveis
3. Priorize: Apresentação da marca, facilitar contato via whatsapp, mostrar credibilidade
4. Mencione integração com WhatsApp se aplicável
5. Use linguagem direta e orientada a resultados
6. Gere insights
7. Evite gerar formulários`;
```

### Lógica de Processamento
```typescript
const generateSiteObjectives = (name: string, segment: string, siteType: string, location: string) => {
  const typeObjectives = {
    'corporativo': `Apresentar a marca ${name} como referência no mercado de ${segment}, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.`,
    
    'servicos': `Posicionar ${name} como especialista confiável em ${segment}, mostrando portfólio e metodologia de trabalho. Gerar leads qualificados através de WhatsApp para conversas personalizadas. Construir autoridade no mercado através de conteúdo relevante e resultados comprovados.`,
    
    'curso_online': `Estabelecer ${name} como plataforma educacional de referência em ${segment}. Atrair estudantes interessados através de conteúdo de valor e depoimentos. Facilitar matrículas e esclarecimentos via WhatsApp, criando relacionamento próximo com futuros alunos.`
  };
  
  return typeObjectives[siteType] || `Fortalecer presença digital da ${name}, gerar leads qualificados no segmento de ${segment} e facilitar contato via WhatsApp para conversões efetivas.`;
};
```

### Exemplo de Saída
```
"Apresentar a marca VetLife como referência no mercado de Veterinária e Pet Shop, destacando credibilidade e expertise em cuidados veterinários. Facilitar contato direto via WhatsApp para consultas e orçamentos de atendimento veterinário. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes para a saúde e bem-estar dos pets."
```

---

## 🎯 AGENTE 5: STRATEGIC VARIABLES

### Configuração
- **Endpoint**: `/api/projects/:id/generate-strategic-variables`
- **Função**: Gera as 14 variáveis estratégicas estruturadas
- **Localização**: `Briefing.tsx` - Botão "Preencher com IA"

### Contexto de Entrada
```json
{
  "companyName": "{{company_name}}",
  "segment": "{{company_segment}}",
  "siteType": "{{site_type}}",
  "location": "{{company_location}}",
  "businessSummary": "{{business_summary}}",
  "businessProposal": "{{business_proposal}}",
  "businessDescription": "{{business_description}}",
  "siteObjectives": "{{site_objectives}}"
}
```

### Lógica de Processamento
```typescript
const generateStrategicVariables = (project) => {
  const { companyName, segment, location, businessSummary, businessProposal, businessDescription } = project;
  
  // Variáveis base por segmento
  const segmentVariables = {
    'Veterinária e Pet Shop': {
      what_i_offer: `Serviços veterinários especializados e produtos de qualidade para pets em ${location}`,
      business_sector: 'Saúde Animal e Pet Care',
      competitive_differential: 'Atendimento personalizado com foco no bem-estar animal',
      target_audience: 'Tutores de pets que buscam cuidados de qualidade',
      audience_challenges: 'Dificuldade em encontrar veterinários de confiança',
      audience_aspirations: 'Garantir vida longa e saudável para seus pets',
      brand_voice: 'Cuidadoso, profissional e empático',
      strategic_objective: 'Ser a referência em cuidados veterinários na região',
      core_philosophy: 'Cada animal merece cuidados de excelência',
      delivery_model: 'Consultas presenciais com acompanhamento preventivo',
      social_proof: 'Anos de experiência, casos de sucesso em tratamentos',
      non_negotiable_values: 'Nunca comprometemos a qualidade do atendimento',
      market_context: 'Crescimento do mercado pet e humanização dos animais',
      final_promise: 'Transformar a relação entre tutores e pets através de cuidados de excelência'
    },
    
    'Tecnologia': {
      what_i_offer: `Soluções tecnológicas e desenvolvimento de software para empresas em ${location}`,
      business_sector: 'Tecnologia da Informação e Desenvolvimento de Software',
      competitive_differential: 'Soluções personalizadas com foco em resultados práticos',
      target_audience: 'Empresas que precisam otimizar processos através da tecnologia',
      audience_challenges: 'Sistemas desatualizados, processos manuais ineficientes',
      audience_aspirations: 'Automatizar processos, aumentar produtividade',
      brand_voice: 'Técnico mas acessível, focado em resultados práticos',
      strategic_objective: 'Ser o parceiro tecnológico de referência',
      core_philosophy: 'Tecnologia deve simplificar, não complicar',
      delivery_model: 'Análise detalhada, desenvolvimento ágil, implementação acompanhada',
      social_proof: 'Projetos entregues, economia gerada para clientes',
      non_negotiable_values: 'Não entregamos soluções que não agregam valor real',
      market_context: 'Transformação digital acelerada pós-pandemia',
      final_promise: 'Transformar desafios empresariais em oportunidades através da tecnologia'
    }
    // ... outros segmentos
  };
  
  const baseVars = segmentVariables[segment] || genericVariables;
  
  // Personaliza baseado no businessSummary e businessProposal
  if (businessSummary || businessProposal) {
    const combinedText = (businessSummary + ' ' + businessProposal).toLowerCase();
    
    // Aprimora target_audience baseado no conteúdo
    if (combinedText.includes('empresa')) {
      baseVars.target_audience = baseVars.target_audience.replace('Clientes', 'Empresas');
    }
    
    // Aprimora what_i_offer baseado na businessDescription
    if (businessDescription && businessDescription.length > 50) {
      const firstSentence = businessDescription.split('.')[0];
      if (firstSentence.length > 20) {
        baseVars.what_i_offer = firstSentence + '.';
      }
    }
  }
  
  return baseVars;
};
```

### Exemplo de Saída (JSONB)
```json
{
  "what_i_offer": "Serviços veterinários especializados e produtos de qualidade para pets em São Paulo",
  "business_sector": "Saúde Animal e Pet Care",
  "competitive_differential": "Atendimento personalizado com foco no bem-estar animal e orientação aos tutores",
  "target_audience": "Tutores de pets que buscam cuidados de qualidade para seus animais de estimação",
  "audience_challenges": "Dificuldade em encontrar veterinários de confiança, preocupação com a saúde dos pets",
  "audience_aspirations": "Garantir vida longa e saudável para seus pets, ter um veterinário de confiança",
  "brand_voice": "Cuidadoso, profissional e empático, com linguagem acessível mas técnica quando necessário",
  "strategic_objective": "Ser a referência em cuidados veterinários na região, reconhecida pela qualidade",
  "core_philosophy": "Cada animal merece cuidados de excelência e tutores bem orientados fazem a diferença",
  "delivery_model": "Consultas presenciais com acompanhamento preventivo, orientação personalizada",
  "social_proof": "Anos de experiência, casos de sucesso em tratamentos, depoimentos de tutores satisfeitos",
  "non_negotiable_values": "Nunca comprometemos a qualidade do atendimento por questões comerciais ou pressa",
  "market_context": "Crescimento do mercado pet e humanização dos animais aumenta demanda por serviços especializados",
  "final_promise": "Transformar a relação entre tutores e pets através de cuidados veterinários de excelência"
}
```

---

## 🎯 AGENTE 6: CONTENT COPY

### Configuração
- **Endpoint**: `/api/ai/generate`
- **Type**: `content_section`
- **Função**: Gera conteúdo personalizado usando TODAS as variáveis estratégicas
- **Localização**: `Content.tsx` - Botão "Gerar com IA" para cada seção

### Contexto de Entrada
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

### Templates por Seção e Tipo de Site

#### Template HOME - Site Corporativo
```typescript
home: {
  corporativo: `Bem-vindos à ${company}! ${whatOffer} com ${competitive}. Sabemos que ${targetAudience} enfrentam ${challenges}, e é exatamente por isso que nossa missão é ajudá-los a ${aspirations}. ${socialProof} e ${philosophy} nos tornam a escolha certa. ${finalPromise}. Entre em contato via WhatsApp e descubra como podemos transformar seu negócio.`
}
```

#### Template HOME - Site de Serviços
```typescript
home: {
  servicos: `Olá! Sou especialista em ${whatOffer}, oferecendo ${competitive} para ${targetAudience}. Entendo que ${challenges} são uma realidade, mas meu foco é ajudar você a ${aspirations}. Com ${socialProof} e ${deliveryModel}, garanto ${finalPromise}. Minha abordagem é baseada em ${philosophy} e ${values}. Vamos conversar no WhatsApp!`
}
```

#### Template HOME - Curso Online
```typescript
home: {
  curso_online: `Transforme sua carreira! ${whatOffer} com metodologia única que combina ${competitive}. Se você é ${targetAudience} e quer superar ${challenges} para ${aspirations}, este curso é para você. ${socialProof} e nosso compromisso com ${philosophy} garantem ${finalPromise}. Clique no WhatsApp e garante sua vaga!`
}
```

#### Template SOBRE - Site Corporativo
```typescript
sobre: {
  corporativo: `A ${company} nasceu da paixão por ${whatOffer} e do compromisso com ${philosophy}. Nossa jornada é marcada por ${socialProof} e pela dedicação em ajudar ${targetAudience} a superar ${challenges}. Construímos nossa reputação baseada em ${values}, sempre priorizando ${strategicObjective}. Hoje, nos orgulhamos de ${finalPromise} através de nosso ${deliveryModel} diferenciado.`
}
```

#### Template SERVIÇOS
```typescript
servicos: {
  corporativo: `${whatOffer} através de ${deliveryModel} desenvolvido especificamente para ${targetAudience}. Nossa abordagem combina ${competitive} com ${philosophy}, garantindo ${strategicObjective}. Sabemos que ${marketContext} exige soluções diferenciadas, por isso cada projeto é conduzido com base em ${values}. ${socialProof} nos permite entregar ${finalPromise}. Entre em contato via WhatsApp e descubra como podemos superar suas expectativas.`
}
```

#### Template CONTATO
```typescript
contato: {
  corporativo: `Pronto para ${aspirations} com a ${company}? Sabemos que ${targetAudience} buscam ${strategicObjective}, e é exatamente isso que oferecemos através de ${deliveryModel}. Nossa equipe está preparada para entregar ${finalPromise} baseado em ${philosophy} e ${values}. ${socialProof} nos permite garantir que você alcance seus objetivos. Não perca mais tempo - clique no WhatsApp e vamos conversar agora mesmo!`
}
```

#### Template DIFERENCIAIS
```typescript
diferenciais: {
  corporativo: `O que torna a ${company} única? Nosso ${competitive} combinado com ${philosophy} faz toda a diferença. Enquanto ${marketContext} apresenta desafios, nós oferecemos ${whatOffer} através de ${deliveryModel} baseado em ${values}. ${socialProof} nos permite garantir ${finalPromise} para ${targetAudience}. Nossa missão é ${strategicObjective}, sempre priorizando ${aspirations} de nossos clientes.`
}
```

### Lógica de Processamento
```typescript
const generateSectionContent = (
  section: string, 
  company: string, 
  segment: string, 
  siteType: string, 
  description: string, 
  variables: any
) => {
  // Extrai variáveis estratégicas para geração aprimorada
  const whatOffer = variables?.what_i_offer || `soluções de ${segment}`;
  const competitive = variables?.competitive_differential || 'atendimento personalizado';
  const targetAudience = variables?.target_audience || 'clientes que buscam excelência';
  const challenges = variables?.audience_challenges || 'necessidades específicas do mercado';
  const aspirations = variables?.audience_aspirations || 'alcançar seus objetivos';
  const brandVoice = variables?.brand_voice || 'profissional e acolhedor';
  const strategicObjective = variables?.strategic_objective || 'gerar resultados excepcionais';
  const philosophy = variables?.core_philosophy || 'compromisso com a excelência';
  const deliveryModel = variables?.delivery_model || 'atendimento personalizado';
  const socialProof = variables?.social_proof || 'experiência comprovada no mercado';
  const values = variables?.non_negotiable_values || 'qualidade e transparência';
  const marketContext = variables?.market_context || 'mercado competitivo atual';
  const finalPromise = variables?.final_promise || 'resultados que superam expectativas';

  const templates = {
    home: { /* templates por tipo de site */ },
    sobre: { /* templates por tipo de site */ },
    servicos: { /* templates por tipo de site */ },
    contato: { /* templates por tipo de site */ },
    diferenciais: { /* templates por tipo de site */ }
  };
  
  const sectionTemplates = templates[section];
  return sectionTemplates?.[siteType] || fallbackContent;
};
```

### Exemplo de Saída - Seção HOME
```
"Bem-vindos à VetLife! Serviços veterinários especializados e produtos de qualidade para pets em São Paulo com atendimento personalizado com foco no bem-estar animal e orientação aos tutores. Sabemos que tutores de pets que buscam cuidados de qualidade para seus animais de estimação enfrentam dificuldade em encontrar veterinários de confiança, preocupação com a saúde dos pets, e é exatamente por isso que nossa missão é ajudá-los a garantir vida longa e saudável para seus pets, ter um veterinário de confiança. Anos de experiência, casos de sucesso em tratamentos, depoimentos de tutores satisfeitos e cada animal merece cuidados de excelência e tutores bem orientados fazem a diferença nos tornam a escolha certa. Transformar a relação entre tutores e pets através de cuidados veterinários de excelência. Entre em contato via WhatsApp e descubra como podemos transformar seu negócio."
```

---

## 📊 RESUMO DOS AGENTES

### Ordem de Execução
1. **Business Summary** → Etapa 1 (Dados da Empresa)
2. **Business Proposal** → Etapa 1 (auto-gerado)
3. **Business Description** → Etapa 1 (botão IA)
4. **Site Objectives** → Etapa 1 (botão IA)
5. **Strategic Variables** → Etapa 2 (Briefing - botão IA)
6. **Content Copy** → Etapa 3 (Conteúdo - botão IA por seção)

### Dependências entre Agentes
- **Agente 2** usa saída do **Agente 1**
- **Agente 3** usa saídas dos **Agentes 1 e 2**
- **Agente 4** usa saídas dos **Agentes 1, 2 e 3**
- **Agente 5** usa saídas de **todos os agentes anteriores**
- **Agente 6** usa saídas de **todos os agentes anteriores + 14 variáveis estratégicas**

### Tabelas de Armazenamento
- **Agentes 1-4**: Dados salvos em `projects` (campos individuais)
- **Agente 5**: Dados salvos em `briefings.strategicVariables` (JSONB)
- **Agente 6**: Dados salvos em `contentSections` (múltiplos registros)

### Total de Variáveis Processadas
- **Input inicial**: ~10 variáveis base
- **Processamento sequencial**: ~70-80 variáveis intermediárias
- **Output final**: Prompt compilado com todas as variáveis

Este sistema garante que cada agente enriqueça progressivamente o contexto, resultando em conteúdo final altamente personalizado e estrategicamente alinhado com as necessidades específicas de cada empresa.