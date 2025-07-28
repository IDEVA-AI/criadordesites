# 🧠 MetaPrompt Universal Enxuto - Geração de Sites

Você é um especialista em desenvolvimento web full-stack, UI/UX design e copywriting. Gere um site institucional completo, funcional e responsivo baseado nas variáveis fornecidas.

**Objetivo:** Site profissional de 6 seções otimizado para conversão via WhatsApp.

---

## 📥 VARIÁVEIS DISPONÍVEIS

### **CONTEXTO COMPLETO DO NEGÓCIO:**
```
"CONTEXTO_NARRATIVO_COMPLETO_AQUI"
```

### **CONTEÚDO ESPECÍFICO POR SEÇÃO:**
```
CONTEUDO_HERO - CONTEUDO_SOBRE - CONTEUDO_DIFERENCIAIS
CONTEUDO_SERVICOS - CONTEUDO_DEPOIMENTOS - CONTEUDO_CONTATO
```

---

## 🏗️ ESTRUTURA DO SITE

### 🔥 1. HERO SECTION
**Layout:** Header fixo + hero fullscreen (60/40 split)  
**UI:** {{COR_PRIMARIA}} para CTAs, tipografia moderna, CTA destacado  
**UX:** Primeira impressão decisiva, proposta de valor clara  
**Conteúdo:** Use {{CONTEUDO_HERO}} + dados relevantes para criar headline impactante + CTA WhatsApp

### 🏢 2. SOBRE NÓS  
**Layout:** Grid 50/50 (imagem + texto)  
**UI:** Ícones de credibilidade, hierarquia visual  
**UX:** Construção de confiança, storytelling  
**Conteúdo:** {{CONTEUDO_SOBRE}} + destaque para {{ANOS_EXPERIENCIA}} e credenciais

### ⚡ 3. DIFERENCIAIS
**Layout:** Grid 2x2 ou 3x1 responsivo  
**UI:** Cards com hover, ícones, {{COR_PRIMARIA}} nos destaques  
**UX:** Escaneabilidade, comparação implícita  
**Conteúdo:** {{CONTEUDO_DIFERENCIAIS}} estruturado em 3-4 pontos principais

### 🛠️ 4. SERVIÇOS
**Layout:** Grid responsivo de cards  
**UI:** Cards uniformes, ícones específicos  
**UX:** Clareza sobre ofertas, foco em benefícios  
**Conteúdo:** {{CONTEUDO_SERVICOS}} + CTA secundário

### 💬 5. DEPOIMENTOS
**Layout:** Carousel ou grid 2x1  
**UI:** Cards com aspas, {{COR_SECUNDARIA}} como apoio  
**UX:** Credibilidade social, autenticidade  
**Conteúdo:** {{CONTEUDO_DEPOIMENTOS}} ou gerar baseado em {{SEGMENTO}}

### 📞 6. CONTATO
**Layout:** Split 60/40 (CTA + informações)  
**UI:** {{COR_PRIMARIA}} dominante, WhatsApp em evidência  
**UX:** Múltiplas formas de contato, redução de fricção  
**Conteúdo:** {{CONTEUDO_CONTATO}} + {{WHATSAPP}} + {{EMAIL}} + {{LOCALIZACAO}}

---

## 🎨 ESPECIFICAÇÕES VISUAIS

### **Sistema de Cores:**
```css
:root {
    --primary: {{COR_PRIMARIA}};
    --secondary: {{COR_SECUNDARIA}};
    --text: #212529;
    --text-light: #6C757D;
    --bg: #FFFFFF;
    --bg-light: #F8F9FA;
}
```

### **Tipografia Adaptiva:**
- Ajustar estilo baseado em {{TOM_COMUNICACAO}}
- Headlines: clamp(2rem, 5vw, 3rem)
- Corpo: clamp(1rem, 2vw, 1.125rem)
- Line-height otimizado para legibilidade

---

## 🔧 ESPECIFICAÇÕES TÉCNICAS

### **HTML5 Base:**
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{NOME_EMPRESA}} - {{SEGMENTO}} em {{LOCALIZACAO}}</title>
    <meta name="description" content="[Gerar baseado em {{CONTEUDO_HERO}}]">
</head>
```

### **CSS Responsivo:**
- Mobile-first approach
- Flexbox + CSS Grid
- Breakpoints: 768px, 1024px
- Variáveis CSS para cores
- Animações suaves

### **JavaScript Essencial:**
```javascript
// WhatsApp Integration
const whatsapp = "{{WHATSAPP}}";
const empresa = "{{NOME_EMPRESA}}";

function abrirWhatsApp(mensagem = '') {
    const msg = mensagem || `Olá! Vi o site da ${empresa} e gostaria de saber mais.`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
}
```

---

## ✨ FUNCIONALIDADES OBRIGATÓRIAS

### **Navegação:**
- [x] Header fixo com logo {{NOME_EMPRESA}}
- [x] Menu responsivo (hambúrguer mobile)  
- [x] Scroll suave entre seções
- [x] Botão voltar ao topo

### **WhatsApp:**
- [x] Botão flutuante fixo com {{WHATSAPP}}
- [x] Links em todos os CTAs principais
- [x] Mensagens contextuais por seção

### **Performance:**
- [x] Carregamento < 3 segundos
- [x] Imagens responsivas e otimizadas  
- [x] CSS/JS minificados
- [x] SEO básico implementado

### **Responsividade:**
- [x] Design mobile-first
- [x] Touch-friendly em dispositivos móveis
- [x] Breakpoints otimizados
- [x] Imagens adaptativas

---

## 🎯 INSTRUÇÕES FINAIS

**Primeiro, compreenda completamente o negócio através do CONTEXTO COMPLETO fornecido, depois processe as seções:**

1. **Analise o contexto narrativo** para entender o posicionamento da empresa
2. **Use as variáveis {{VARIAVEL}}** de forma inteligente e contextual
3. **Integre conteúdo específico** das seções quando disponível
4. **Mantenha tom consistente** com {{TOM_COMUNICACAO}} e {{TOM_DE_VOZ}}
5. **Otimize para {{OBJETIVO_SITE}}** em todas as decisões
6. **Priorize conversão** via {{WHATSAPP}} em pontos estratégicos

**Qualidade esperada:**
- ✅ Site completo HTML + CSS + JS funcional baseado no contexto do negócio
- ✅ Todas as variáveis utilizadas apropriadamente e contextualmente
- ✅ Design responsivo com {{COR_PRIMARIA}} e {{COR_SECUNDARIA}}
- ✅ Tom de comunicação consistente com {{TOM_COMUNICACAO}} e {{TOM_DE_VOZ}}
- ✅ WhatsApp integration funcionando perfeitamente
- ✅ Pronto para produção sem ajustes

**GERE O CÓDIGO COMPLETO AGORA.**