# Criador de Sites IA - Platform

## Overview

This is a SaaS platform that collects business data and generates AI prompts for creating professional websites. The application follows a multi-step workflow where users create projects, complete briefings, generate content sections, and receive optimized prompts for AI website builders like Replit, Cursor, and Lovable.

## User Preferences

Preferred communication style: Simple, everyday language.

**CRITICAL DEVELOPMENT POLICY (Added: August 6, 2025)**
- PROTECT existing system functionality at all costs during new implementations
- NEVER modify working features without explicit user authorization
- Always explain impact and request permission before changing existing code
- Prioritize additive changes over modifications to existing systems

**MODERN NOTIFICATION SYSTEM (Updated: August 6, 2025)**
- Completely refactored notification system from browser toasts to elegant modal-based notifications
- Created reusable NotificationModal component with success, error, warning, and info variants
- Implemented global NotificationProvider with auto-close functionality and custom styling
- All partnership pages, login, and registration now use modern modal notifications
- Enhanced user experience with animated modals and automatic redirects

## System Architecture

### Frontend Architecture
The application uses a modern React/TypeScript stack with Vite as the build tool:
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Modern modal-based notification system with global provider (August 6, 2025)

### Backend Architecture
The backend is built with Node.js and Express:
- **Runtime**: Node.js with ES modules
- **Framework**: Express.js with TypeScript
- **Authentication**: JWT tokens with bcrypt for password hashing
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (PostgreSQL-compatible)

### Build System
- **Frontend Build**: Vite with React plugin
- **Backend Build**: esbuild for server bundling
- **Development**: Vite dev server with HMR and backend proxy
- **TypeScript**: Shared types between client and server

## Key Components

### Authentication System
- JWT-based authentication with HTTP-only cookies
- User registration and login with form validation
- Protected routes with middleware authentication
- Automatic token refresh and logout handling

### Project Management
- Multi-step project creation workflow
- Project status tracking (briefing → content → prompt → completed)
- CRUD operations for projects with proper authorization
- Project templates for different site types (corporate, services, online courses)

### Visual Style Intelligence System
- User-selected color analysis (warm/cool, vibrant/elegant, dark/light)
- Segment-based branding recommendations (medicine, technology, automotive, etc.)
- Brand voice integration (technical, empathetic, motivational)
- Strategic color application guidelines for CTAs and brand elements
- Dynamic visual style generation combining user preferences with AI analysis

### Content Generation Pipeline (Refatorado: August 9, 2025)
1. **Briefing Collection**: Strategic variables, business information, and user-selected colors
2. **AI-Enhanced Content Generation**: Sistema completamente reescrito com técnicas avançadas de copywriting
   - **Briefings Profissionais**: Cada seção possui briefing específico com objetivo claro
   - **Técnicas de Copywriting**: PAS (Problem-Agitate-Solution), storytelling, benefit-driven content
   - **Instruções Estruturadas**: Frameworks específicos para Hero, Sobre, Serviços, Contato, Depoimentos
   - **Especialização por Tipo**: Instruções customizadas para sites corporativos vs cursos online
   - **Eliminação de Repetições**: Cada seção tem propósito único e conteúdo não redundante
3. **Visual Style Analysis**: Intelligent branding analysis based on segment, brand voice, and user colors
4. **Prompt Assembly**: Final prompt generation with personalized visual guidelines for website builders

### Credit System
- **Monthly Credits**: 200 credits per user (resets monthly)
- **Complete Project Flow**: 20 credits for full workflow (briefing → content → prompt)
  - Strategic Variables Generation: 5 credits
  - Content Section Generation: 5 credits per section (6 sections = 30 credits total, but capped at workflow limit)
  - Business Analysis & Prompt Assembly: 10 credits
  - **Optimized Workflow**: Total capped at 20 credits for complete project
- **Credit Verification**: System operational with database persistence (August 5, 2025)
- **Individual Operation Costs**: Strategic Variables (5), Content Section (5), Business Analysis (10)
- **Project Capacity**: 10 complete projects per user monthly with new 200-credit allocation

### Partnership System & Subscription Plans
- **Real Supabase Integration**: Live student validation from business school database
- **4-Step Partnership Flow**: Validation → Registration → Plan Selection → Login
- **Partnership Plans** (Updated August 6, 2025):
  - **Smart Plan**: R$ 27,00 (was R$ 36,00) • 200 credits • 5 requests • Partnership benefit
  - **Pro Plan**: R$ 49,00 (was R$ 86,40) • 576 credits (480 + 20% bonus) • 14 requests
  - **Plus Plan**: R$ 97,00 (was R$ 180,00) • 1,400 credits (1,000 + 40% bonus) • 35 requests
- **Validation Data**: Real students (Igor Gabriel, Julio Cesar) successfully validated
- **Database Integration**: Complete CRUD operations for partnership validations and plans

### Database Schema
- **alunos**: User accounts with authentication data
- **projects**: Main project entities with business information
- **briefings**: Strategic briefing data for each project
- **contentSections**: Generated content for website sections
- **prompts**: Final AI prompts for website generation

## Data Flow

### User Registration/Login Flow
1. User submits credentials through React forms
2. Backend validates and hashes passwords (registration) or verifies credentials (login)
3. JWT token generated and set as HTTP-only cookie
4. Frontend updates authentication state via TanStack Query
5. Protected routes become accessible

### Project Creation Flow
1. User creates project with basic business information
2. AI analysis generates strategic variables and company insights
3. Multi-step briefing collection for detailed requirements
4. Content generation for website sections (hero, about, services, etc.)
5. Final prompt assembly with UI/UX guidelines and copy instructions

### Data Persistence
- All operations use Drizzle ORM with type-safe queries
- Automatic timestamps for created/updated records
- Foreign key relationships maintain data integrity
- JSON fields store complex structured data (strategic variables, content sections)

## External Dependencies

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI primitives for components
- **react-hook-form**: Form handling with validation
- **@hookform/resolvers**: Zod integration for form validation
- **wouter**: Lightweight routing library
- **tailwindcss**: Utility-first CSS framework

### Backend Dependencies
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@neondatabase/serverless**: Neon database client
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and verification
- **cookie-parser**: HTTP cookie parsing middleware
- **openai**: GPT-4o Mini integration for AI-powered content generation

### Development Dependencies
- **vite**: Fast build tool with HMR
- **typescript**: Static type checking
- **esbuild**: Fast JavaScript bundler for production
- **drizzle-kit**: Database migration and schema management

## Deployment Strategy

### Database Setup
- Uses Neon Database (PostgreSQL-compatible) via connection string
- Database migrations managed through Drizzle Kit
- Schema defined in shared TypeScript files for type safety

### Build Process
1. **Frontend**: Vite builds React app to `dist/public`
2. **Backend**: esbuild bundles server code to `dist/index.js`
3. **Production**: Single Node.js process serves both static files and API

### Environment Configuration
- **DATABASE_URL**: Required for database connections
- **JWT_SECRET**: Required for token signing (defaults for development)
- **OPENAI_API_KEY**: Required for AI-powered content generation with GPT-4o Mini
- **NODE_ENV**: Environment detection for production optimizations

### Replit Integration
- Includes Replit-specific plugins for development
- Cartographer plugin for code navigation
- Runtime error overlay for better debugging
- Development banner for Replit environment detection

**MAJOR SYSTEM REFACTOR - August 9, 2025**
**Sistema de Geração de Conteúdo IA - Auditoria e Otimização Completa**

**Implementações Críticas:**
1. **Refatoração Completa dos Prompts AI**: 
   - Substituição de instruções básicas por briefings profissionais de copywriting
   - Cada seção (Home, Sobre, Serviços, Contato, Depoimentos, etc.) possui estrutura específica
   - Aplicação de técnicas avançadas: PAS, storytelling, benefit-driven content

2. **Especialização por Contexto**:
   - Instruções diferenciadas para sites corporativos vs cursos online
   - Seções específicas: Problema, Solução, Benefícios, Oferta (para cursos)
   - Adequação total ao segmento e público-alvo definidos no briefing

3. **Otimização do Uso de Variáveis Estratégicas**:
   - Aproveitamento máximo das 10 variáveis do briefing
   - Eliminação de repetições entre seções
   - Conteúdo específico e direcionado ao avatar do cliente

4. **Upgrade do System Prompt**:
   - Copywriter sênior especializado em mercado brasileiro
   - Metodologia profissional com técnicas de neurociência aplicada
   - Diretrizes rígidas para evitar conteúdo genérico

**Impacto**: Sistema de geração de conteúdo agora produz textos profissionais com técnicas de copywriting avançadas, eliminando repetições e maximizando o uso das informações do briefing.

The application is designed to be deployed on platforms like Replit, Railway, or any Node.js hosting service with PostgreSQL database support.

## Version Control System

### Current Version: 1.0.0 "Genesis"
- **Release Date**: August 6, 2025
- **Environment**: Production-ready MVP
- **Version Info Component**: Implemented in header with detailed changelog modal
- **Version File**: `version.json` contains structured version data and feature tracking

### Professional Readiness Analysis (August 6, 2025)
Comprehensive professional analysis completed identifying critical gaps:

**Current Status**: Functional MVP with solid architecture
**Critical Gaps Identified**:
1. **Testing Infrastructure**: No automated tests (unit, integration, E2E)
2. **Monitoring & Observability**: Missing logging, metrics, and health checks
3. **Security Hardening**: Rate limiting, input sanitization, security headers needed
4. **Performance Optimization**: Cache strategy, database indexing, CDN required
5. **Business Intelligence**: Analytics and conversion tracking absent

**Recommended Phases**:
- **Phase 1 (Critical)**: Testing, monitoring, security basics - 4-6 weeks
- **Phase 2 (Optimization)**: Performance, UX improvements - 3-4 weeks  
- **Phase 3 (Differentiation)**: Advanced BI, premium features - 4-6 weeks

**Investment**: 320-410 development hours to reach enterprise-ready status
**Priority**: Focus on testing and monitoring infrastructure first

See `ANALISE_PROFISSIONAL_APP.md` for detailed analysis and roadmap.