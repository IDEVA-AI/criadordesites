# 📖 Dicionário de Variáveis - MetaPrompt Universal V3.0

## 🎯 VARIÁVEIS PRINCIPAIS DO SISTEMA

### **DADOS DA EMPRESA**
```yaml
{COMPANY_NAME}           # Nome da empresa/negócio
{BUSINESS_SECTOR}        # Setor/segmento de atuação  
{COMPANY_LOCATION}       # Localização/endereço completo
{WEBSITE_OBJETIVO}       # Objetivo principal do site
```

### **PÚBLICO-ALVO & MERCADO**
```yaml
{TARGET_AUDIENCE}        # Público-alvo específico
{AUDIENCE_CHALLENGES}    # Principais desafios do público
{AUDIENCE_ASPIRATIONS}   # Desejos e aspirações do público
{MARKET_CONTEXT}         # Contexto de urgência do mercado
```

### **PROPOSTA DE VALOR**
```yaml
{WHAT_I_OFFER}          # O que a empresa oferece
{COMPETITIVE_DIFFERENTIAL} # Principal diferencial competitivo
{DELIVERY_MODEL}        # Metodologia/modelo de entrega
{SOCIAL_PROOF}          # Prova social (anos, clientes, etc.)
{FINAL_PROMISE}         # Promessa/garantia final
```

### **COMUNICAÇÃO & MARCA**
```yaml
{BRAND_VOICE}           # Tom de voz da marca
{CENTRAL_PHILOSOPHY}    # Filosofia central da empresa
```

### **CONTATO & CONVERSÃO**
```yaml
{WHATSAPP_NUMBER}       # Número do WhatsApp
{COMPANY_EMAIL}         # Email da empresa
{ENDERECO_COMPLETO}     # Endereço completo
```

### **DESIGN & CORES (V3.0)**
```yaml
{PRIMARY_COLORS}        # Cor primária (identidade da marca)
{SECONDARY_COLORS}      # Cor secundária (complementar)
{ACCENT_COLOR}          # Cor de accent (CTAs, conversões) ⭐ NOVO V3.0
{VISUAL_STYLE}          # Estilo visual geral
```

---

## 📝 VARIÁVEIS DE CONTEÚDO

### **SEÇÕES DO SITE**
```yaml
{CONTENT_HOME}          # Conteúdo da seção Home/Hero
{CONTENT_SOBRE}         # Conteúdo da seção Sobre
{CONTENT_DIFERENCIAIS}  # Conteúdo dos Diferenciais
{CONTENT_SERVICOS}      # Conteúdo dos Serviços
{CONTENT_DEPOIMENTOS}   # Conteúdo dos Depoimentos
{CONTENT_CONTATO}       # Conteúdo da seção Contato
```

---

## 🔄 MAPEAMENTO V2.0 → V3.0

### **Variáveis Mantidas (Compatibilidade)**
```yaml
V2.0: {COMPANY_NAME}           → V3.0: {COMPANY_NAME}
V2.0: {BUSINESS_SECTOR}        → V3.0: {BUSINESS_SECTOR}
V2.0: {COMPANY_LOCATION}       → V3.0: {COMPANY_LOCATION}
V2.0: {TARGET_AUDIENCE}        → V3.0: {TARGET_AUDIENCE}
V2.0: {AUDIENCE_CHALLENGES}    → V3.0: {AUDIENCE_CHALLENGES}
V2.0: {WHAT_I_OFFER}          → V3.0: {WHAT_I_OFFER}
V2.0: {COMPETITIVE_DIFFERENTIAL} → V3.0: {COMPETITIVE_DIFFERENTIAL}
V2.0: {DELIVERY_MODEL}        → V3.0: {DELIVERY_MODEL}
V2.0: {SOCIAL_PROOF}          → V3.0: {SOCIAL_PROOF}
V2.0: {BRAND_VOICE}           → V3.0: {BRAND_VOICE}
V2.0: {FINAL_PROMISE}         → V3.0: {FINAL_PROMISE}
V2.0: {WHATSAPP_NUMBER}       → V3.0: {WHATSAPP_NUMBER}
V2.0: {COMPANY_EMAIL}         → V3.0: {COMPANY_EMAIL}
V2.0: {PRIMARY_COLORS}        → V3.0: {PRIMARY_COLORS}
V2.0: {SECONDARY_COLORS}      → V3.0: {SECONDARY_COLORS}
```

### **Novas Variáveis V3.0**
```yaml
{ACCENT_COLOR}          # ⭐ NOVA: Cor específica para CTAs e conversões
{ENDERECO_COMPLETO}     # ⭐ NOVA: Endereço mais detalhado
{PROBLEMA_CLIENTE}      # ⭐ NOVA: Alias para AUDIENCE_CHALLENGES
{SOLUCAO_OFERECIDA}     # ⭐ NOVA: Alias para WHAT_I_OFFER
{MENSAGEM_PRINCIPAL}    # ⭐ NOVA: Alias para FINAL_PROMISE
```

---

## 🎨 APLICAÇÃO DAS CORES NO V3.0

### **PRIMARY (Cor Primária)**
- Logo e identidade da marca
- Títulos principais
- Backgrounds de seções importantes
- Elementos de branding

### **SECONDARY (Cor Secundária)**
- Elementos complementares
- Seções alternadas
- Textos de apoio
- Cor complementar da marca

### **ACCENT (Cor de Ação)** ⭐ NOVO
- Botões de CTA (Call-to-Action)
- Bordas ativas
- Ícones de ação
- Links importantes
- Elementos de conversão

---

## 📊 VARIÁVEIS ESTRATÉGICAS (IA)

### **Geradas Automaticamente pelo Sistema**
```yaml
{TARGET_AUDIENCE}        # Análise de público-alvo
{AUDIENCE_CHALLENGES}    # Identificação de problemas
{AUDIENCE_ASPIRATIONS}   # Desejos do público
{COMPETITIVE_DIFFERENTIAL} # Análise de diferencial
{BRAND_VOICE}           # Tom de comunicação
{VISUAL_STYLE}          # Estilo visual recomendado
```

---

## 🔧 COMO USAR AS VARIÁVEIS

### **1. Substituição Automática**
O sistema substitui automaticamente todas as variáveis `{VARIAVEL}` pelos valores coletados no briefing.

### **2. Fallbacks Inteligentes**
```javascript
{COMPANY_NAME} || 'Empresa'
{WHATSAPP_NUMBER} || ''
{ACCENT_COLOR} || '#F59E0B'
```

### **3. Validação**
- Todas as variáveis são validadas antes da geração
- Campos obrigatórios geram avisos se estiverem vazios
- Cores são validadas em formato hexadecimal

---

## 📈 EXEMPLOS DE USO

### **No Template V3.0:**
```yaml
EMPRESA: "{COMPANY_NAME}"
COR_PRIMARIA: "{PRIMARY_COLORS}"
COR_ACCENT: "{ACCENT_COLOR}"
PUBLICO_ALVO: "{TARGET_AUDIENCE}"
```

### **Resultado Processado:**
```yaml
EMPRESA: "TechSolutions Ltda"
COR_PRIMARIA: "#3B82F6"
COR_ACCENT: "#F59E0B"
PUBLICO_ALVO: "Pequenas e médias empresas do setor tecnológico"
```

---

## 🆕 PRINCIPAIS DIFERENÇAS V3.0

1. **Nova Cor ACCENT**: Específica para conversões
2. **Mapeamento Completo**: Todas as variáveis do V2.0 funcionam
3. **Design System**: Definições mais claras de aplicação
4. **Especificações Técnicas**: Mais detalhadas e precisas
5. **Fallbacks Inteligentes**: Valores padrão mais robustos

---

*Este dicionário serve como referência completa para o sistema MetaPrompt Universal V3.0 - Sites de Alta Conversão.*