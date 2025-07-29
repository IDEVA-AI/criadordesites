# replit.md

## Overview

This is a SaaS web application called "Criador de Sites IA" (AI Website Creator) that collects company data and generates perfect prompts for creating professional websites using AI tools like Replit, Cursor, and Lovable. The application follows a 4-step wizard approach: Strategic Briefing, Content Sections, Visual Template, and Final Prompt generation.

**System Map**: Complete architectural documentation available in `MAPA_SISTEMA.md` including visual diagrams, data flow, and component interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application uses a modern full-stack architecture with the following components:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Routing**: Wouter for client-side routing
- **State Management**: React Query (@tanstack/react-query) for server state
- **Form Management**: React Hook Form with Zod validation
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon (serverless PostgreSQL)
- **Authentication**: Replit OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL store

## Key Components

### Authentication System  
- Uses database-based email/password authentication with "alunos" table
- JWT token-based authentication with HTTP-only cookies
- BCrypt password hashing for security
- User registration and login forms with validation
- Session management with 7-day token expiration
- Protected routes requiring authentication

### Database Schema
- **Alunos**: User authentication table with email, password, and name
- **Projects**: Main project entities with metadata and status tracking (references alunos.id)
- **Briefings**: Strategic planning data for each project
- **Content Sections**: Generated content for different website sections
- **Templates**: Visual design and layout configurations
- **Prompts**: Final generated prompts for AI tools
- **Sessions**: Session storage for cookie-based sessions
- **Users**: Legacy table kept for compatibility

### Recent Changes (July 29, 2025)
- **CRITICAL BUG FIXED: BUSINESS PROPOSAL GENERATION**: Corrigido erro onde geração de proposta do negócio ignorava segmento selecionado (ex: automotivo gerava texto de tecnologia) - adicionada priorização por segmento selecionado
- **CRITICAL BUG FIXED: STRATEGIC VARIABLES GENERATION**: Corrigido erro onde variáveis estratégicas do briefing não correspondiam aos dados anteriores - adicionados mapeamentos completos para todos os segmentos
- **CRITICAL BUG FIXED: V2.0 CODING TEMPLATE VARIABLES**: Corrigido mapeamento completo de variáveis no template V2.0 Coding - todas as 50+ variáveis agora são preenchidas corretamente (EMPRESA, SETOR, PUBLICO_ALVO, DIFERENCIAL_UNICO, WHATSAPP, cores, etc.)
- **COMPLETE SEGMENTS MAPPING ADDED**: Adicionados mapeamentos específicos para todos os 13 segmentos em AMBOS os endpoints (proposta + variáveis estratégicas): Marketing Digital, Medicina e Saúde, Nutrição, Personal Trainer, Psicologia, Restaurante, Serviços Automotivos, Turismo, Veterinária e Pet Shop, Consultoria, Educação, Tecnologia, Arquitetura e Design
- **ENHANCED BUSINESS SUMMARY ANALYSIS**: Implementada análise inteligente do resumo do negócio com detecção de palavras-chave específicas para cada segmento
- **PROGRESS BAR COMPLETION**: Após salvar prompt, projeto é marcado como currentStep=4 para barra de progresso 100%
- **AUTO REDIRECT AFTER SAVE**: Usuário é redirecionado automaticamente para dashboard após salvar prompt (1.5s delay)
- **BRIEFING UX IMPROVEMENTS**: Removida caixa de análise estratégica IA (executa automaticamente), melhorado seletor de cores com contraste inteligente
- **TOAST NOTIFICATIONS FIXED**: Duração ajustada para 5s e posicionamento superior direito
- **TEMPLATE SYSTEM CLEANUP**: Removido template Ultra-Enxuto conforme solicitação do usuário
- **SYSTEM SIMPLIFICATION**: Sistema mantém três templates principais (Completo, Enxuto, V2.0)
- **DETAILED DESIGN INSTRUCTIONS IMPLEMENTED**: Implementadas instruções detalhadas de design nos prompts finais:
  - 📐 LAYOUT & ESTRUTURA: Especificações de layout para cada seção
  - 🎨 UI DESIGN: Instruções visuais detalhadas (cores, tipografia, componentes)
  - 👤 UX DESIGN: Diretrizes de experiência do usuário e interação
  - ✍️ COPY & CONTEÚDO: Orientações para títulos, textos e CTAs
  - 📝 CONTEÚDO ESPECÍFICO: Conteúdo real gerado pelo sistema integrado
- **ENHANCED SECTION DESIGN INSTRUCTIONS**: Todos os templates agora incluem instruções específicas para:
  - HOME: Hero section com header fixo, banner fullscreen, CTA destacado
  - SOBRE: Grid 50/50, storytelling visual, elementos de prova social  
  - DIFERENCIAIS: Grid de cards com ícones, hierarquia visual clara
  - SERVIÇOS: Grid responsivo, organização clara, CTAs secundários
  - DEPOIMENTOS: Carousel/grid de testimonials com credibilidade social
  - CONTATO: Formulário + informações, WhatsApp destacado, redução de fricção
- **COMPREHENSIVE DESIGN INTEGRATION**: Função generateSectionDesignInstructions aplicada em todos os três templates
- **V2.0 CODING TEMPLATE IMPLEMENTED**: Criado novo template V2.0 Coding seguindo estrutura exata fornecida pelo usuário:
  - Briefing estratégico preenchido automaticamente com variáveis do sistema
  - Seções com instruções detalhadas de Layout, UI Design, UX Design e Copy & Conteúdo  
  - Especificações técnicas completas (CSS, responsividade, funcionalidades)
  - Instruções de execução e checklist final
  - Integração total com dados reais do projeto (cores, WhatsApp, conteúdo gerado)
  - Botão 💻 V2.0 Coding adicionado na interface com estilo roxo

### Previous Changes (July 28, 2025)
- **TRIPLE TEMPLATE SYSTEM IMPLEMENTED**: Sistema oferece três opções de templates:
  - Template Completo: Versão detalhada com especificações técnicas completas
  - Template Enxuto: Versão otimizada e concisa (60% mais compacto)
  - Template V2.0: Versão focada em conversão com briefing estratégico estruturado
- **NEW V2.0 CONVERSION-FOCUSED TEMPLATE**: Template V2.0 implementado com foco total em conversão via WhatsApp
- **ENHANCED STRATEGIC BRIEFING**: Template V2.0 inclui briefing estruturado em YAML com todas as variáveis organizadas
- **PREMIUM HERO SECTION DESIGN**: Hero section do V2.0 com design de máxima excelência:
  - Background com imagem + overlay de cor harmonizado
  - Estrutura HTML completa com classes específicas
  - CSS avançado com gradientes, animações e efeitos parallax
  - Copy strategy focada em conversão máxima
  - CTA com WhatsApp integrado e efeitos visuais premium
- **ENHANCED VISUAL SPECIFICATIONS**: Todas as seções do V2.0 incluem especificações detalhadas de design
- **CONTENT SECTIONS INTEGRATED**: Todos os templates agora incluem o conteúdo específico das seções geradas
- **IMPROVED UI/UX**: Interface atualizada com três botões distintos para escolha do tipo de template
- **TEMPLATE SELECTION**: Usuário pode escolher entre "Template Completo", "Template Enxuto" e "Template V2.0"
- **METAPROMPT TEMPLATE 100% IMPLEMENTED**: Sistema agora usa exatamente o template MetaPrompt oficial fornecido pelo usuário
- **STRATEGIC VARIABLES MAPPING FIXED**: Corrigido mapeamento das variáveis estratégicas para nomes reais do banco de dados
- **ALL 27 TEMPLATE VARIABLES CONNECTED**: Todas as variáveis do template oficial agora preenchidas corretamente
- **HTML STRUCTURE TEMPLATES ADDED**: Cada seção agora inclui estrutura HTML específica do template
- **TECHNICAL COMPONENTS INTEGRATED**: CSS Grid, JavaScript e HTML5 incluídos conforme template
- **VARIABLE NAMES CORRECTED**: Ajustadas para nomes reais salvos no DB (what_i_offer, brand_voice, etc.)
- **COMPREHENSIVE VARIABLE MAPPING**: Mapeamento completo documentado em MAPEAMENTO_COMPLETO_VARIAVEIS.md
- **INTELLIGENT FALLBACK SYSTEM**: Sistema de fallbacks implementado para garantir que nenhuma variável fique vazia
- **DYNAMIC SECTIONS SUPPORT**: Seções adaptáveis baseadas no tipo de site com múltiplos fallbacks

### Previous Changes (July 27, 2025)
- **COPY AGENT ENHANCED WITH STRATEGIC VARIABLES**: Agente de copy agora recebe as 13 variáveis estratégicas do briefing para gerar conteúdo personalizado
- **CONTENT GENERATION IMPROVED**: Todas as seções do site (home, sobre, serviços, contato, diferenciais) agora são geradas usando variáveis estratégicas específicas
- **BACKEND COPY AGENT UPDATED**: Templates de conteúdo completamente reformulados para usar variáveis estratégicas do briefing
- **FRONTEND INTEGRATION**: Página de Geração de Conteúdo integrada com dados do briefing para enviar variáveis estratégicas ao agente
- **STRATEGIC VARIABLES AGENT IMPLEMENTED**: Novo agente IA que analisa dados coletados e gera 13 variáveis estratégicas
- **BRIEFING REFORMULATED**: Campos do briefing estratégico substituídos por 13 variáveis estratégicas estruturadas:
  - O que oferece, Setor de atuação, Diferencial competitivo
  - Público-alvo, Desafios do público, Aspirações do público
  - Tom de voz, Objetivo estratégico, Filosofia central
  - Modelo de entrega, Prova social, Valores inegociáveis
  - Contexto de mercado, Promessa final
- **NEW ENDPOINT**: `/api/projects/:id/generate-strategic-variables` para geração automática das variáveis
- **DATABASE SCHEMA UPDATED**: Campo `strategic_variables` (JSONB) adicionado na tabela `briefings`
- **5-AGENT SYSTEM COMPLETE**: Sistema expandido de 5 agentes IA sequenciais incluindo análise estratégica

### Previous Changes (July 25, 2025)
- **COMPREHENSIVE AI KNOWLEDGE BASE CREATED**: Documentação completa para treinamento de IA incluindo:
  - BASE_CONHECIMENTO_IA.md: Documentação arquitetural completa, 4 agentes IA, workflow, APIs
  - EXEMPLOS_CASOS_USO.md: Casos práticos, exemplos reais por segmento, padrões de detecção
  - ESPECIFICACOES_TECNICAS.md: Schema completo, endpoints, componentes, segurança, performance
- **BUSINESS SUMMARY AGENT ADDED**: Novo agente que combina input manual do usuário com dados da empresa
- **COMPLETE 4-AGENT SYSTEM**: Sistema finalizado de 4 agentes IA sequenciais:
  - Agente de Resumo: Combina input manual + dados empresariais (etapa 2)
  - Agente de Proposta: Gera automaticamente proposta estruturada (etapa 3)
  - Agente de Descrição: Expande proposta em descrição detalhada
  - Agente de Objetivos: Define objetivos baseado em todas as variáveis
  - Agente de Análise: Gera JSON estruturado com insights completos (criação do projeto)
- **UI ENHANCEMENTS**: Botão IA adicionado na etapa 2 para geração inteligente do resumo do negócio
- **DOCUMENTATION FOR AI TRAINING**: Base de conhecimento estruturada para replicação e treinamento de sistemas IA similares
- **REQUIREMENTS SPECIFICATION**: Documento completo de levantamento de requisitos funcionais e não-funcionais do sistema
- **DATABASE SCHEMA DOCUMENTATION**: Documentação técnica completa do schema PostgreSQL com relacionamentos, índices e otimizações

### Previous Changes (July 24, 2025)
- **AUTHENTICATION SYSTEM COMPLETELY FIXED**: Login now works perfectly without any redirects or white screens
- **Critical endpoint added**: `/api/aluno` endpoint implemented on server to support authentication check
- **MenubarShortcut bug resolved**: Fixed displayName vs displayname issue causing component crashes
- **Error messages localized**: All API error messages translated to Portuguese
- **Cache optimization**: Removed stale cache issues that were preventing proper authentication state updates
- **Redirect loop eliminated**: Fixed infinite redirection on login using proper wouter navigation
- **Debug system implemented**: Added comprehensive logging for authentication troubleshooting (now removed)
- **User feedback confirmed**: First phase (registration/login) working perfectly as confirmed by user

### Previous Major Changes (July 20, 2025)
- **MAJOR SYSTEM CLEANUP COMPLETED**: Resolved 7 categories of critical issues identified in comprehensive audit
- **Authentication unified**: Removed duplicate OAuth system, keeping only JWT + alunos table authentication  
- **Code cleanup**: Deleted replitAuth.ts file (154 lines), removed users/sessions tables from schema
- **Schema consolidation**: Removed duplicate type definitions, cleaned unused User/UpsertUser types
- **LSP errors resolved**: Fixed all TypeScript errors in Content.tsx and other components
- **System map created**: Complete architectural documentation in MAPA_SISTEMA.md with visual diagrams
- Simplified project creation form to use only "Company Name" as both project name and client name
- Fixed AI generation API calls across all components (CreateProject, Briefing, Content, Template)
- Auto-advance functionality added - selecting site type automatically moves to step 2
- Enhanced AI generation system to use complete company context (name, segment, location, site type)
- Added support for 10+ business segments with detailed industry-specific descriptions
- Fixed infinite loop in Content component useEffect causing "Maximum update depth exceeded"
- Implemented cascading deletion system for projects (prompts → templates → content → briefings → project)

### System Status (Audit Completed - July 20, 2025)
✅ **RESOLVED (Priority High)**:
- Authentication system unified (JWT + alunos only)
- API endpoints now consistent (/api/aluno working)
- Schema duplications removed from Login/Register
- ~200 lines of dead code eliminated
- All LSP TypeScript errors fixed

🔄 **IN PROGRESS (Priority Medium)**:
- Query optimization and caching improvements
- User experience enhancements
- Additional error handling

⏳ **PLANNED (Priority Low)**:
- Automated testing implementation
- Performance monitoring
- API documentation expansion

### Project Creation Workflow
1. **Site Type Selection**: Choose from corporate, services, or online course website types
2. **Company Data + Business Summary**: Collect company information and manual business summary
3. **Business Proposal + Objectives**: Generate structured business proposition using specialized AI agent and site objectives

### Project Development Workflow
1. **Briefing Step**: Collect strategic information about the website
2. **Content Step**: Generate professional content for different sections  
3. **Prompt Step**: Create final AI-ready prompt for development

### UI Architecture
- Component-based architecture using shadcn/ui
- Responsive design with mobile-first approach
- Dark/light theme support through CSS variables
- Comprehensive component library (buttons, forms, dialogs, etc.)

## Data Flow

1. **User Authentication**: Login/Register form → JWT token → HTTP-only cookie → Database aluno record
2. **Project Creation**: Frontend form → API validation → Database storage
3. **Step Navigation**: Linear progression through 4 steps with state persistence
4. **Content Generation**: User input → AI processing → Database storage
5. **Final Output**: Aggregated data → Formatted prompt → Copy/download

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **wouter**: Lightweight React router
- **@radix-ui/***: Headless UI primitives for accessibility
- **tailwindcss**: Utility-first CSS framework

### Authentication
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and comparison
- **cookie-parser**: HTTP cookie parsing
- **express-session**: Session management (for cookies)

### Development Tools
- **typescript**: Type safety
- **vite**: Fast build tool and dev server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production

## Deployment Strategy

### Development
- Vite dev server for frontend with HMR
- tsx for running TypeScript backend directly
- Environment variables for database and auth configuration

### Production Build
- Vite builds optimized frontend bundle to `dist/public`
- esbuild bundles backend to `dist/index.js`
- Express serves static files and API routes
- Database migrations managed through Drizzle

### Environment Requirements
- `DATABASE_URL`: PostgreSQL connection string
- `REPL_ID`: Replit application identifier
- `SESSION_SECRET`: Session encryption key
- `ISSUER_URL`: OpenID Connect issuer (defaults to Replit)

### Architecture Decisions

**Database Choice**: PostgreSQL with Drizzle ORM chosen for:
- Type safety with TypeScript
- Schema migrations and versioning
- Complex relational data modeling
- Serverless compatibility with Neon

**Authentication Strategy**: Database-based authentication selected for:
- Direct control over user management
- Email/password login with secure JWT tokens
- BCrypt password hashing for security
- Flexible user registration and authentication flow

**Frontend Framework**: React with TypeScript for:
- Component reusability and maintainability
- Strong typing for better developer experience
- Rich ecosystem and community support

**Styling Approach**: Tailwind CSS + shadcn/ui for:
- Rapid UI development
- Consistent design system
- Accessibility out of the box
- Customizable component library