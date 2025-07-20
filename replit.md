# replit.md

## Overview

This is a SaaS web application called "Criador de Sites IA" (AI Website Creator) that collects company data and generates perfect prompts for creating professional websites using AI tools like Replit, Cursor, and Lovable. The application follows a 4-step wizard approach: Strategic Briefing, Content Sections, Visual Template, and Final Prompt generation.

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

### Recent Changes (July 20, 2025)
- Simplified project creation form to use only "Company Name" as both project name and client name
- Fixed AI generation API calls across all components (CreateProject, Briefing, Content, Template)
- Repositioned AI generation buttons to avoid overlapping textarea content
- Auto-advance functionality added - selecting site type automatically moves to step 2
- Resolved database schema conflicts by removing legacy user_id column from projects table
- Enhanced AI generation system to use complete company context (name, segment, location, site type)
- AI now generates robust, strategic content as if deeply studying each business
- Upgraded prompts to focus on branding, product/service benefits, and WhatsApp conversion
- Added support for 10+ business segments with detailed industry-specific descriptions
- Objectives now emphasize authority positioning, trust building, and lead generation via WhatsApp
- Fixed content section generation to use personalized templates based on company data
- Content now includes company name, segment-specific language, and WhatsApp CTAs
- All authentication and project management features now fully functional with alunos table
- Fixed infinite loop in Content component useEffect causing "Maximum update depth exceeded"
- Implemented cascading deletion system for projects (prompts → templates → content → briefings → project)
- Completed comprehensive system audit identifying critical issues and code cleanup opportunities
- Updated AI prompt system to use structured prompts following user specifications (80-120 words, no clichés)

### Critical Issues Identified (Audit - July 20, 2025)
- Duplicate authentication systems: JWT (active) vs OAuth (inactive code)
- Schema duplications in Login/Register components vs shared schema
- Inconsistent API endpoints: useAuth expects /api/auth/user but /api/aluno exists
- Code cleanup needed: ~200 lines of dead code in replitAuth.ts and unused types
- Content saving SyntaxError in handleContinue function needs resolution

### Project Workflow
1. **Briefing Step**: Collect strategic information about the website
2. **Content Step**: Generate professional content for different sections
3. **Template Step**: Define visual structure and design
4. **Prompt Step**: Create final AI-ready prompt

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