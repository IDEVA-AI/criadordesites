# EXEMPLOS E CASOS DE USO - CRIADOR DE SITES IA
## Guia Prático para Treinamento de IA

---

## 1. EXEMPLOS REAIS DE CADA AGENTE

### Exemplo Completo: Clínica Veterinária

#### Input Inicial (Etapas 1-2):
```
- Nome: Clínica Veterinária Pet Care
- Segmento: Saúde e Bem-estar
- Localização: São Paulo, SP
- Tipo de Site: Serviços
- WhatsApp: (11) 99999-9999
- Resumo Manual: "Atendemos cães e gatos com carinho há 15 anos"
```

#### Agente 1: Resumo do Negócio (business_summary)
**Input**: Dados acima + userInput: "Atendemos cães e gatos com carinho há 15 anos"

**Output**:
```
A Clínica Veterinária Pet Care é uma empresa do segmento Saúde e Bem-estar, localizada em São Paulo, SP, especializada em prestação de serviços de qualidade. Atendemos cães e gatos com carinho há 15 anos. Nossa atuação se baseia em oferecer soluções personalizadas que atendem às necessidades específicas de nossos clientes, sempre priorizando qualidade, eficiência e resultados sustentáveis.
```

#### Agente 2: Proposta Estruturada (business_proposal)
**Input**: Todos dados anteriores + resumo gerado

**Output**:
```
Eu ajudo tutores de cães e gatos que sofrem com a falta de um atendimento veterinário de confiança a encontrar cuidados especializados e carinhosos para seus pets, para que possam ter tranquilidade sobre a saúde de seus animais, sem que precisem se preocupar com a qualidade do atendimento.
```

#### Agente 3: Descrição Detalhada (business_description)
**Input**: Dados anteriores + proposta estruturada

**Output**:
```
A Clínica Veterinária Pet Care é uma instituição de saúde animal situada em São Paulo, SP, comprometida com a excelência no atendimento veterinário e cuidado especializado. Oferecemos serviços veterinários completos, consultas especializadas e tratamentos com metodologias modernas e carinhosas. Nossa equipe de veterinários experientes proporciona um ambiente acolhedor, focado no bem-estar animal e na tranquilidade dos tutores.

Eu ajudo tutores de cães e gatos que sofrem com a falta de um atendimento veterinário de confiança a encontrar cuidados especializados e carinhosos para seus pets, para que possam ter tranquilidade sobre a saúde de seus animais, sem que precisem se preocupar com a qualidade do atendimento. Nossa missão é entregar resultados excepcionais e construir relacionamentos duradouros com nossos clientes através de transparência, inovação e compromisso com a qualidade.
```

#### Agente 4: Objetivos do Site (site_objectives)
**Input**: Todos os dados anteriores + descrição completa

**Output**:
```
Posicionar Clínica Veterinária Pet Care como especialista confiável em Saúde e Bem-estar, mostrando portfólio de serviços e metodologia de trabalho carinhosa. Gerar leads qualificados através de WhatsApp para conversas personalizadas sobre cuidados veterinários. Construir autoridade no mercado através de conteúdo relevante sobre saúde animal e depoimentos de tutores satisfeitos.
```

#### Agente 5: Análise JSON (company_analysis)
**Input**: Todos os dados coletados

**Output JSON**:
```json
{
  "apresentacao_empresa": {
    "nome_tratado": "Clínica Veterinária Pet Care",
    "personalidade_comunicacao": "calorosa",
    "nivel_formalidade": "equilibrado",
    "foco_principal": "atendimento"
  },
  "diferencial_principal": {
    "tipo_diferencial": "experiencia",
    "mensagem_diferencial": "ter tranquilidade sobre a saúde de seus animais",
    "prova_diferencial": "tempo_mercado"
  },
  "facilitacao_contato": {
    "motivacao_contato": "consulta",
    "urgencia_contato": "media",
    "tom_convite": "convidativo"
  },
  "estrutura_site": {
    "secoes_necessarias": ["Home", "Sobre", "Serviços", "Contato", "Depoimentos"],
    "enfase_visual": "proximidade",
    "call_to_action_principal": "Agende sua consulta"
  }
}
```

---

## 2. VARIAÇÕES POR SEGMENTO

### Tecnologia - Software House

#### Proposta Típica:
"Eu ajudo empresas que sofrem com sistemas desatualizados a modernizar sua infraestrutura tecnológica, para que possam aumentar produtividade e competitividade, sem que precisem investir em equipes técnicas internas."

#### Análise JSON Esperada:
```json
{
  "apresentacao_empresa": {
    "personalidade_comunicacao": "tecnica",
    "nivel_formalidade": "formal",
    "foco_principal": "expertise"
  },
  "diferencial_principal": {
    "tipo_diferencial": "especializacao",
    "mensagem_diferencial": "aumentar produtividade e competitividade"
  },
  "estrutura_site": {
    "secoes_necessarias": ["Home", "Sobre", "Serviços", "Portfólio", "Contato"],
    "enfase_visual": "modernidade"
  }
}
```

### Educação - Curso Online

#### Proposta Típica:
"Eu ajudo profissionais que sofrem com a falta de qualificação específica a desenvolver habilidades práticas através de cursos online especializados, para que possam avançar em suas carreiras, sem que precisem sair de casa ou parar de trabalhar."

#### Análise JSON Esperada:
```json
{
  "apresentacao_empresa": {
    "personalidade_comunicacao": "amigavel",
    "nivel_formalidade": "casual",
    "foco_principal": "expertise"
  },
  "facilitacao_contato": {
    "motivacao_contato": "consulta",
    "tom_convite": "educativo"
  },
  "estrutura_site": {
    "secoes_necessarias": ["Home", "Cursos", "Sobre", "Depoimentos", "Contato"],
    "call_to_action_principal": "Faça sua matrícula"
  }
}
```

---

## 3. PADRÕES DE DETECÇÃO IA

### Personalidade de Comunicação

#### Calorosa:
**Palavras-chave**: "acolhedor", "carinho", "família", "cuidado", "amor"
**Segmentos típicos**: Saúde, Educação infantil, Serviços pessoais

#### Técnica:
**Palavras-chave**: "técnic", "especializ", "tecnologia", "sistema", "método"
**Segmentos típicos**: Tecnologia, Engenharia, Consultoria

#### Amigável:
**Palavras-chave**: "próxim", "amig", "pessoal", "acessível", "simples"
**Segmentos típicos**: Educação, Marketing, E-commerce

#### Profissional:
**Padrão**: Ausência de palavras emotivas, foco em resultados
**Segmentos típicos**: Advocacia, Arquitetura, Consultoria

### Nível de Formalidade

#### Casual:
**Palavras-chave**: "inovador", "jovem", "dinâmic", "descontraído"
**Tipos de site**: Curso online, E-commerce jovem

#### Formal:
**Palavras-chave**: "corporativ", "empresarial", "institucional", "tradição"
**Tipos de site**: Corporativo tradicional

#### Equilibrado:
**Padrão**: Mistura ou ausência dos extremos
**Mais comum**: Maioria dos casos

### Foco Principal

#### Serviços:
**Detecção**: Tipo "servicos" OU palavras como "atendimento", "consultoria"

#### Produtos:
**Palavras-chave**: "produto", "venda", "mercadoria", "loja"

#### Expertise:
**Palavras-chave**: "conhecimento", "expertise", "especialista", "experiência"

#### Atendimento:
**Palavras-chave**: "atendimento", "relacionamento", "cuidado", "personalizado"

---

## 4. CASOS DE USO COMPLEXOS

### Caso 1: Usuário Preenche Tudo Manualmente

**Cenário**: Usuário experiente que não quer usar IA

**Fluxo**:
1. Preenche todos campos sem clicar botões IA
2. Sistema ainda executa análise JSON na criação
3. Análise baseada 100% no conteúdo fornecido
4. JSON reflete exatamente o que usuário escreveu

**Tratamento IA**: Detectar padrões no texto manual e classificar adequadamente

### Caso 2: Dados Incompletos

**Cenário**: Usuário preenche mínimo obrigatório

**Tratamento**:
- Agentes usam dados do segmento como fallback
- Descrições genéricas mas profissionais
- JSON com valores padrão inteligentes

### Caso 3: Segmento "Diversos Setores"

**Tratamento Especial**:
- IA precisa inferir setor real do resumo/proposta
- Usa palavras-chave para detectar área de atuação
- Aplica regras do setor detectado

### Caso 4: Conteúdo Conflitante

**Cenário**: Resumo diz uma coisa, segmento selecionado é outro

**Resolução**:
- Priorizar conteúdo textual sobre seleção de dropdown
- Ajustar análise baseado no contexto real
- Sinalizar inconsistências no JSON (se possível)

---

## 5. PROMPTS INTERNOS DOS AGENTES

### Template Agente Resumo:
```
Você é um consultor de marketing que escreve resumos empresariais profissionais.

DADOS DA EMPRESA:
- Nome: {companyName}
- Segmento: {segment}  
- Localização: {location}
- Tipo de site: {siteType}
- Input do usuário: "{userInput}"

INSTRUÇÕES:
1. Se o usuário escreveu algo (>10 caracteres): Aprimore o texto dele com contexto empresarial
2. Se campo vazio: Gere resumo baseado no segmento e tipo de site
3. Use 2-3 frases profissionais
4. Mantenha tom adequado ao segmento
5. Mencione localização se relevante
6. Foque em credibilidade e qualidade

FORMATO: Texto corrido, sem bullets ou divisões
```

### Template Agente Proposta:
```
Você é um especialista em copywriting que cria propostas de valor estruturadas.

FORMATO OBRIGATÓRIO:
"Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]"

DADOS:
{contextData}

INSTRUÇÕES:
1. Identifique o público-alvo baseado no segmento
2. Defina o problema principal que o público enfrenta
3. Apresente a solução oferecida pela empresa
4. Destaque o benefício principal
5. Aborde uma objeção comum

SEGMENTOS E PADRÕES:
- Saúde: Público = pacientes, Problema = falta cuidado qualidade
- Tecnologia: Público = empresas, Problema = sistemas desatualizados
- Educação: Público = estudantes/profissionais, Problema = falta qualificação
[etc para todos os segmentos]
```

---

## 6. INTEGRAÇÃO COM OUTRAS FERRAMENTAS

### Prompt Final para Replit:
```
# BRIEFING COMPLETO PARA DESENVOLVIMENTO

## EMPRESA
**Nome**: {companyName}
**Segmento**: {segment}
**Localização**: {location}
**WhatsApp**: {whatsapp}

## PROPOSTA DE VALOR
{businessProposal}

## DESCRIÇÃO DETALHADA
{businessDescription}

## OBJETIVOS DO SITE
{siteObjectives}

## ANÁLISE TÉCNICA ESTRUTURADA
```json
{companyAnalysis}
```

## INSTRUÇÕES ESPECÍFICAS PARA DESENVOLVIMENTO

### Estrutura do Site
- **Seções obrigatórias**: {secoes_necessarias}
- **Ênfase visual**: {enfase_visual}
- **CTA principal**: {call_to_action_principal}

### Integração WhatsApp
- Botão fixo no canto inferior direito
- Link direto: https://wa.me/{whatsapp}
- Mensagem pré-definida baseada no CTA principal

### Tom de Comunicação
- **Personalidade**: {personalidade_comunicacao}
- **Formalidade**: {nivel_formalidade}
- **Foco**: {foco_principal}

### Diferencial Competitivo
- **Tipo**: {tipo_diferencial}
- **Mensagem**: {mensagem_diferencial}
- **Comprovação**: {prova_diferencial}

### Estratégia de Contato
- **Motivação**: {motivacao_contato}
- **Urgência**: {urgencia_contato}
- **Tom do convite**: {tom_convite}

## TECNOLOGIAS RECOMENDADAS
- Framework: React/Next.js
- Styling: Tailwind CSS
- Responsivo: Mobile-first
- WhatsApp API: Integração direta
- SEO: Meta tags otimizadas
```

### Adaptação para Cursor IDE:
```
// Configuração do projeto baseada na análise IA
const projectConfig = {
  company: {
    name: "{companyName}",
    segment: "{segment}",
    personality: "{personalidade_comunicacao}",
    formality: "{nivel_formalidade}"
  },
  
  structure: {
    sections: {secoes_necessarias},
    visualEmphasis: "{enfase_visual}",
    mainCTA: "{call_to_action_principal}"
  },
  
  contact: {
    whatsapp: "{whatsapp}",
    motivation: "{motivacao_contato}",
    urgency: "{urgencia_contato}",
    tone: "{tom_convite}"
  },
  
  differential: {
    type: "{tipo_diferencial}",
    message: "{mensagem_diferencial}",
    proof: "{prova_diferencial}"
  }
};

// Use esta configuração para gerar componentes personalizados
```

---

## 7. MÉTRICAS DE QUALIDADE IA

### KPIs dos Agentes:
- **Taxa de aceitação**: Usuários que editam vs mantêm conteúdo gerado
- **Tempo de geração**: < 3 segundos por agente
- **Consistência**: Análise JSON condizente com texto gerado
- **Precisão por segmento**: Acurácia das classificações automáticas

### Sinais de Qualidade:
- **Boa**: Usuário usa conteúdo sem editar
- **Ótima**: Usuário faz edições mínimas (typos, preferências)
- **Ruim**: Usuário reescreve tudo ou reclama da relevância

### Casos de Falha:
- JSON inconsistente (personalidade_comunicacao não bate com o texto)
- Proposta genérica demais
- Objetivos não alinhados com tipo de site
- Seções sugeridas inadequadas para o segmento

---

Este documento complementa a base de conhecimento principal com exemplos práticos e padrões reais que uma IA treinada deve reconhecer e replicar. Serve como guia para fine-tuning e validação de comportamentos esperados.