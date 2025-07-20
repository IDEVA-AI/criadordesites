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
- Fixed critical content section saving bug: SyntaxError when trying to parse HTML instead of JSON
- Corrected apiRequest syntax in saveContentSection mutation (removed duplicate POST parameter)
- Resolved handleContinue function to properly save multiple sections sequentially
- Fixed server route duplication issue (duplicate PATCH endpoints)
- Enhanced error handling with detailed logging for content section operations
- Implemented proper JSON response handling to prevent "<!DOCTYPE..." parsing errors
- Project deletion system now works correctly with cascading foreign key constraints
- Eliminated infinite loop in Content component useEffect dependencies
- AI prompts updated to follow structured format with specific word count requirements
- Content generation now uses business context for personalized, non-generic descriptions
- All 4 workflow steps (Briefing → Content → Template → Prompt) now functional
- Database operations optimized with proper error handling and transaction safety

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