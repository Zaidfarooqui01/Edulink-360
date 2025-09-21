# Overview

EduLink is a comprehensive educational networking platform that connects students, alumni, universities, and companies. The application facilitates educational networking through features like user profiles, messaging, job boards, events, and achievement tracking. It's designed as a full-stack web application with role-based access and real-time communication capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Routing**: Wouter for client-side routing with protected routes
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Authentication**: Passport.js with local strategy and session-based authentication
- **Session Storage**: Memory store for development (configurable for production)
- **API Design**: RESTful endpoints with real-time WebSocket support
- **Password Security**: Scrypt-based password hashing with salt

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Development Storage**: In-memory storage implementation with interfaces for easy database integration
- **Session Store**: Connect-pg-simple for PostgreSQL session storage

## Authentication and Authorization
- **Session Management**: Express sessions with secure configuration
- **Role-Based Access**: Support for student, alumni, university, company, and admin roles
- **Protected Routes**: Client-side route protection with authentication checks
- **Password Hashing**: Crypto module with scrypt for secure password storage

## External Dependencies
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Real-time Communication**: WebSocket implementation for chat functionality
- **Chart Visualization**: Recharts for achievement and analytics displays
- **Date Handling**: date-fns for date formatting and manipulation
- **Form Validation**: Zod schemas for type-safe form validation
- **Component Library**: Extensive use of Radix UI primitives for accessibility

## Key Features
- **User Management**: Profile creation and management with role-based dashboards
- **Networking**: Connection requests, direct messaging, and group communications
- **Content Sharing**: Activity feeds, posts, and educational content
- **Events System**: Quiz competitions, hackathons, webinars with registration
- **Job Board**: Company job postings with application tracking
- **Achievement Tracking**: Gamification elements with progress visualization
- **Real-time Chat**: WebSocket-based messaging system

## Development Tools
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Code Quality**: ESM modules with strict TypeScript configuration
- **Development Server**: Vite dev server with HMR and Replit-specific plugins
- **Build Process**: Optimized builds with code splitting and bundling