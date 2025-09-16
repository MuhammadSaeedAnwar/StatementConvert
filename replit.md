# Bank Statement Converter

## Overview

This is a full-stack web application that converts bank and credit card statements from PDF format to clean CSV/Excel files. The application uses AI technologies to analyze PDF contents, extract transaction data, and provide users with downloadable structured data. Built as a single-page application with a focus on privacy and security, all PDF processing happens client-side to ensure sensitive financial data never leaves the user's device.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript in SPA mode for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui component library providing a comprehensive design system with dark mode support
- **State Management**: TanStack Query for server state management, caching, and data synchronization
- **Routing**: Wouter for lightweight client-side routing with minimal bundle size impact
- **Build Tool**: Vite for fast development builds and optimized production bundles
- **UI Components**: Radix UI primitives wrapped in custom components for accessibility and consistency

### Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Development Setup**: Hot module replacement integration with Vite for seamless full-stack development
- **File Handling**: Currently configured for basic server operations with extensible storage interface
- **Database Integration**: Drizzle ORM with PostgreSQL support for type-safe database operations

### Database Architecture
- **Primary Database**: PostgreSQL with Neon serverless driver for scalable cloud deployment
- **ORM**: Drizzle ORM providing type-safe queries and schema management
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Current Schema**: Basic user management system with username/password authentication

#### Core Tables:
- **users**: Stores user authentication information with unique usernames and hashed passwords

### PDF Processing Pipeline
- **Client-Side Processing**: PDF.js library for secure, local PDF parsing without server uploads
- **AI Integration**: Intelligent table detection and transaction extraction algorithms
- **Output Generation**: CSV format with proper escaping and formatting for financial data
- **Progress Tracking**: Real-time processing updates with granular progress indicators

### File Processing Features
- **Upload Validation**: 10MB size limit with PDF format verification
- **Security**: Client-side processing ensures sensitive financial data never transmitted
- **Error Handling**: Comprehensive error management with user-friendly feedback
- **Transaction Types**: Support for both debit and credit transaction identification

### UI/UX Architecture
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Accessibility**: WCAG compliant components using Radix UI primitives
- **Toast Notifications**: User feedback system for operations and errors
- **Progressive States**: Upload → Processing → Results workflow with clear visual indicators

## External Dependencies

### Frontend Dependencies
- **PDF Processing**: PDF.js for client-side PDF parsing and text extraction
- **UI Framework**: React 18+ with TypeScript for component development
- **Styling**: Tailwind CSS with PostCSS for utility-first styling
- **Components**: Radix UI primitives for accessible, unstyled components
- **State Management**: TanStack Query for server state and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe forms
- **Icons**: Lucide React for consistent iconography

### Backend Dependencies
- **Database**: Neon PostgreSQL serverless for cloud database hosting
- **ORM**: Drizzle ORM with Drizzle Kit for database operations and migrations
- **Validation**: Zod for runtime type validation and schema definition
- **Session Management**: PostgreSQL-backed sessions (configured for future auth implementation)

### Development Tools
- **Build System**: Vite with TypeScript support and React plugin
- **Development**: Replit integration with runtime error overlay
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Path Mapping**: Absolute imports with @ aliases for clean module resolution

### Potential Integrations
- **Authentication**: Replit OpenID Connect (OIDC) ready for implementation
- **File Storage**: Prepared for cloud storage integration if server-side processing needed
- **Analytics**: Structure supports integration with analytics platforms
- **Payment Processing**: Architecture allows for subscription management features