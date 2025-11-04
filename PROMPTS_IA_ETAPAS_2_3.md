# 🤖 PROMPTS DE IA - ETAPAS 2 & 3

## 📋 ÍNDICE
- [ETAPA 2: Dados da Empresa](#etapa-2-dados-da-empresa)
  - [1. Business Summary](#1-business-summary)
  - [2. Business Proposal](#2-business-proposal)
- [ETAPA 3: Descrição e Objetivos](#etapa-3-descrição-e-objetivos)
  - [3. Business Description](#3-business-description)
  - [4. Site Objectives](#4-site-objectives)

---

## ETAPA 2: DADOS DA EMPRESA

### 1. Business Summary ⭐

**📌 STATUS:** ✅ **USA OPENAI GPT-4o Mini**

**🎯 System Prompt:**

```
Você é um consultor de negócios especializado em criar resumos empresariais concisos e impactantes para o mercado brasileiro. Analise as informações fornecidas e crie um resumo profissional que capture a essência do negócio de forma clara e persuasiva.
```

**📝 User Prompt:**

```
Crie um resumo profissional do negócio com base nas informações fornecidas.

INFORMAÇÕES DO NEGÓCIO:
- Nome da Empresa: ${companyName}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de Site: ${siteType === 'corporativo' ? 'Corporativo' : siteType === 'servicos' ? 'Profissional/Serviços' : 'Curso Online'}
- Input do Usuário: ${userInput}

INSTRUÇÕES:
1. Se o usuário forneceu input, ENRIQUEÇA e OTIMIZE esse texto mantendo a essência
2. Se NÃO forneceu input, crie um resumo profissional baseado no segmento e tipo de site
3. Escreva entre 60-100 palavras
4. Use linguagem profissional e direta
5. Foque em: o que a empresa faz, como faz, e para quem faz
6. Mencione localização se relevante
7. Adapte o tom ao tipo de site (corporativo = institucional, serviços = pessoal, curso = educacional)
8. NÃO use clichês genéricos ou frases vazias
9. Seja específico ao segmento ${segment}

Retorne apenas o texto do resumo, sem explicações adicionais.
```

**⚙️ Configurações:**
- Model: GPT-4o Mini
- Max Tokens: 250
- Temperature: 0.7

**🔄 Fallback (se OpenAI falhar):**

---

**VERSÃO ANTIGA (Substituída):**

**📌 STATUS ANTERIOR:** ❌ **NÃO USAVA OPENAI** - Geração baseada em regras (fallback)

**🔧 Lógica de Geração:**

```javascript
// Contexto base
const baseContext = `A ${companyName} é uma empresa do segmento ${segment}, localizada em ${location}`;

// Contexto por tipo de site
- corporativo: ", focada em estabelecer presença digital sólida e profissional"
- servicos: ", especializada em prestação de serviços de qualidade"
- curso_online: ", dedicada ao ensino e capacitação profissional"

// Se usuário forneceu input:
`${baseContext}${typeContext}. ${userInput} Nossa atuação se baseia em oferecer soluções personalizadas que atendem às necessidades específicas de nossos clientes, sempre priorizando qualidade, eficiência e resultados sustentáveis.`

// Se NÃO forneceu input, usa mapeamento por segmento:
{
  'Saúde e Bem-estar': 'Comprometida com o cuidado e bem-estar de nossos pacientes, oferecemos serviços especializados com equipe qualificada e tecnologia de ponta.',
  'Tecnologia': 'Desenvolvemos soluções tecnológicas inovadoras que transformam negócios e otimizam processos, sempre na vanguarda das tendências do mercado.',
  'Educação': 'Dedicada à formação e desenvolvimento profissional, oferecemos programas educacionais de excelência com metodologias modernas e práticas.',
  'Consultoria': 'Fornecemos consultoria estratégica personalizada, ajudando empresas a alcançar seus objetivos através de análises precisas e soluções eficazes.',
  'Advocacia': 'Prestamos serviços jurídicos especializados com ética, transparência e compromisso total com os interesses de nossos clientes.',
  'Arquitetura': 'Criamos projetos arquitetônicos únicos que aliam funcionalidade, estética e sustentabilidade, transformando espaços em ambientes inspiradores.',
  'Marketing': 'Desenvolvemos estratégias de marketing integradas que conectam marcas aos seus públicos, gerando engajamento e resultados mensuráveis.',
  'E-commerce': 'Facilitamos vendas online através de plataformas otimizadas e estratégias digitais que maximizam conversões e experiência do cliente.',
  'Alimentação': 'Oferecemos produtos e serviços alimentícios de qualidade superior, priorizando sabor, nutrição e satisfação dos nossos clientes.',
  'Diversos Setores': 'Atuamos com versatilidade e expertise em múltiplas áreas, adaptando nossas soluções às necessidades específicas de cada cliente.'
}
```

---

### 2. Business Proposal ⭐

**📌 STATUS:** ✅ **USA OPENAI GPT-4o Mini**

**🎯 System Prompt:**

```
Você é um especialista em criar propostas de valor claras e persuasivas para negócios brasileiros. Analise cuidadosamente o segmento e resumo fornecidos e crie uma proposta específica baseada EXCLUSIVAMENTE nessas informações. Siga exatamente o formato solicitado.
```

**📝 User Prompt:**

```
Crie uma proposta de valor no formato ${formatoPrompt}

Contexto do negócio:
- Empresa: ${companyName}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de site: ${siteType}
- Resumo do negócio: ${businessSummary}

INSTRUÇÕES CRÍTICAS:
1. Use EXCLUSIVAMENTE as informações fornecidas acima
2. O segmento é "${segment}" - baseie-se NELE, não em outros
3. Analise o resumo do negócio para entender o contexto específico
4. NÃO force características de segmentos pré-definidos
5. Gere uma proposta autêntica e específica para ESTE negócio
6. IMPORTANTE: Use o formato correto para o tipo de site ${siteType}

Retorne apenas a frase da proposta, sem explicações adicionais.
```

**📋 Formatos por Tipo de Site:**

- **corporativo:**
  ```
  "A ${companyName} ajuda [Público] que sofrem com [Problema] a [Solução] para que possam [Benefício], sem que [Objeção]."
  ```

- **servicos:**
  ```
  "Eu ajudo [Público] que sofrem com [Problema] a [Solução] para que possam [Benefício], sem que [Objeção]."
  ```

- **curso_online:**
  ```
  "Este curso/programa ajuda [Público] que sofrem com [Problema] a [Solução] para que possam [Benefício], sem que [Objeção]."
  ```

**⚙️ Configurações:**
- Model: GPT-4o Mini
- Max Tokens: 200
- Temperature: 0.7

**🔄 Fallback (se OpenAI falhar):**

Usa mapeamento de segmentos com estrutura:
```javascript
{
  publicoAlvo: string,
  problemaComum: string,
  solucaoOfertada: string,
  beneficioEntregue: string,
  objecaoEvitada: string
}

// Exemplo - Veterinária e Pet Shop:
{
  publicoAlvo: 'tutores de pets',
  problemaComum: 'dificuldades para encontrar cuidados veterinários de qualidade e produtos confiáveis',
  solucaoOfertada: 'oferecer atendimento veterinário especializado e produtos premium',
  beneficioEntregue: 'garantir a saúde e bem-estar dos seus animais de estimação',
  objecaoEvitada: 'se preocupar com a qualidade do atendimento ou produtos inadequados'
}
```

---

## ETAPA 3: DESCRIÇÃO E OBJETIVOS

### 3. Business Description ⭐

**📌 STATUS:** ✅ **USA OPENAI GPT-4o Mini**

**🎯 System Prompt:**

```
Você é um redator especializado em criar descrições empresariais detalhadas e persuasivas para websites brasileiros. Analise todas as informações fornecidas e crie uma descrição rica em detalhes específicos do segmento, integrando naturalmente os dados do resumo e proposta de valor.
```

**📝 User Prompt:**

```
Crie uma descrição detalhada e profissional do negócio com base em todas as informações fornecidas.

INFORMAÇÕES COMPLETAS DO NEGÓCIO:
- Nome da Empresa: ${companyName}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de Site: ${siteType === 'corporativo' ? 'Corporativo' : siteType === 'servicos' ? 'Profissional/Serviços' : 'Curso Online'}
- Resumo do Negócio: ${businessSummary}
- Proposta de Valor: ${businessProposal}

INSTRUÇÕES:
1. Crie uma descrição COMPLETA e DETALHADA (120-160 palavras)
2. Comece apresentando a empresa, localização e segmento de atuação
3. Desenvolva ESPECIFICAMENTE os serviços/produtos oferecidos baseado no segmento ${segment}
4. Integre naturalmente o RESUMO DO NEGÓCIO e a PROPOSTA DE VALOR fornecidos
5. Mencione diferenciais competitivos específicos do segmento
6. Inclua informações sobre equipe/metodologia/infraestrutura quando relevante
7. Finalize com missão/compromisso com o cliente
8. Use linguagem profissional adequada ao tipo de site
9. Seja ESPECÍFICO ao segmento - evite descrições genéricas
10. NÃO invente informações não fornecidas - use o contexto do segmento

Retorne apenas o texto da descrição, sem explicações adicionais.
```

**⚙️ Configurações:**
- Model: GPT-4o Mini
- Max Tokens: 350
- Temperature: 0.7

**🔄 Fallback (se OpenAI falhar):**

---

**VERSÃO ANTIGA (Substituída):**

**📌 STATUS ANTERIOR:** ❌ **NÃO USAVA OPENAI** - Geração baseada em regras (fallback)

**🔧 Lógica de Geração:**

Usa mapeamento detalhado por segmento:

```javascript
const segmentDetails = {
  'Veterinária e Pet Shop': `A ${name} é uma clínica veterinária completa localizada em ${location}, dedicada ao cuidado integral de animais de estimação. Oferecemos consultas veterinárias especializadas, exames diagnósticos modernos, cirurgias, vacinação e tratamentos preventivos. Nossa equipe de profissionais qualificados utiliza tecnologia de ponta para garantir o melhor atendimento. Além dos serviços clínicos, contamos com uma pet shop completa com produtos premium, rações especializadas, medicamentos e acessórios para pets.`,
  
  'Tecnologia': `A ${name} é uma empresa de tecnologia sediada em ${location}, especializada em desenvolvimento de soluções digitais inovadoras. Oferecemos serviços de desenvolvimento de software personalizado, consultoria em TI, automação de processos e transformação digital. Nossa equipe técnica experiente trabalha com as mais modernas tecnologias para entregar soluções eficientes e escaláveis que atendem às necessidades específicas de cada cliente.`,
  
  'Medicina e Saúde': `A ${name} é uma clínica médica localizada em ${location}, focada em oferecer atendimento médico especializado e humanizado. Contamos com profissionais qualificados, equipamentos modernos e uma abordagem integral da saúde. Nossos serviços incluem consultas especializadas, exames diagnósticos, tratamentos personalizados e acompanhamento médico contínuo, sempre priorizando o bem-estar e a qualidade de vida dos nossos pacientes.`,
  
  'Educação': `A ${name} é uma instituição educacional situada em ${location}, comprometida com a excelência no ensino e desenvolvimento profissional. Oferecemos cursos especializados, treinamentos corporativos e programas de capacitação com metodologias inovadoras. Nossa equipe de educadores experientes proporciona um ambiente de aprendizado dinâmico, focado no desenvolvimento de competências práticas e conhecimentos atualizados para o mercado de trabalho.`,
  
  'Serviços Automotivos': `A ${name} é uma oficina automotiva especializada localizada em ${location}, dedicada à manutenção e reparos de veículos com excelência técnica. Oferecemos serviços completos de mecânica, diagnóstico computadorizado, troca de peças, manutenção preventiva e corretiva. Nossa equipe de mecânicos certificados utiliza equipamentos modernos e peças de qualidade para garantir o melhor desempenho e segurança do seu veículo.`,
  
  'Marketing Digital': `A ${name} é uma agência de marketing digital sediada em ${location}, especializada em estratégias digitais que geram resultados reais. Oferecemos serviços de gestão de redes sociais, anúncios online, SEO, criação de conteúdo e campanhas de performance. Nossa equipe de especialistas trabalha com dados e métricas para otimizar cada investimento e maximizar o retorno dos nossos clientes.`,
  
  'Nutrição': `A ${name} é um consultório de nutrição localizado em ${location}, dedicado a transformar vidas através da alimentação consciente. Oferecemos consultas nutricionais personalizadas, planos alimentares individualizados, acompanhamento contínuo e educação nutricional. Nossa abordagem combina ciência, praticidade e respeito ao estilo de vida de cada paciente para alcançar resultados sustentáveis.`,
  
  'Personal Trainer': `A ${name} é um serviço de personal training em ${location}, focado em transformação física através de treinos personalizados. Oferecemos avaliação física completa, treinos individualizados, acompanhamento profissional e orientação nutricional básica. Nossa metodologia combina técnica, motivação e respeito aos limites individuais para garantir resultados seguros e duradouros.`,
  
  'Psicologia': `A ${name} é um consultório de psicologia localizado em ${location}, dedicado ao cuidado da saúde mental e bem-estar emocional. Oferecemos atendimento psicológico individual, terapia de casal, orientação familiar e grupos terapêuticos. Nossa abordagem humanizada respeita a singularidade de cada pessoa, promovendo autoconhecimento, desenvolvimento pessoal e qualidade de vida.`,
  
  'Restaurante': `O ${name} é um restaurante localizado em ${location}, dedicado a proporcionar experiências gastronômicas memoráveis. Oferecemos pratos autorais preparados com ingredientes frescos e selecionados, ambiente acolhedor e atendimento diferenciado. Nossa cozinha combina técnica, criatividade e paixão pela gastronomia para criar momentos especiais para cada cliente.`,
  
  'Turismo': `A ${name} é uma agência de turismo situada em ${location}, especializada em criar experiências de viagem autênticas e inesquecíveis. Oferecemos roteiros personalizados, passeios exclusivos, guias especializados e suporte completo durante toda a viagem. Nossa expertise local e parcerias estratégicas garantem que cada experiência seja única e conecte verdadeiramente os viajantes aos destinos.`,
  
  'Consultoria': `A ${name} é uma consultoria empresarial localizada em ${location}, dedicada a impulsionar o crescimento de empresas através de soluções estratégicas. Oferecemos diagnóstico empresarial, planejamento estratégico, otimização de processos e mentoria executiva. Nossa experiência comprovada e metodologia prática transformam desafios em oportunidades de crescimento sustentável.`
};

// Fallback genérico se segmento não estiver mapeado:
const baseDescription = segmentDetails[segment] || `A ${name} é uma empresa líder em ${segment}, localizada em ${location}, dedicada a oferecer soluções de qualidade e atendimento personalizado.`;

// Se houver business summary (>20 caracteres), enriquece:
if (summary && summary.length > 20) {
  return `${baseDescription} ${summary} Nossa missão é entregar resultados excepcionais e construir relacionamentos duradouros com nossos clientes através de transparência, inovação e compromisso com a qualidade.`;
}
```

---

### 4. Site Objectives ⭐

**📌 STATUS:** ✅ **USA OPENAI GPT-4o Mini**

**🎯 System Prompt:**

```
Você é um consultor de estratégia digital especializado em definir objetivos claros e mensuráveis para websites brasileiros. Analise todas as informações do negócio e crie objetivos estratégicos que direcionam todo o desenvolvimento do site para resultados concretos.
```

**📝 User Prompt:**

```
Você é um consultor de estratégia digital. Defina os objetivos principais que o site deve alcançar com base em TODAS as informações fornecidas.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome da Empresa: ${company}
- Segmento: ${segment}
- Localização: ${location}
- Tipo de Site: ${type === 'corporativo' ? 'Site Corporativo' : type === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
- Resumo do Negócio: ${businessSummary}
- Proposta de Valor: ${businessProposal}
- Descrição Detalhada: ${businessDescription}

INSTRUÇÕES:
1. Analise TODOS os dados fornecidos (resumo, proposta, descrição) para criar objetivos estratégicos
2. Escreva entre 60-100 palavras
3. Defina 3-4 objetivos ESPECÍFICOS e MENSURÁVEIS para o site
4. PRIORIZE sempre:
   - Apresentação profissional da marca/serviço
   - Facilitar contato via WhatsApp (canal principal de conversão)
   - Demonstrar credibilidade através de casos/depoimentos/portfólio
5. Adapte os objetivos ao tipo de site:
   - Corporativo: foco em institucional + leads B2B
   - Serviços: foco em autoridade pessoal + consultas diretas
   - Curso Online: foco em matrículas + relacionamento educacional
6. Seja ESPECÍFICO ao segmento ${segment}
7. Use linguagem direta e orientada a RESULTADOS
8. Mencione WhatsApp como canal estratégico de conversão
9. NÃO mencione formulários de contato - priorizamos WhatsApp

Retorne apenas o texto dos objetivos, sem explicações adicionais.
```

**⚙️ Configurações:**
- Model: GPT-4o Mini
- Max Tokens: 250
- Temperature: 0.7

**🔄 Fallback (se OpenAI falhar):**

---

**VERSÃO ANTIGA (Substituída):**

**📌 STATUS ANTERIOR:** ❌ **NÃO USAVA OPENAI** - Geração baseada em regras (fallback)

**🔧 Lógica de Geração:**

Mapeamento por tipo de site:

```javascript
const typeObjectives = {
  'corporativo': `Apresentar a marca ${name} como referência no mercado de ${segment}, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.`,
  
  'servicos': `Posicionar ${name} como especialista confiável em ${segment}, mostrando portfólio e metodologia de trabalho. Gerar leads qualificados através de WhatsApp para conversas personalizadas. Construir autoridade no mercado através de conteúdo relevante e resultados comprovados.`,
  
  'curso_online': `Estabelecer ${name} como plataforma educacional de referência em ${segment}. Atrair estudantes interessados através de conteúdo de valor e depoimentos. Facilitar matrículas e esclarecimentos via WhatsApp, criando relacionamento próximo com futuros alunos.`
};

// Fallback genérico:
return typeObjectives[siteType] || `Fortalecer presença digital da ${name}, gerar leads qualificados no segmento de ${segment} e facilitar contato via WhatsApp para conversões efetivas.`;
```

**📋 Prompt de Referência (não enviado para IA):**

O código contém um prompt estruturado que serve como documentação interna:

```
Você é um consultor de estratégia digital. Defina os objetivos principais que o site da empresa "${company}" deve alcançar.

INFORMAÇÕES DA EMPRESA:
- [Nome da Empresa]: ${company}
- [Segmento]: ${segment}
- [Localização]: ${location}
- [Tipo de site]: ${siteType === 'corporativo' ? 'Site corporativo' : siteType === 'servicos' ? 'Site de serviços' : 'Site de curso online'}
- [Resumo do Negócio]: ${businessSummary}
- [Proposta do Negócio]: ${businessProposal}
- [Descrição Completa]: ${businessDescription}

INSTRUÇÕES:
0. [Busque os dados e descrição do negócio para gerar]
1. Escreva entre 60-100 palavras
2. Foque em objetivos práticos e mensuráveis
3. Priorize: Apresentação da marca, facilitar contato via whatsapp, mostrar credibilidade
4. Mencione integração com WhatsApp se aplicável
5. Use linguagem direta e orientada a resultados
6. Gere insights
7. Evite gerar formulários
```

---

## 📊 RESUMO EXECUTIVO

| Campo | Usa OpenAI? | Modelo | Temperatura | Max Tokens |
|-------|-------------|--------|-------------|------------|
| **Business Summary** | ✅ **SIM** | GPT-4o Mini | 0.7 | 250 |
| **Business Proposal** | ✅ **SIM** | GPT-4o Mini | 0.7 | 200 |
| **Business Description** | ✅ **SIM** | GPT-4o Mini | 0.7 | 350 |
| **Site Objectives** | ✅ **SIM** | GPT-4o Mini | 0.7 | 250 |

**💡 Insights:**

1. **✅ TODOS OS 4 CAMPOS agora usam IA verdadeira** com OpenAI GPT-4o Mini
2. **✅ Sistema otimiza respostas dos usuários** através de IA contextual
3. **✅ Cada campo tem prompt específico** adaptado ao seu propósito
4. **✅ Fallbacks mantidos** para garantir funcionamento mesmo se OpenAI falhar
5. **✅ Sistema prioriza personalização** através de geração inteligente com IA

---

## 🎯 MELHORIAS IMPLEMENTADAS

### ✅ Todas as oportunidades foram implementadas:

1. **Business Summary:** ✅ **IMPLEMENTADO**
   - Agora usa IA para enriquecer o input do usuário
   - Cria narrativa personalizada baseada no segmento
   - System Prompt: "Consultor de negócios especializado em resumos empresariais"

2. **Business Description:** ✅ **IMPLEMENTADO**
   - IA gera descrições únicas integrando todos os dados anteriores
   - Combina resumo e proposta de forma criativa e contextual
   - System Prompt: "Redator especializado em descrições empresariais detalhadas"

3. **Site Objectives:** ✅ **IMPLEMENTADO**
   - IA analisa TODOS os dados anteriores (resumo, proposta, descrição)
   - Gera objetivos estratégicos customizados e mensuráveis
   - System Prompt: "Consultor de estratégia digital especializado"

**Nova Vantagem:** ✅ Personalização máxima em todos os 4 campos  
**Custo:** 4 chamadas OpenAI (em vez de 1), mas com fallbacks seguros  
**Benefício:** Conteúdo muito mais rico, específico e contextualizado
