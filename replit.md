# Criador de Sites IA - Platform

## Overview
This SaaS platform collects business data and generates AI prompts for creating professional websites. It guides users through a multi-step workflow: project creation, briefing completion, content generation, and ultimately, optimized AI prompts for website builders like Replit, Cursor, and Lovable. The business vision is to provide a significantly more affordable alternative to traditional agencies, offering professional-grade copywriting and strategic branding tailored for the Brazilian market.

## User Preferences
Preferred communication style: Simple, everyday language.

**CRITICAL DEVELOPMENT POLICY**
- PROTECT existing system functionality at all costs during new implementations
- NEVER modify working features without explicit user authorization
- Always explain impact and request permission before changing existing code
- Prioritize additive changes over modifications to existing systems

## System Architecture

### Frontend Architecture
The frontend uses React 18 with TypeScript, Vite for building, Wouter for routing, and TanStack Query for server state management. UI components are built with shadcn/ui on Radix UI primitives, styled using Tailwind CSS with CSS variables for theming. Form handling is managed by React Hook Form with Zod validation. Notifications are delivered via a modern, modal-based system with a global provider.

### Backend Architecture
The backend is built with Node.js and Express.js, using TypeScript. Authentication is handled via JWT tokens with bcrypt for password hashing. Drizzle ORM is used for database interactions with a PostgreSQL dialect, connected to Neon Database.

### Build System
Vite handles frontend builds, and esbuild bundles the backend. Development uses Vite's dev server with HMR and a backend proxy. TypeScript types are shared between client and server.

### Key Features
- **Authentication System**: JWT-based, HTTP-only cookies, user registration, login, and protected routes.
- **Project Management**: Multi-step project creation, status tracking, CRUD operations, and project templates.
- **Visual Style Intelligence System**: Analyzes user-selected colors, provides segment-based branding recommendations, integrates brand voice, and offers strategic color application guidelines.
- **Content Generation Pipeline**: Collects strategic variables and business information, then generates AI-enhanced content using professional copywriting techniques (PAS, storytelling, benefit-driven). It applies structured instructions for various sections (Hero, About, Services, Contact, Testimonials) and specializes content based on site type (e.g., corporate vs. online courses), combining with visual style analysis for final prompt assembly.
- **Credit System**: Users receive 200 monthly credits. A complete project workflow (briefing, content, prompt) costs 20 credits, with individual operation costs (e.g., strategic variables: 5, content section: 5, business analysis: 10).
- **Partnership System & Subscription Plans**: Integrates with a real student validation database for partnership plans (Smart, Pro, Plus) which offer varying credits and project capacities.

### Database Schema
Key tables include `alunos` (user accounts), `projects`, `briefings`, `contentSections`, and `prompts`.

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