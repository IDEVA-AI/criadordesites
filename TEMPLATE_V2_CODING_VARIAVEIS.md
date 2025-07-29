# 🚀 MetaPrompt Universal V2.0 - Sites de Alta Conversão

Você é um especialista em desenvolvimento web e copywriting persuasivo. Gere um site institucional completo, responsivo e otimizado para conversão baseado nas variáveis fornecidas.

**Objetivo:** Site profissional de 6 seções com foco total em conversão via WhatsApp.

---

## 📋 BRIEFING ESTRATÉGICO PREENCHIDO

### **IDENTIDADE DA MARCA**
```yaml
EMPRESA: "{COMPANY_NAME}"
SETOR: "{BUSINESS_SECTOR}"
LOCALIZACAO: "{COMPANY_LOCATION}"
ANOS_EXPERIENCIA: "{SOCIAL_PROOF}"
WEBSITE_OBJETIVO: "{SITE_OBJECTIVES}"
```

### **PÚBLICO & MERCADO**
```yaml
PUBLICO_ALVO: "{TARGET_AUDIENCE}"
PROBLEMA_PRINCIPAL: "{AUDIENCE_CHALLENGES}"
DESEJO_PRINCIPAL: "{AUDIENCE_ASPIRATIONS}"
OBJECOES_COMUNS: "{AUDIENCE_CHALLENGES}"
URGENCIA: "{MARKET_CONTEXT}"
```

### **PROPOSTA DE VALOR**
```yaml
DIFERENCIAL_UNICO: "{COMPETITIVE_DIFFERENTIAL}"
SERVICOS_OFERECIDOS: "{WHAT_I_OFFER}"
TRANSFORMACAO_PROMETIDA: "{FINAL_PROMISE}"
VALORES_INEGOCIAVEIS: "{NON_NEGOTIABLE_VALUES}"
FILOSOFIA_CENTRAL: "{CENTRAL_PHILOSOPHY}"
```

### **COMUNICAÇÃO & CONVERSÃO**
```yaml
TOM_DE_VOZ: "{BRAND_VOICE}"
WHATSAPP: "{WHATSAPP_NUMBER}"
CORES_PRIMARIAS: "{PRIMARY_COLORS}"
CORES_SECUNDARIAS: "{SECONDARY_COLORS}"
MODELO_ENTREGA: "{DELIVERY_MODEL}"
ESTRATEGIA_OBJETIVO: "{STRATEGIC_OBJECTIVE}"
```

---

## 🎯 SEÇÕES DO SITE

### **1. HOME (Hero Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="home" class="hero-section">
  <div class="hero-container">
    <div class="hero-content">
      <h1 class="hero-title">[TÍTULO PRINCIPAL]</h1>
      <p class="hero-subtitle">[SUBTÍTULO PERSUASIVO]</p>
      <div class="hero-cta">
        <a href="https://wa.me/{WHATSAPP_NUMBER}" class="cta-button">
          [TEXTO CTA PRINCIPAL]
        </a>
      </div>
    </div>
    <div class="hero-visual">
      [ELEMENTO VISUAL/IMAGEM]
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Background**: Gradiente harmonioso com cores da marca
- **Tipografia**: Título em fonte bold 3.5rem, subtítulo 1.25rem
- **CTA**: Botão WhatsApp verde (#25D366) com efeito hover
- **Layout**: Grid 60/40 desktop, stack mobile
- **Altura**: 100vh com centralização vertical

#### 👤 UX DESIGN
- **Hierarquia Visual**: Título → Subtítulo → CTA em ordem Z
- **Tempo de Atenção**: Captura interesse em 3 segundos
- **Call-to-Action**: Único, destacado, acima da dobra
- **Responsividade**: Mobile-first com breakpoints definidos

#### ✍️ COPY & CONTEÚDO
**Título Principal**: "{FINAL_PROMISE}" com urgência
**Subtítulo**: Problema + Solução + Diferencial único
**CTA**: "Fale Conosco no WhatsApp - Atendimento em {COMPANY_LOCATION}"

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_HOME}
```

---

### **2. SOBRE (About Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="sobre" class="about-section">
  <div class="about-container">
    <div class="about-text">
      <h2 class="section-title">Sobre a {COMPANY_NAME}</h2>
      <div class="about-content">
        [STORYTELLING EMPRESARIAL]
      </div>
    </div>
    <div class="about-visual">
      [IMAGEM/ELEMENTO VISUAL]
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Layout**: Grid 50/50 com alternância de lados
- **Tipografia**: H2 2.5rem, parágrafos 1.1rem com line-height 1.6
- **Cores**: Texto principal + cor de destaque para elementos-chave
- **Espaçamento**: Padding generoso, margin consistente

#### 👤 UX DESIGN
- **Storytelling**: Jornada da empresa, valores, missão
- **Prova Social**: Números, anos de experiência, conquistas
- **Conexão Emocional**: Tom humano, próximo, confiável
- **Escaneabilidade**: Parágrafos curtos, bullet points

#### ✍️ COPY & CONTEÚDO
**Foco**: História + Credibilidade + Valores
**Tom**: "{BRAND_VOICE}" com autenticidade
**Elementos**: Anos de experiência, casos de sucesso, diferencial

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_SOBRE}
```

---

### **3. DIFERENCIAIS (Differentials Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="diferenciais" class="differentials-section">
  <div class="differentials-container">
    <h2 class="section-title">Nossos Diferenciais</h2>
    <div class="differentials-grid">
      <div class="differential-card">
        <div class="differential-icon">[ÍCONE]</div>
        <h3 class="differential-title">[TÍTULO]</h3>
        <p class="differential-description">[DESCRIÇÃO]</p>
      </div>
      <!-- Repetir para 3-4 diferenciais -->
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Grid**: 3 colunas desktop, 1 coluna mobile
- **Cards**: Background branco, sombra sutil, border-radius
- **Ícones**: Tamanho 3rem, cor primária da marca
- **Hover**: Elevação do card, transição suave

#### 👤 UX DESIGN
- **Hierarquia**: Ícone → Título → Descrição
- **Escaneabilidade**: Cards visuais, fácil digestão
- **Credibilidade**: Diferenciais únicos, não genéricos
- **Ação**: Preparação para conversão nas próximas seções

#### ✍️ COPY & CONTEÚDO
**Foco**: "{COMPETITIVE_DIFFERENTIAL}" desdobrado
**Estrutura**: Benefício + Como fazemos + Resultado
**Tom**: Confiança, expertise, exclusividade

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_DIFERENCIAIS}
```

---

### **4. SERVIÇOS (Services Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="servicos" class="services-section">
  <div class="services-container">
    <h2 class="section-title">Nossos Serviços</h2>
    <div class="services-grid">
      <div class="service-item">
        <h3 class="service-title">[SERVIÇO]</h3>
        <p class="service-description">[DESCRIÇÃO]</p>
        <ul class="service-features">
          <li>[CARACTERÍSTICA 1]</li>
          <li>[CARACTERÍSTICA 2]</li>
          <li>[CARACTERÍSTICA 3]</li>
        </ul>
      </div>
      <!-- Repetir para cada serviço -->
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Layout**: Grid responsivo 2 colunas desktop
- **Cards**: Estrutura limpa, hierarquia visual clara
- **Lists**: Bullets customizados, cor da marca
- **Espaçamento**: Respiração entre elementos

#### 👤 UX DESIGN
- **Organização**: Serviços do mais procurado ao complementar
- **Clareza**: Descrições objetivas, sem jargões
- **Ação**: Preparação para próximo passo (contato)
- **Valor**: Benefícios tangíveis para cada serviço

#### ✍️ COPY & CONTEÚDO
**Estrutura**: "{WHAT_I_OFFER}" detalhado
**Modelo**: "{DELIVERY_MODEL}" aplicado
**Benefícios**: Resultado que o cliente terá

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_SERVICOS}
```

---

### **5. DEPOIMENTOS (Testimonials Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="depoimentos" class="testimonials-section">
  <div class="testimonials-container">
    <h2 class="section-title">O Que Dizem Nossos Clientes</h2>
    <div class="testimonials-carousel">
      <div class="testimonial-card">
        <div class="testimonial-content">
          <p class="testimonial-text">"[DEPOIMENTO]"</p>
          <div class="testimonial-author">
            <div class="author-info">
              <h4 class="author-name">[NOME]</h4>
              <p class="author-role">[CARGO/EMPRESA]</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Carousel**: Navegação suave, autoplay opcional
- **Cards**: Background destacado, aspas visuais
- **Fotos**: Circulares, 60px, placeholder se necessário
- **Rating**: Estrelas douradas se relevante

#### 👤 UX DESIGN
- **Credibilidade**: Depoimentos específicos, resultados tangíveis
- **Variedade**: Diferentes perfis de clientes
- **Autenticidade**: Nomes reais, detalhes específicos
- **Social Proof**: Validação para decisão de compra

#### ✍️ COPY & CONTEÚDO
**Foco**: "{SOCIAL_PROOF}" com cases reais
**Estrutura**: Problema → Solução → Resultado
**Detalhes**: Números, resultados, transformações

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_DEPOIMENTOS}
```

---

### **6. CONTATO (Contact Section)**

#### 📐 LAYOUT & ESTRUTURA
```html
<section id="contato" class="contact-section">
  <div class="contact-container">
    <div class="contact-info">
      <h2 class="section-title">Entre em Contato</h2>
      <div class="contact-details">
        <div class="contact-item">
          <span class="contact-label">WhatsApp:</span>
          <a href="https://wa.me/{WHATSAPP_NUMBER}" class="contact-value">
            {WHATSAPP_NUMBER}
          </a>
        </div>
        <div class="contact-item">
          <span class="contact-label">Localização:</span>
          <span class="contact-value">{COMPANY_LOCATION}</span>
        </div>
      </div>
    </div>
    <div class="contact-cta">
      <a href="https://wa.me/{WHATSAPP_NUMBER}" class="final-cta-button">
        Falar no WhatsApp Agora
      </a>
    </div>
  </div>
</section>
```

#### 🎨 UI DESIGN
- **Background**: Cor de destaque ou gradiente
- **CTA Final**: Maior que outros, cor contrastante
- **Ícones**: WhatsApp, localização, bem visíveis
- **Layout**: Centralizado, foco no WhatsApp

#### 👤 UX DESIGN
- **Fricção Mínima**: WhatsApp como contato principal
- **Urgência**: Texto de ação imediata
- **Confiança**: Informações claras de localização
- **Conversão**: Último momento para ação

#### ✍️ COPY & CONTEÚDO
**CTA Principal**: Urgência + Benefício + Ação
**Informações**: Essenciais, fáceis de encontrar
**Tom**: Convite acolhedor, próximo

#### 📝 CONTEÚDO ESPECÍFICO
```markdown
{CONTENT_CONTATO}
```

---

## 🎨 ESPECIFICAÇÕES TÉCNICAS

### **CSS Framework & Responsividade**
```css
/* Cores da Marca */
:root {
  --primary-color: {PRIMARY_COLORS};
  --secondary-color: {SECONDARY_COLORS};
  --whatsapp-green: #25D366;
  --text-primary: #333333;
  --text-secondary: #666666;
  --background-light: #FAFAFA;
}

/* Breakpoints */
@media (max-width: 768px) { /* Mobile */ }
@media (min-width: 769px) and (max-width: 1024px) { /* Tablet */ }
@media (min-width: 1025px) { /* Desktop */ }

/* Grid System */
.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }

/* Typography */
h1 { font-size: 3.5rem; font-weight: 700; line-height: 1.2; }
h2 { font-size: 2.5rem; font-weight: 600; line-height: 1.3; }
h3 { font-size: 1.75rem; font-weight: 600; line-height: 1.4; }
p { font-size: 1.1rem; line-height: 1.6; }

/* CTA Buttons */
.cta-button {
  background: var(--whatsapp-green);
  color: white;
  padding: 15px 30px;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s ease;
}

.cta-button:hover {
  background: #20b558;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(37, 211, 102, 0.3);
}
```

### **JavaScript Funcionalidades**
```javascript
// Smooth Scroll para navegação
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// WhatsApp Integration
function openWhatsApp(message = '') {
  const number = '{WHATSAPP_NUMBER}';
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

// Intersection Observer para animações
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
  observer.observe(el);
});
```

### **HTML5 Semantic Structure**
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{COMPANY_NAME} - {BUSINESS_SECTOR} em {COMPANY_LOCATION}</title>
  <meta name="description" content="{FINAL_PROMISE} - {COMPETITIVE_DIFFERENTIAL}">
  
  <!-- Open Graph -->
  <meta property="og:title" content="{COMPANY_NAME} - {BUSINESS_SECTOR}">
  <meta property="og:description" content="{FINAL_PROMISE}">
  <meta property="og:type" content="website">
  
  <!-- Schema.org -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "{COMPANY_NAME}",
    "description": "{FINAL_PROMISE}",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "{COMPANY_LOCATION}"
    },
    "telephone": "{WHATSAPP_NUMBER}"
  }
  </script>
</head>
<body>
  <header class="header">
    <nav class="navbar">
      <div class="nav-brand">{COMPANY_NAME}</div>
      <ul class="nav-menu">
        <li><a href="#home">Início</a></li>
        <li><a href="#sobre">Sobre</a></li>
        <li><a href="#diferenciais">Diferenciais</a></li>
        <li><a href="#servicos">Serviços</a></li>
        <li><a href="#depoimentos">Depoimentos</a></li>
        <li><a href="#contato">Contato</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <!-- Seções conforme especificado acima -->
  </main>

  <footer class="footer">
    <div class="footer-content">
      <p>&copy; 2024 {COMPANY_NAME}. Todos os direitos reservados.</p>
      <div class="footer-contact">
        <a href="https://wa.me/{WHATSAPP_NUMBER}">WhatsApp: {WHATSAPP_NUMBER}</a>
      </div>
    </div>
  </footer>
</body>
</html>
```

---

## 🚀 INSTRUÇÕES DE EXECUÇÃO

### **1. Análise do Briefing**
- Substitua todas as variáveis {VARIAVEL} pelos dados reais fornecidos
- Adapte o tom de voz conforme {BRAND_VOICE} especificado
- Ajuste cores conforme {PRIMARY_COLORS} e {SECONDARY_COLORS}

### **2. Desenvolvimento das Seções**
- Implemente cada seção seguindo exatamente a estrutura fornecida
- Use o conteúdo específico de {CONTENT_SECTION} para cada seção
- Mantenha foco total na conversão via WhatsApp

### **3. Otimizações Técnicas**
- Implemente responsividade mobile-first
- Otimize carregamento (lazy loading para imagens)
- Configure analytics e tracking de conversões
- Teste performance e acessibilidade

### **4. Testes de Conversão**
- Verifique funcionamento de todos os links do WhatsApp
- Teste formulários e interações
- Valide em diferentes dispositivos e navegadores
- Analise tempo de carregamento

---

## ✅ CHECKLIST FINAL

### **Técnico**
- [ ] HTML5 semântico implementado
- [ ] CSS responsivo funcionando
- [ ] JavaScript sem erros
- [ ] WhatsApp links configurados
- [ ] Performance otimizada (< 3s carregamento)
- [ ] SEO básico implementado

### **Conteúdo**
- [ ] Todas as variáveis substituídas
- [ ] Tom de voz consistente ({BRAND_VOICE})
- [ ] Conteúdo específico integrado
- [ ] CTAs claros e funcionais
- [ ] Informações de contato corretas

### **Conversão**
- [ ] Hero section impactante
- [ ] Jornada do usuário clara
- [ ] Prova social presente
- [ ] Redução de fricção no contato
- [ ] Foco no WhatsApp como conversão principal

### **Design**
- [ ] Cores da marca aplicadas
- [ ] Hierarquia visual clara
- [ ] Elementos bem contrastados
- [ ] Espaçamentos consistentes
- [ ] Micro-interações funcionando

---

**Resultado Esperado**: Site profissional, responsivo e otimizado para conversão, com foco total em gerar leads qualificados via WhatsApp, seguindo exatamente as especificações do briefing estratégico fornecido.