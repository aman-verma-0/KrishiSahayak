# Digital Krishi Officer

## Overview

Digital Krishi Officer is an AI-powered agricultural advisory platform designed to help farmers in Kerala and other Indian states get expert farming guidance. The application provides multilingual support (English and Malayalam) and allows farmers to submit text queries and upload crop images for analysis. The system leverages Google's Gemini AI models to provide intelligent responses about pest control, weather advice, market prices, government subsidies, and general crop management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript and follows a component-based architecture:

- **UI Framework**: React with Vite as the build tool for fast development and optimized production builds
- **Styling**: Tailwind CSS with a custom agricultural theme featuring green color palettes and CSS variables for consistent theming
- **Component Library**: shadcn/ui components built on top of Radix UI primitives for accessible and customizable UI elements
- **State Management**: TanStack Query (React Query) for server state management with optimistic updates and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation for type-safe form management

The application uses a mobile-first responsive design with specialized components for chat interface, file uploads, quick actions, and query history. The chat interface supports both text input and image uploads for crop analysis.

### Backend Architecture
The server follows an Express.js RESTful API architecture:

- **Framework**: Express.js with TypeScript for type safety
- **API Design**: RESTful endpoints with proper HTTP status codes and JSON responses
- **File Handling**: Multer middleware for image upload processing with size limits and type validation
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development Setup**: Vite integration for hot module replacement in development mode

The backend implements a modular route structure with dedicated handlers for agricultural queries and image analysis.

### Data Storage Architecture
The application uses a flexible storage abstraction pattern:

- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema Management**: Shared schema definitions between client and server using Zod for validation
- **Migration System**: Drizzle Kit for database schema migrations and version control
- **Storage Interface**: Abstract storage interface (IStorage) allowing for different implementations (currently supports in-memory storage for development)

The database schema includes tables for queries and responses with support for multilingual content, location data, image storage, and metadata.

### Authentication and Authorization
Currently, the application operates without user authentication, focusing on anonymous query submission. This design choice prioritizes accessibility for farmers who may not want to create accounts.

### AI Integration Architecture
The system integrates with Google's Gemini API for intelligent agricultural analysis:

- **Model Selection**: Uses Gemini 1.5 Flash as the primary language model for agricultural analysis
- **Dual Analysis**: Supports both text-based query analysis and image-based crop analysis using Gemini's vision capabilities
- **Structured Output**: Enforces JSON response format using Gemini's schema validation for consistent data processing
- **Confidence Scoring**: Implements confidence levels for AI responses to indicate reliability
- **Categorization**: Automatically categorizes queries into predefined agricultural domains
- **Error Handling**: Robust JSON parsing with fallback mechanisms to handle malformed responses
- **Location Context**: Enhanced location formatting to provide proper geographic context without undefined values

The AI service provides structured responses with category classification, confidence scores, recommendations, and multilingual output (Malayalam and English).

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for Neon serverless database
- **drizzle-orm** and **drizzle-kit**: Type-safe ORM and migration toolkit for database operations
- **@google/generative-ai**: Official Google Generative AI client for Gemini model integration
- **multer**: File upload middleware for handling crop image uploads

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching for optimal user experience
- **@radix-ui/***: Comprehensive set of accessible UI primitives for building the component library
- **tailwindcss**: Utility-first CSS framework for rapid UI development
- **wouter**: Lightweight routing library optimized for React applications
- **react-hook-form** and **@hookform/resolvers**: Form handling with Zod integration for validation

### Development and Build Tools
- **vite**: Fast build tool and development server with React plugin support
- **tsx**: TypeScript execution engine for running server code in development
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for better debugging experience

### Database and Infrastructure
- **connect-pg-simple**: PostgreSQL session store (prepared for future session management)
- **DATABASE_URL**: Environment variable for PostgreSQL connection string
- **GEMINI_API_KEY**: Environment variable for Google Gemini API authentication

The application is designed to be deployed on platforms that support Node.js with PostgreSQL database connectivity, with specific optimizations for Replit's development environment.

## Recent Changes

### September 6, 2025 - Production Readiness Fixes

Made critical improvements to the Gemini AI integration for production readiness:

1. **Environment Variable Validation**: Added fail-fast check for missing GEMINI_API_KEY at server startup to prevent runtime errors
2. **Robust Error Handling**: Implemented comprehensive JSON parsing with fallback mechanisms to handle malformed AI responses
3. **Location Context Improvements**: Fixed location string formatting to properly check for undefined values and provide meaningful geographic context
4. **Schema Validation**: Added proper JSON schema validation using Gemini SDK's SchemaType for consistent AI responses
5. **Service File Refactoring**: Renamed service file from `openai.ts` to `gemini.ts` for clarity and updated all imports accordingly

These changes enhance the reliability and maintainability of the AI integration, ensuring the application handles edge cases gracefully in production environments.