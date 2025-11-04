# Criador de Sites IA - Platform

## Overview
This advanced SaaS platform transforms business data into sophisticated AI prompts for creating professional websites. The system features 47 intelligent variables distributed across 4 automated phases: project creation (12 variables), strategic briefing (29 variables), content generation (6 variables), and final assembly. With validated partnership system for educational institutions, the platform serves 15+ active users with 100% success rate. The business vision delivers 50-100x cost reduction vs traditional agencies with 40-60x faster delivery through specialized AI copywriting and segment-specific strategic intelligence.

## User Preferences
Preferred communication style: Simple, everyday language.

**CRITICAL DEVELOPMENT POLICY**
- PROTECT existing system functionality at all costs during new implementations
- NEVER modify working features without explicit user authorization
- Always explain impact and request permission before changing existing code
- Prioritize additive changes over modifications to existing systems

## Documentation
📚 **Complete project documentation available in [`docs/`](./docs/) folder**
- [`docs/README.md`](./docs/README.md) - Documentation navigation and overview
- [`docs/replit.md`](./docs/replit.md) - Detailed technical context
- [`docs/ANALISE_PROFISSIONAL_APP.md`](./docs/ANALISE_PROFISSIONAL_APP.md) - Production system analysis
- [`docs/VALIDACAO_VARIAVEIS_COMPLETA.md`](./docs/VALIDACAO_VARIAVEIS_COMPLETA.md) - 47 variables system
- [`docs/PRD_CRIADOR_SITES_IA.md`](./docs/PRD_CRIADOR_SITES_IA.md) - Product requirements
- [`docs/BLUEPRINT_SISTEMA_COMPLETO.md`](./docs/BLUEPRINT_SISTEMA_COMPLETO.md) - Technical blueprint

📄 **Latest technical documentation (root folder)**
- [`MAPEAMENTO_COMPLETO_VARIAVEIS.md`](./MAPEAMENTO_COMPLETO_VARIAVEIS.md) - Complete mapping of all 47 system variables
- [`VALIDACAO_VARIAVEIS_BRIEFING.md`](./VALIDACAO_VARIAVEIS_BRIEFING.md) - Data flow validation for briefing variables
- [`ANALISE_IA_BRIEFING_ESTRATEGICO.md`](./ANALISE_IA_BRIEFING_ESTRATEGICO.md) - AI-powered strategic briefing analysis system

## System Architecture

### Frontend Architecture
The frontend uses React 18 with TypeScript, Vite for building, Wouter for routing, and TanStack Query for server state management. UI components are built with shadcn/ui on Radix UI primitives, styled using Tailwind CSS with CSS variables for theming. Form handling is managed by React Hook Form with Zod validation. Notifications are delivered via a modern, modal-based system with a global provider.

### Backend Architecture
The backend is built with Node.js and Express.js, using TypeScript. Authentication is handled via JWT tokens with bcrypt for password hashing. Drizzle ORM is used for database interactions with a PostgreSQL dialect, connected to Neon Database.

### Build System
Vite handles frontend builds, and esbuild bundles the backend. Development uses Vite's dev server with HMR and a backend proxy. TypeScript types are shared between client and server.

### Key Features
- **Advanced Authentication System**: JWT-based with HTTP-only cookies, secure user registration/login, and protected routes with session management.
- **Intelligent Project Management**: 4-phase workflow with 47 variables total, real-time progress tracking, advanced CRUD operations, and intelligent auto-generation.
- **AI-Powered Strategic Intelligence**: 18 strategic variables with **intelligent AI analysis** of pre-briefing data. System analyzes 6 basic business variables (name, segment, type, location, description, proposal) using OpenAI GPT-4o Mini to generate deeply personalized strategic variables instead of generic templates. Includes robust fallback system with 20+ predefined segments and intelligent inference for custom niches.
- **Professional Content Generation Pipeline**: Specialized AI copywriter using PAS/AIDA/storytelling techniques, segment-specific content adaptation, and complete website section generation (Hero, About, Services, Testimonials, Contact, Differentials).
- **Operational Credit System**: 200 monthly credits with granular tracking, complete project workflows (20 credits), and detailed usage analytics with real-time monitoring.
- **Validated Partnership System**: Real Supabase integration for educational validation, 3-tier subscription model (Smart R$27, Pro R$49, Plus R$97), and 15+ confirmed active partnerships.

### Database Schema
Key tables include `alunos` (user accounts), `projects`, `briefings`, `contentSections`, and `prompts`.

**📁 Backup Completo do Banco:** `database_backup_complete.sql` - Script SQL completo que replica toda a estrutura e dados do sistema (criado em 26/09/2025).

## External Dependencies

### Frontend Dependencies
- `@tanstack/react-query`
- `@radix-ui/*`
- `react-hook-form`
- `@hookform/resolvers`
- `wouter`
- `tailwindcss`

### Backend Dependencies
- `drizzle-orm`
- `@neondatabase/serverless`
- `jsonwebtoken`
- `bcrypt`
- `cookie-parser`
- `openai` (for GPT-4o Mini)

### Development Dependencies
- `vite`
- `typescript`
- `esbuild`
- `drizzle-kit`