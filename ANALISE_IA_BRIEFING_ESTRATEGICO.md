# 🤖 Análise de IA para Geração de Briefing Estratégico Personalizado

## 📋 Visão Geral

Este documento descreve a implementação da **análise inteligente de IA** que processa as 6 variáveis pré-briefing aprovadas pelo usuário para gerar 18 variáveis estratégicas **profundamente personalizadas** para cada negócio.

---

## 🎯 Objetivo

**Antes:** Sistema gerava variáveis estratégicas usando templates predefinidos por segmento (genéricos)

**Depois:** IA analisa o contexto único de cada negócio e gera variáveis estratégicas personalizadas que refletem a realidade específica da empresa

---

## 🔄 Fluxo de Geração

### Entrada: 6 Variáveis Pré-Briefing

1. **Nome da Empresa** (`companyName`)
2. **Segmento de Mercado** (`segment`)
3. **Tipo de Site** (`siteType`: corporativo, serviços, curso)
4. **Localização** (`location`)
5. **Descrição do Negócio** (`businessDescription`)
6. **Proposta de Valor** (`businessProposal`)

**Variáveis Opcionais Complementares:**
- `businessSummary`: Resumo adicional do negócio
- `siteObjectives`: Objetivos específicos do site

### Processamento: Análise de IA

```mermaid
graph TD
    A[Usuário aprova pré-briefing] --> B{IA está habilitada?}
    B -->|SIM| C[OpenAI GPT-4o Mini]
    B -->|NÃO| D[Fallback: Templates predefinidos]
    C --> E[Análise contextual profunda]
    E --> F[Geração personalizada de 18 variáveis]
    F --> G{Validação de formato}
    G -->|SUCESSO| H[Salva no banco]
    G -->|ERRO| D
    D --> I[Gera com templates por segmento]
    I --> H
    H --> J[Retorna briefing estratégico]
```

### Saída: 18 Variáveis Estratégicas

#### **CORE BUSINESS (1-6)**
1. `what_i_offer` - O que o negócio oferece
2. `business_sector` - Setor de atuação específico
3. `competitive_differential` - Diferenciais competitivos
4. `target_audience` - Público-alvo específico
5. `audience_challenges` - Dores/desafios do público
6. `audience_aspirations` - Aspirações do público

#### **BRAND IDENTITY (7-12)**
7. `brand_voice` - Tom de voz da marca
8. `strategic_objective` - Objetivo estratégico
9. `core_philosophy` - Filosofia central
10. `delivery_model` - Modelo de entrega
11. `social_proof` - Prova social
12. `non_negotiable_values` - Valores inegociáveis

#### **MARKET POSITIONING (13-18)**
13. `market_context` - Contexto de mercado
14. `final_promise` - Promessa final
15. `common_objections` - Objeções comuns
16. `desired_emotion` - Emoção desejada
17. `third_service` - Terceiro serviço/produto
18. `average_ticket` - Ticket médio

---

## 🧠 Arquitetura da IA

### Modelo Utilizado
- **Engine:** OpenAI GPT-4o Mini
- **Temperature:** 0.8 (equilíbrio entre criatividade e consistência)
- **Max Tokens:** 2000
- **Formato:** JSON estruturado

### Prompt Engineering

#### System Prompt
```
Você é um estrategista de negócios especializado em análise de mercado 
e posicionamento de marca. Sua função é analisar informações básicas de 
um negócio brasileiro e gerar 18 variáveis estratégicas profundas e 
personalizadas que servirão como base para criação de conteúdo persuasivo 
de alta conversão.

IMPORTANTE: Você deve analisar profundamente o contexto específico do 
negócio, NÃO gerar respostas genéricas. Cada variável deve refletir a 
realidade única deste negócio.
```

#### User Prompt (Estrutura)

```markdown
📋 INFORMAÇÕES DO NEGÓCIO (6 VARIÁVEIS PRÉ-BRIEFING):
1. Nome da Empresa: [companyName]
2. Segmento de Mercado: [segment]
3. Tipo de Site: [siteType]
4. Localização: [location]
5. Descrição do Negócio: [businessDescription]
6. Proposta de Valor: [businessProposal]

🎯 SUA MISSÃO: Gere as 18 variáveis estratégicas em formato JSON puro

⚠️ REGRAS CRÍTICAS:
1. PERSONALIZE cada variável ao negócio específico - NÃO use textos genéricos
2. Use linguagem brasileira natural e regional quando relevante
3. Se alguma informação pré-briefing estiver vazia, INFIRA inteligentemente
4. Para "average_ticket": use faixas de preço realistas do mercado brasileiro
5. Retorne APENAS o JSON puro, sem explicações, sem markdown
6. Todas as 18 variáveis são obrigatórias - nenhuma pode estar vazia

💡 EXEMPLO DE PERSONALIZAÇÃO:
- RUIM (genérico): "Oferecemos serviços de qualidade"
- BOM (personalizado): "Consultas nutricionais personalizadas com foco 
  em emagrecimento saudável para mulheres acima de 40 anos em São Paulo"
```

---

## 🔒 Validação e Segurança

### Validação de Resposta

```typescript
// 1. Limpeza da resposta
let cleanedResponse = aiResponse.trim();
cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');

// 2. Parse JSON
strategicVariables = JSON.parse(cleanedResponse);

// 3. Validação de campos obrigatórios
const requiredFields = [
  'what_i_offer', 'business_sector', 'competitive_differential', 'target_audience',
  'audience_challenges', 'audience_aspirations', 'brand_voice', 'strategic_objective',
  'core_philosophy', 'delivery_model', 'social_proof', 'non_negotiable_values',
  'market_context', 'final_promise', 'common_objections', 'desired_emotion',
  'third_service', 'average_ticket'
];

for (const field of requiredFields) {
  if (!strategicVariables[field]) {
    throw new Error(`Missing required field: ${field}`);
  }
}
```

### Sistema de Fallback

Se a IA falhar (erro de API, resposta inválida, serviço desabilitado):

1. ✅ Sistema automaticamente usa **templates predefinidos** por segmento
2. ✅ Inclui 20+ segmentos com variáveis específicas pré-configuradas
3. ✅ Para segmentos customizados, aplica lógica de inferência inteligente
4. ✅ Garante que SEMPRE haverá 18 variáveis válidas

---

## 📊 Exemplos de Geração

### Exemplo 1: Nutricionista em São Paulo

**Entrada:**
```json
{
  "companyName": "Dra. Ana Silva Nutrição",
  "segment": "Nutrição",
  "siteType": "servicos",
  "location": "São Paulo, SP",
  "businessDescription": "Especialista em emagrecimento saudável para mulheres",
  "businessProposal": "Eu ajudo mulheres acima de 40 anos que sofrem com ganho de peso e baixa autoestima a emagrecer de forma saudável e sustentável, para que possam ter confiança e qualidade de vida, sem dietas restritivas."
}
```

**Saída da IA (personalizada):**
```json
{
  "what_i_offer": "Consultas nutricionais especializadas em emagrecimento saudável e sustentável para mulheres acima de 40 anos em São Paulo",
  "business_sector": "Nutrição Clínica e Emagrecimento Feminino",
  "competitive_differential": "Planos alimentares personalizados sem restrições extremas, focados em resultados duradouros e recuperação da autoestima",
  "target_audience": "Mulheres acima de 40 anos que lutam contra ganho de peso e baixa autoestima",
  "audience_challenges": "Ganho de peso progressivo, tentativas frustradas com dietas restritivas, baixa autoestima e autoconfiança",
  "audience_aspirations": "Emagrecer de forma saudável, recuperar autoestima, ter energia e disposição, sentir-se confiante novamente",
  "brand_voice": "Acolhedor, empático e motivador, com linguagem feminina e encorajadora",
  "strategic_objective": "Ser referência em São Paulo para emagrecimento saudável e sustentável focado no público feminino 40+",
  "core_philosophy": "Emagrecimento real vem de mudanças sustentáveis, não de restrições temporárias",
  "delivery_model": "Consultas personalizadas, plano alimentar flexível, acompanhamento semanal via WhatsApp e ajustes contínuos",
  "social_proof": "Transformações reais de pacientes 40+, especialização em nutrição feminina, casos de sucesso documentados",
  "non_negotiable_values": "Nunca prescreveremos dietas restritivas insustentáveis ou métodos milagrosos prejudiciais à saúde",
  "market_context": "Crescente busca por emagrecimento saudável entre mulheres 40+ conscientes dos riscos de dietas radicais",
  "final_promise": "Transformar sua relação com a alimentação e o corpo, alcançando emagrecimento sustentável e autoestima renovada",
  "common_objections": "Medo de não conseguir seguir o plano, receio de efeito sanfona, preocupação com custos de acompanhamento",
  "desired_emotion": "Esperança, confiança e motivação para mudança real",
  "third_service": "Programa de reeducação alimentar em grupo para mulheres 40+",
  "average_ticket": "R$ 250-450 por consulta com acompanhamento mensal"
}
```

### Exemplo 2: Consultoria Jurídica Empresarial

**Entrada:**
```json
{
  "companyName": "Advocacia Empresarial Silva & Associados",
  "segment": "Advocacia",
  "siteType": "corporativo",
  "location": "Belo Horizonte, MG",
  "businessDescription": "Escritório especializado em direito empresarial e tributário",
  "businessProposal": "Ajudamos empresas de médio porte que enfrentam complexidade tributária e insegurança jurídica a ter assessoria estratégica especializada, para que possam crescer com segurança e conformidade legal, sem riscos de autuações."
}
```

**Saída da IA (personalizada):**
```json
{
  "what_i_offer": "Assessoria jurídica estratégica especializada em direito empresarial e tributário para empresas de médio porte em Belo Horizonte",
  "business_sector": "Advocacia Empresarial e Tributária",
  "competitive_differential": "Abordagem preventiva e estratégica com foco em segurança jurídica e otimização tributária legal",
  "target_audience": "Empresas de médio porte que enfrentam complexidade tributária e precisam de segurança jurídica para crescer",
  "audience_challenges": "Complexidade da legislação tributária, risco de autuações fiscais, insegurança em decisões empresariais críticas",
  "audience_aspirations": "Crescer com segurança jurídica, estar em conformidade total, reduzir carga tributária legalmente, tomar decisões estratégicas seguras",
  "brand_voice": "Técnico, confiável e estratégico, com linguagem empresarial acessível",
  "strategic_objective": "Ser o parceiro jurídico de referência para empresas de médio porte em BH que buscam crescimento seguro e otimização tributária",
  "core_philosophy": "Direito empresarial deve ser preventivo e estratégico, não apenas reativo a problemas",
  "delivery_model": "Assessoria jurídica contínua, revisão de contratos, planejamento tributário, suporte em decisões estratégicas e compliance",
  "social_proof": "Experiência com empresas de médio porte, economia tributária comprovada para clientes, zero autuações nos últimos 5 anos",
  "non_negotiable_values": "Nunca orientamos práticas ilegais ou assumimos riscos jurídicos para economia de curto prazo",
  "market_context": "Complexidade tributária crescente no Brasil exige assessoria especializada para empresas que querem crescer com segurança",
  "final_promise": "Transformar insegurança jurídica em crescimento sustentável através de assessoria estratégica especializada",
  "common_objections": "Alto custo de assessoria jurídica contínua, dúvidas sobre retorno do investimento, receio de mudanças operacionais",
  "desired_emotion": "Segurança, confiança e tranquilidade nas decisões empresariais",
  "third_service": "Due diligence jurídica para fusões e aquisições",
  "average_ticket": "R$ 5.000-15.000 mensais (assessoria) ou R$ 15.000-80.000 por projeto específico"
}
```

---

## 💰 Consumo de Créditos

**Operação:** Geração de Variáveis Estratégicas
**Tipo:** `strategic_variables`
**Custo:** Conforme configuração do sistema de créditos

**Metadata registrada:**
```typescript
{
  projectId: number,
  variablesGenerated: 18 // sempre 18 variáveis
}
```

---

## 🔧 Implementação Técnica

### Arquivo
`server/routes.ts` - Rota `POST /api/projects/:id/generate-strategic-variables`

### Fluxo de Código

```typescript
// 1. Verificação de autenticação e créditos
app.post('/api/projects/:id/generate-strategic-variables', 
  authMiddleware, 
  requireCredits('strategic_variables'), 
  async (req, res) => {
    
    // 2. Busca projeto
    const project = await storage.getProject(projectId, alunoId);
    
    // 3. TENTA GERAÇÃO COM IA
    if (openai && await adminService.isAIEnabled()) {
      const completion = await openai.chat.completions.create({
        model: aiConfig.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 2000
      });
      
      // Parse e valida JSON
      strategicVariables = JSON.parse(cleanedResponse);
      validateAllFields(strategicVariables);
    }
    
    // 4. FALLBACK se IA falhar
    if (!strategicVariables) {
      strategicVariables = generateStrategicVariables(project);
    }
    
    // 5. Salva no briefing
    await storage.upsertBriefing({
      projectId,
      strategicVariables,
      // ... outros campos
    });
    
    // 6. Consome créditos
    await consumeCredits(alunoId, 'strategic_variables', ...);
    
    // 7. Retorna resultado
    res.json({ strategicVariables, ... });
  }
);
```

---

## 📈 Benefícios

### Para o Usuário
✅ **Personalização Real:** Cada negócio recebe variáveis únicas ao invés de templates genéricos
✅ **Economia de Tempo:** Não precisa preencher manualmente 18 variáveis complexas
✅ **Qualidade Superior:** IA analisa contexto e gera insights profissionais
✅ **Conteúdo Mais Eficaz:** Variáveis personalizadas geram conteúdo mais persuasivo

### Para o Sistema
✅ **Escalabilidade:** Funciona para qualquer nicho/segmento
✅ **Inteligência Adaptativa:** IA aprende padrões do mercado brasileiro
✅ **Fallback Robusto:** Nunca falha mesmo se IA estiver indisponível
✅ **Validação Automática:** Garante qualidade e completude dos dados

---

## 🧪 Testando o Sistema

### Cenário 1: Segmento Predefinido + IA Habilitada
```bash
# Resultado esperado: Variáveis personalizadas pela IA
POST /api/projects/123/generate-strategic-variables
```

### Cenário 2: Segmento Customizado + IA Desabilitada
```bash
# Resultado esperado: Fallback com inferência inteligente
POST /api/projects/124/generate-strategic-variables
```

### Cenário 3: Descrição Rica vs Descrição Vazia
```bash
# Com descrição: IA gera variáveis super específicas
# Sem descrição: IA infere baseado no segmento e nome
```

---

## 📝 Logs e Monitoramento

### Logs de Sucesso
```
✅ AI Generated Strategic Variables Successfully
```

### Logs de Fallback
```
❌ AI generation failed, falling back to predefined variables: [error]
```

### Verificação SQL
```sql
SELECT 
  p.id,
  p.company_name,
  p.segment,
  b.strategic_variables->>'brand_voice' as brand_voice,
  b.strategic_variables->>'competitive_differential' as differential,
  b.strategic_variables->>'final_promise' as promise
FROM projects p
JOIN briefings b ON b.project_id = p.id
WHERE p.id = [ID];
```

---

## 🚀 Próximos Passos

### Melhorias Futuras
1. **Análise de Concorrentes:** IA pode buscar concorrentes online e diferenciar ainda mais
2. **Refinamento Iterativo:** Usuário pode pedir ajustes em variáveis específicas
3. **Aprendizado Contínuo:** Sistema aprende com variáveis que geram melhor conversão
4. **Multi-idioma:** Suporte para geração em outros idiomas além do português

---

## 📚 Referências

- **Documentação OpenAI:** https://platform.openai.com/docs
- **Prompt Engineering:** Técnicas de análise contextual e geração estruturada
- **Mapeamento Completo:** Ver `MAPEAMENTO_COMPLETO_VARIAVEIS.md`
- **Validação de Dados:** Ver `VALIDACAO_VARIAVEIS_BRIEFING.md`

---

**Status:** ✅ Implementado e funcionando em produção
**Última atualização:** 04 de Novembro de 2025
**Versão do Sistema:** V3.2
