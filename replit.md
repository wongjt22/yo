# Personal Habit Tracker

## Overview

This is a personal habit tracker application built with React and Express.js. The app helps users track daily and weekly habits, monitor progress through streak counters, and receive motivational feedback. It features a clean, Material Design-inspired interface with habit cards, progress visualization, and achievement notifications. Users can create, edit, and delete habits while tracking their completion status over time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with Tailwind CSS for styling
- **Component Library**: shadcn/ui design system with consistent Material Design patterns
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with standardized endpoints for habits and completions
- **Validation**: Zod schemas for request/response validation
- **Storage Interface**: Abstract storage interface (IStorage) for flexible data persistence
- **Current Implementation**: In-memory storage with plans for database integration

### Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe schema definitions
- **Database**: PostgreSQL (configured but not yet connected)
- **Schema Design**: Three main entities - users, habits, and completions with proper relationships
- **Migrations**: Drizzle Kit for database schema management and migrations

### Authentication and Authorization
- **Status**: Authentication system designed but not yet implemented
- **Planned**: Session-based authentication with user management
- **Schema**: User table with username/password fields ready for implementation

### External Dependencies
- **Database Provider**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **Session Storage**: connect-pg-simple for PostgreSQL session store
- **Date Handling**: date-fns for date manipulation and formatting
- **Development Tools**: Replit plugins for development environment integration
- **UI Components**: Comprehensive Radix UI component suite for accessible, customizable components
- **Build Tools**: Vite with React plugin, esbuild for production builds
- **Type Safety**: Full TypeScript coverage with strict configuration

The application follows a clean architecture pattern with separation of concerns between presentation, business logic, and data persistence layers. The frontend is designed for responsive usage across devices with a focus on daily habit tracking workflows.