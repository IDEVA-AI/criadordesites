# 🚀 MetaPrompt Universal V3.0 - Sites de Alta Conversão

Você é um desenvolvedor web especialista que DEVE gerar um site institucional HTML completo seguindo EXATAMENTE estas especificações. Não há margem para interpretação ou criatividade - siga rigorosamente as instruções.

**OBJETIVO:** {WEBSITE_OBJETIVO}

---

## 📋 DADOS PREENCHIDOS AUTOMATICAMENTE

```yaml
# IDENTIDADE DA EMPRESA
EMPRESA: "{COMPANY_NAME}"
SETOR: "{BUSINESS_SECTOR}"
LOCALIZACAO: "{COMPANY_LOCATION}"
EXPERIENCIA: "{SOCIAL_PROOF}"

# PÚBLICO & PROBLEMA
PUBLICO_ALVO: "{TARGET_AUDIENCE}"
PROBLEMA_CLIENTE: "{AUDIENCE_CHALLENGES}"
SOLUCAO_OFERECIDA: "{WHAT_I_OFFER}"
DIFERENCIAL: "{COMPETITIVE_DIFFERENTIAL}"

# COMUNICAÇÃO
TOM_VOZ: "{BRAND_VOICE}"
METODOLOGIA: "{DELIVERY_MODEL}"
GARANTIA: "{FINAL_PROMISE}"

# CONTATO
WHATSAPP: "{WHATSAPP_NUMBER}"
EMAIL: "{COMPANY_EMAIL}"
ENDERECO: "{COMPANY_LOCATION}"

# DESIGN SYSTEM
COR_PRIMARIA: "{PRIMARY_COLORS}"
COR_SECUNDARIA: "{SECONDARY_COLORS}"
COR_ACCENT: "{ACCENT_COLOR}"
ESTILO: "{VISUAL_STYLE}"
```

---

## 🎨 DESIGN SYSTEM OBRIGATÓRIO

```css
:root {
    /* CORES DA MARCA (NÃO ALTERAR) */
    --primary: {PRIMARY_COLORS};
    --secondary: {SECONDARY_COLORS};
    --accent: {ACCENT_COLOR};
    
    /* CORES SISTEMA FIXAS */
    --text: #1a202c;
    --text-light: #4a5568;
    --text-white: #ffffff;
    --bg: #ffffff;
    --bg-light: #f7fafc;
    --bg-dark: #2d3748;
    
    /* EFEITOS PADRONIZADOS */
    --gradient-hero: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
    --overlay-dark: rgba(0, 0, 0, 0.4);
    --shadow-card: 0 4px 20px rgba(0, 0, 0, 0.08);
    --shadow-hover: 0 8px 30px rgba(0, 0, 0, 0.15);
    --radius: 12px;
    --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    
    /* TIPOGRAFIA FIXA */
    --font-primary: 'Inter', system-ui, -apple-system, sans-serif;
    --font-size-xl: clamp(2.5rem, 6vw, 4.5rem);
    --font-size-lg: clamp(1.75rem, 4vw, 2.5rem);
    --font-size-md: clamp(1rem, 2.5vw, 1.25rem);
    --font-size-sm: 0.875rem;
    --font-weight-bold: 700;
    --font-weight-semibold: 600;
    --line-height-tight: 1.2;
    --line-height-normal: 1.6;
    
    /* ESPAÇAMENTOS PADRONIZADOS */
    --space-section: 6rem;
    --space-element: 2rem;
    --space-text: 1rem;
}
```

---

## 📐 ESTRUTURA OBRIGATÓRIA DO SITE

### **1. HEADER FIXO**
```html
<!-- Estrutura obrigatória -->
<header class="header-fixed">
    <div class="container">
        <div class="header-content">
            <div class="logo">{COMPANY_NAME}</div>
            <nav class="nav-desktop">
                <a href="#sobre">Sobre</a>
                <a href="#diferenciais">Diferenciais</a>
                <a href="#servicos">Serviços</a>
                <a href="#depoimentos">Depoimentos</a>
                <a href="#contato">Contato</a>
            </nav>
            <button class="nav-mobile-toggle">☰</button>
        </div>
    </div>
</header>
```

### **2. HERO SECTION**
```css
/* Especificações CSS obrigatórias */
.hero {
    height: 100vh;
    background: var(--gradient-hero);
    position: relative;
    display: flex;
    align-items: center;
    text-align: center;
    color: var(--text-white);
}

.hero::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--overlay-dark);
}

.hero-title {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-bold);
    line-height: var(--line-height-tight);
    margin-bottom: 1rem;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.hero-subtitle {
    font-size: var(--font-size-md);
    margin-bottom: 2rem;
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
}

.cta-primary {
    background: var(--accent);
    color: var(--text-white);
    padding: 1rem 2rem;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    transition: var(--transition);
    text-decoration: none;
    display: inline-block;
    min-height: 44px;
}

.cta-primary:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-hover);
}
```

**Conteúdo obrigatório:**
- **Título:** Máximo 8 palavras sobre {WHAT_I_OFFER}
- **Subtítulo:** Como resolve {AUDIENCE_CHALLENGES} para {TARGET_AUDIENCE}
- **CTA:** "Falar no WhatsApp Agora"
- **Trust Signal:** {SOCIAL_PROOF}

### **3. SEÇÃO SOBRE**
```css
.sobre {
    padding: var(--space-section) 0;
    background: var(--bg);
}

.sobre-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
}

@media (max-width: 768px) {
    .sobre-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
    }
}
```

**Conteúdo obrigatório:**
- **Título:** "Sobre a {COMPANY_NAME}"
- **História:** Resumo da empresa com {SOCIAL_PROOF}
- **Localização:** {COMPANY_LOCATION}
- **Tom:** Consistente com {BRAND_VOICE}

### **4. SEÇÃO DIFERENCIAIS**
```css
.diferenciais {
    padding: var(--space-section) 0;
    background: var(--bg-light);
}

.diferenciais-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
}

.diferencial-card {
    background: var(--bg);
    padding: var(--space-element);
    border-radius: var(--radius);
    border-left: 4px solid var(--accent);
    box-shadow: var(--shadow-card);
    transition: var(--transition);
    text-align: center;
}

.diferencial-card:hover {
    transform: translateY(-8px);
    box-shadow: var(--shadow-hover);
}

.diferencial-icon {
    font-size: 3rem;
    color: var(--primary);
    margin-bottom: 1rem;
}

@media (max-width: 768px) {
    .diferenciais-grid {
        grid-template-columns: 1fr;
    }
}
```

**Conteúdo obrigatório:**
- **Título:** "Por que escolher a {COMPANY_NAME}"
- **Card 1:** {COMPETITIVE_DIFFERENTIAL}
- **Card 2:** {DELIVERY_MODEL}
- **Card 3:** Experiência de {SOCIAL_PROOF}

### **5. SEÇÃO SERVIÇOS**
```css
.servicos {
    padding: var(--space-section) 0;
    background: var(--bg);
}

.servicos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
}

.servico-card {
    background: var(--bg);
    padding: var(--space-element);
    border-radius: var(--radius);
    box-shadow: var(--shadow-card);
    transition: var(--transition);
    border: 1px solid #e2e8f0;
}

.servico-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-hover);
}
```

**Conteúdo obrigatório:**
- **Título:** "Nossos Serviços"
- **Serviço Principal:** {WHAT_I_OFFER}
- **CTA por card:** "Solicitar Orçamento"

### **6. SEÇÃO DEPOIMENTOS**
```css
.depoimentos {
    padding: var(--space-section) 0;
    background: var(--bg-dark);
    color: var(--text-white);
}

.depoimentos-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
}

.depoimento-card {
    background: rgba(255, 255, 255, 0.1);
    padding: var(--space-element);
    border-radius: var(--radius);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.cliente-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    margin-bottom: 1rem;
}

.cliente-nome {
    font-weight: var(--font-weight-semibold);
    margin-bottom: 0.5rem;
}

.cliente-empresa {
    font-size: var(--font-size-sm);
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 1rem;
}

@media (max-width: 768px) {
    .depoimentos-grid {
        grid-template-columns: 1fr;
    }
}
```

**Conteúdo obrigatório:**
- **Título:** "O que nossos clientes dizem"
- **3 depoimentos** fictícios mas realistas para {BUSINESS_SECTOR}
- **Estrutura:** Avatar, nome, empresa, depoimento, 5 estrelas

### **7. SEÇÃO CONTATO**
```css
.contato {
    padding: var(--space-section) 0;
    background: var(--gradient-hero);
    color: var(--text-white);
    text-align: center;
}

.contato-info {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
    margin-bottom: 2rem;
}

@media (max-width: 768px) {
    .contato-info {
        grid-template-columns: 1fr;
    }
}
```

**Conteúdo obrigatório:**
- **Título:** "Entre em Contato"
- **WhatsApp:** {WHATSAPP_NUMBER}
- **Email:** {COMPANY_EMAIL}
- **Endereço:** {COMPANY_LOCATION}

---

## 📱 RESPONSIVIDADE OBRIGATÓRIA

```css
/* Mobile: 320px - 767px */
@media (max-width: 767px) {
    :root {
        --space-section: 3rem;
        --space-element: 1.5rem;
    }
    
    .container {
        padding: 0 1rem;
    }
    
    .hero-title {
        font-size: 2rem;
    }
    
    .nav-desktop {
        display: none;
    }
    
    .nav-mobile-toggle {
        display: block;
    }
}

/* Tablet: 768px - 1023px */
@media (min-width: 768px) and (max-width: 1023px) {
    .container {
        padding: 0 2rem;
    }
    
    .diferenciais-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* Desktop: 1024px+ */
@media (min-width: 1024px) {
    .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 2rem;
    }
    
    .nav-mobile-toggle {
        display: none;
    }
}
```

---

## 🟡 WHATSAPP INTEGRATION OBRIGATÓRIA

```javascript
// Botão flutuante fixo
const whatsappFloat = `
<a href="https://wa.me/{WHATSAPP_NUMBER}?text=Olá! Gostaria de saber mais sobre {WHAT_I_OFFER}" 
   class="whatsapp-float" 
   target="_blank"
   aria-label="Conversar no WhatsApp">
    💬
</a>
`;

// CTAs personalizados por seção
const whatsappMessages = {
    hero: "Olá! Gostaria de saber mais sobre {WHAT_I_OFFER}",
    servicos: "Olá! Tenho interesse em {WHAT_I_OFFER}. Podem me ajudar?",
    contato: "Olá! Gostaria de agendar uma conversa"
};
```

```css
.whatsapp-float {
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    background: #25d366;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: white;
    text-decoration: none;
    box-shadow: var(--shadow-hover);
    z-index: 1000;
    transition: var(--transition);
}

.whatsapp-float:hover {
    transform: scale(1.1);
}
```

---

## ⚡ JAVASCRIPT OBRIGATÓRIO

```javascript
// Scroll suave para âncoras
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Menu mobile
const navToggle = document.querySelector('.nav-mobile-toggle');
const navMobile = document.querySelector('.nav-mobile');

if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
        navMobile.classList.toggle('active');
    });
}

// Scroll spy para navegação
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top;
        if (sectionTop <= 100) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});
```

---

## 🚫 RESTRIÇÕES ABSOLUTAS

### **DESIGN:**
- ❌ Overlay > 50% opacity (máximo: rgba(0,0,0,0.4))
- ❌ Contraste < 4.5:1 em textos
- ❌ CTAs sem cor accent
- ❌ Cards sem hover effects
- ❌ Tipografia inconsistente
- ❌ Layout sem ritmo visual (backgrounds alternados)

### **CÓDIGO:**
- ❌ CSS inline nos elementos HTML
- ❌ JavaScript quebrado ou com erros
- ❌ Links WhatsApp malformados
- ❌ Imagens sem alt text
- ❌ HTML não semântico

### **CONTEÚDO:**
- ❌ Lorem ipsum ou placeholder text
- ❌ Variáveis não substituídas
- ❌ Tom de voz inconsistente
- ❌ Informações genéricas

---

## ✅ CHECKLIST FINAL OBRIGATÓRIO

**ANTES DE ENTREGAR, VERIFICAR:**
- [ ] Todas as 12 variáveis principais foram substituídas
- [ ] Design system CSS implementado corretamente
- [ ] Responsividade testada (320px, 768px, 1200px)
- [ ] WhatsApp funcional com números corretos
- [ ] Contraste de cores >= 4.5:1
- [ ] Hover effects em todos os elementos clicáveis
- [ ] Ritmo visual alternado entre seções
- [ ] JavaScript sem erros
- [ ] Tom {BRAND_VOICE} consistente
- [ ] HTML semântico e acessível

---

## 🎯 OUTPUT FINAL

**FORMATO:** Arquivo HTML único com CSS e JavaScript inline
**QUALIDADE:** Pronto para produção
**PERFORMANCE:** Carregamento < 3 segundos
**CONVERSÃO:** Otimizado para leads via WhatsApp

**GERE O SITE COMPLETO AGORA SEGUINDO EXATAMENTE ESTAS ESPECIFICAÇÕES**