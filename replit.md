# Overview

ExpertConnect is a full-stack web application that connects professionals seeking career guidance with industry experts. The platform enables seekers to browse, book, and attend mentoring sessions with verified experts across various fields. Experts can create profiles, offer services, manage bookings, and receive reviews from clients. The application features authentication, profile management, session booking, review systems, and goal tracking capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with a dark theme configuration (slate-900 base)
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful APIs with structured route organization
- **Middleware**: Custom logging, JSON parsing, and error handling
- **Development**: Hot reload with Vite integration in development mode

## Authentication System
- **Provider**: Replit Auth with OpenID Connect (OIDC)
- **Session Management**: Express sessions with PostgreSQL session store
- **Security**: HTTP-only cookies, CSRF protection, secure session handling
- **User Types**: Seeker and Expert roles with role-based access control

## Database Architecture
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Key Entities**:
  - Users (authentication and profile data)
  - Expert Profiles (professional information, rates, skills)
  - Services (offerings by experts)
  - Bookings (session scheduling and management)
  - Reviews (feedback and ratings)
  - Seeker Goals (career objectives tracking)

## Data Layer Design
- **Shared Schema**: Common TypeScript types between client and server
- **Validation**: Zod schemas for input validation and type inference
- **Storage Pattern**: Repository pattern with interface-based storage abstraction
- **Type Safety**: End-to-end TypeScript with strict type checking

## Application Features
- **User Management**: Profile creation, role selection (seeker/expert)
- **Expert Marketplace**: Browse experts, view profiles, check availability
- **Booking System**: Schedule sessions, manage appointments, status updates
- **Review System**: Post-session feedback and ratings
- **Dashboard Views**: Role-specific dashboards for seekers and experts
- **Goal Tracking**: Personal development objective management

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection Pooling**: Neon serverless connection management

## Authentication Services
- **Replit Auth**: OpenID Connect authentication provider
- **Session Storage**: PostgreSQL-backed session management with connect-pg-simple

## UI Component Libraries
- **Radix UI**: Accessible, unstyled UI primitives
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library with Tailwind CSS

## Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: Production bundling and optimization
- **TypeScript**: Static type checking and compilation
- **Drizzle Kit**: Database schema management and migrations

## Runtime Dependencies
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Date-fns**: Date manipulation and formatting utilities
- **Wouter**: Lightweight client-side routing