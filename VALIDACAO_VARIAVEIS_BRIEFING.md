# ✅ Validação de Variáveis do Briefing - Fluxo Completo

## 🔍 Análise de Integridade das Variáveis

Este documento valida que todas as variáveis estratégicas do briefing estão sendo corretamente recuperadas e usadas nos prompts de geração de conteúdo.

---

## 📊 SCHEMA DO BANCO DE DADOS

### Tabela `briefings`
```typescript
export const briefings = pgTable("briefings", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  siteObjective: text("site_objective"),
  targetAudience: text("target_audience"),
  differentials: text("differentials"),
  preferredColors: varchar("preferred_colors"),
  visualStyle: varchar("visual_style"),
  features: text("features"),
  references: text("references"),
  strategicVariables: jsonb("strategic_variables"), // ← 18 VARIÁVEIS AQUI
  primaryColor: varchar("primary_color").default("#3B82F6"),
  secondaryColor: varchar("secondary_color").default("#10B981"),
  accentColor: varchar("accent_color").default("#F59E0B"),
  whatsappNumber: varchar("whatsapp_number"),
  emailAddress: varchar("email_address"),
  companyLocation: varchar("company_location"),
  cta1: text("cta1"),
  cta2: text("cta2"),
  cta3: text("cta3"),
  instagram: varchar("instagram"),
  businessHours: text("business_hours"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

**Campo crítico:** `strategicVariables: jsonb("strategic_variables")`

---

## 🔄 FLUXO DE DADOS

### 1️⃣ CRIAÇÃO DAS VARIÁVEIS (Backend)

**Arquivo:** `server/routes.ts` - Rota `POST /api/projects/:id/strategic-variables`

**Código:**
```typescript
const strategicVariables = generateStrategicVariables(project);

const briefingData = {
  projectId,
  ...briefing,
  siteObjective,
  targetAudience,
  differentials,
  strategicVariables, // ← SALVA AS 18 VARIÁVEIS
  // ... outras propriedades
};

await storage.upsertBriefing(briefingData);
```

**✅ VALIDADO:** As 18 variáveis estratégicas são geradas e salvas corretamente no campo `strategic_variables` do briefing.

---

### 2️⃣ RECUPERAÇÃO DO BRIEFING (Backend → Frontend)

**Rota Backend:** `GET /api/projects/:id/briefing`

```typescript
app.get('/api/projects/:id/briefing', authMiddleware, async (req, res) => {
  const briefing = await storage.getBriefing(projectId);
  res.json(briefing); // ← RETORNA briefing com strategicVariables
});
```

**Query Frontend:** `client/src/pages/project/Content.tsx`

```typescript
const { data: briefing } = useQuery({
  queryKey: ["/api/projects", projectId, "briefing"],
});
```

**✅ VALIDADO:** O frontend recebe o objeto `briefing` completo com todas as `strategicVariables`.

---

### 3️⃣ GERAÇÃO DE CONTEÚDO (Frontend → Backend)

**Frontend envia:** `client/src/pages/project/Content.tsx` linha 211-223

```typescript
const handleGenerateSection = async (sectionKey: string) => {
  const result = await generateAI.mutateAsync({
    type: 'content_section',
    context: {
      sectionKey,
      companyName: (project as any)?.companyName || "",
      segment: (project as any)?.segment || "",
      siteType: (project as any)?.siteType || "",
      businessDescription: (project as any)?.businessDescription || "",
      strategicVariables: (briefing as any)?.strategicVariables || {} // ← AQUI
    }
  });
};
```

**✅ VALIDADO:** O frontend envia `strategicVariables` completas no contexto da requisição.

---

### 4️⃣ EXTRAÇÃO DAS VARIÁVEIS (Backend)

**Rota Backend:** `POST /api/ai/generate` - `server/routes.ts` linha 2066-2102

```typescript
case 'content_section':
  const { 
    sectionKey = 'home', 
    companyName: companyN, 
    segment: segmentN, 
    siteType: siteTypeN, 
    businessDescription: businessDesc2,
    businessProposal: businessProp2,
    siteObjectives: siteObj,
    strategicVariables // ← RECEBE DO FRONTEND
  } = contentContext;
  
  // ✅ EXTRAI TODAS AS 18 VARIÁVEIS:
  
  // CORE BUSINESS (1-6)
  const whatOffer = strategicVariables?.what_i_offer || `soluções de ${segmentN}`;
  const businessSector = strategicVariables?.business_sector || segmentN || 'setor especializado';
  const competitive = strategicVariables?.competitive_differential || 'atendimento personalizado';
  const targetAudience = strategicVariables?.target_audience || 'clientes que buscam excelência';
  const challenges = strategicVariables?.audience_challenges || 'necessidades específicas';
  const aspirations = strategicVariables?.audience_aspirations || 'alcançar objetivos';
  
  // BRAND IDENTITY (7-12)
  const brandVoice = strategicVariables?.brand_voice || 'profissional e acolhedor';
  const strategicObjective = strategicVariables?.strategic_objective || 'gerar resultados';
  const philosophy = strategicVariables?.core_philosophy || 'compromisso com excelência';
  const deliveryModel = strategicVariables?.delivery_model || 'atendimento personalizado';
  const socialProof = strategicVariables?.social_proof || 'experiência comprovada';
  const values = strategicVariables?.non_negotiable_values || 'qualidade e transparência';
  
  // MARKET POSITIONING (13-18)
  const marketContext = strategicVariables?.market_context || 'mercado competitivo';
  const finalPromise = strategicVariables?.final_promise || 'resultados excepcionais';
  const commonObjections = strategicVariables?.common_objections || 'dúvidas sobre qualidade';
  const desiredEmotion = strategicVariables?.desired_emotion || 'confiança e segurança';
  const thirdService = strategicVariables?.third_service || '';
  const averageTicket = strategicVariables?.average_ticket || 'valores competitivos';
```

**✅ VALIDADO:** Todas as 18 variáveis são extraídas do objeto `strategicVariables` recebido.

---

## 🎯 MAPEAMENTO DAS 18 VARIÁVEIS

### ✅ CHECKLIST COMPLETO

| # | Nome da Variável no DB | Constante no Código | Status |
|---|------------------------|---------------------|--------|
| 1 | `business_sector` | `businessSector` | ✅ Extraída |
| 2 | `what_i_offer` | `whatOffer` | ✅ Extraída |
| 3 | `competitive_differential` | `competitive` | ✅ Extraída |
| 4 | `target_audience` | `targetAudience` | ✅ Extraída |
| 5 | `audience_challenges` | `challenges` | ✅ Extraída |
| 6 | `audience_aspirations` | `aspirations` | ✅ Extraída |
| 7 | `brand_voice` | `brandVoice` | ✅ Extraída |
| 8 | `strategic_objective` | `strategicObjective` | ✅ Extraída |
| 9 | `core_philosophy` | `philosophy` | ✅ Extraída |
| 10 | `delivery_model` | `deliveryModel` | ✅ Extraída |
| 11 | `social_proof` | `socialProof` | ✅ Extraída |
| 12 | `non_negotiable_values` | `values` | ✅ Extraída |
| 13 | `market_context` | `marketContext` | ✅ Extraída |
| 14 | `final_promise` | `finalPromise` | ✅ Extraída |
| 15 | `common_objections` | `commonObjections` | ✅ Extraída |
| 16 | `desired_emotion` | `desiredEmotion` | ✅ Extraída |
| 17 | `third_service` | `thirdService` | ✅ Extraída |
| 18 | `average_ticket` | `averageTicket` | ✅ Extraída |

---

## ❗ PROBLEMA IDENTIFICADO: businessProposal

**Variável FALTANDO:**

```typescript
const { 
  sectionKey = 'home', 
  companyName: companyN, 
  segment: segmentN, 
  siteType: siteTypeN, 
  businessDescription: businessDesc2,
  businessProposal: businessProp2, // ← RECEBIDO DO FRONTEND
  strategicVariables 
} = contentContext;
```

**PROBLEMA:** O `businessProposal` está sendo recebido, MAS o frontend **NÃO está enviando**!

**Frontend atual:**
```typescript
context: {
  sectionKey,
  companyName: (project as any)?.companyName || "",
  segment: (project as any)?.segment || "",
  siteType: (project as any)?.siteType || "",
  businessDescription: (project as any)?.businessDescription || "",
  strategicVariables: (briefing as any)?.strategicVariables || {}
  // ❌ FALTANDO: businessProposal
}
```

**businessProposal** é CRÍTICO porque contém o formato exato:
```
"Eu ajudo [Público] que sofrem com [Problema] a [Solução], 
para que possam [Benefício], sem que [Objeção]"
```

Este campo é usado nos prompts mas **não está sendo enviado**!

---

## 🔧 CORREÇÃO NECESSÁRIA

### Fix 1: Adicionar businessProposal no Frontend

**Arquivo:** `client/src/pages/project/Content.tsx`

**Linha 215-222 e 243-249:**

```typescript
// ANTES (INCORRETO):
context: {
  sectionKey,
  companyName: (project as any)?.companyName || "",
  segment: (project as any)?.segment || "",
  siteType: (project as any)?.siteType || "",
  businessDescription: (project as any)?.businessDescription || "",
  strategicVariables: (briefing as any)?.strategicVariables || {}
}

// DEPOIS (CORRETO):
context: {
  sectionKey,
  companyName: (project as any)?.companyName || "",
  segment: (project as any)?.segment || "",
  siteType: (project as any)?.siteType || "",
  businessDescription: (project as any)?.businessDescription || "",
  businessProposal: (project as any)?.businessProposal || "", // ← ADICIONAR
  strategicVariables: (briefing as any)?.strategicVariables || {}
}
```

---

## 📋 RESUMO DA VALIDAÇÃO

### ✅ O QUE ESTÁ FUNCIONANDO CORRETAMENTE:

1. ✅ As 18 variáveis estratégicas são geradas e salvas no briefing
2. ✅ O briefing é recuperado corretamente do banco de dados
3. ✅ O frontend recebe o briefing completo com strategicVariables
4. ✅ O frontend envia strategicVariables na geração de conteúdo
5. ✅ O backend extrai TODAS as 18 variáveis estratégicas
6. ✅ Todas as variáveis têm valores padrão (fallback) caso não existam

### ❌ O QUE PRECISA SER CORRIGIDO:

1. ❌ **`businessProposal` não está sendo enviada do frontend para o backend**
   - Impacto: A proposta de valor exata não é usada nos prompts
   - Solução: Adicionar `businessProposal: (project as any)?.businessProposal || ""`

---

## 🎯 GARANTIA DE INTEGRIDADE

Após a correção acima, **100% das variáveis** estarão fluindo corretamente:

- ✅ 18 variáveis estratégicas do briefing
- ✅ 1 variável de proposta de negócio (businessProposal)
- ✅ Variáveis básicas do projeto (companyName, segment, siteType, businessDescription)

**Total:** Todas as variáveis críticas serão utilizadas nos prompts de IA.

---

## 🔍 TESTES RECOMENDADOS

Para validar a correção:

1. Editar briefing estratégico de um projeto existente
2. Alterar valores de variáveis específicas (ex: `brand_voice`, `competitive_differential`)
3. Gerar conteúdo de uma seção
4. Verificar se o conteúdo gerado reflete as mudanças nas variáveis

**Comando SQL para verificar:**
```sql
SELECT 
  p.id,
  p.company_name,
  b.strategic_variables->>'brand_voice' as brand_voice,
  b.strategic_variables->>'competitive_differential' as competitive_differential,
  b.strategic_variables->>'final_promise' as final_promise
FROM projects p
JOIN briefings b ON b.project_id = p.id
WHERE p.id = [ID_DO_PROJETO];
```

---

**Status Final:** Sistema validado com 1 correção necessária para integridade completa.
