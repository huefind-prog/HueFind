# Business Discovery Platform

## Overview

This is a full-stack web application designed to help users discover and connect with minority-owned businesses in their local area. The platform features an interactive map interface, business search and filtering capabilities, review systems, and real-time chat functionality. Users can explore businesses by location, category, and ownership type while contributing to the community through reviews and discussions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, utilizing a modern component-based architecture. The UI is constructed using shadcn/ui components with Radix UI primitives, providing a consistent and accessible design system. Tailwind CSS handles styling with a custom design token system supporting both light and dark themes.

Key frontend architectural decisions:
- **React Router (Wouter)**: Lightweight client-side routing for single-page application navigation
- **TanStack Query**: Manages server state, caching, and data synchronization with automatic background refetching
- **React Hook Form + Zod**: Type-safe form handling with schema validation for user inputs
- **Component Library**: shadcn/ui provides pre-built, customizable components reducing development time
- **Responsive Design**: Mobile-first approach using Tailwind's responsive utilities

### Backend Architecture
The server follows a RESTful API design pattern built on Express.js with TypeScript. The architecture emphasizes clean separation of concerns with dedicated modules for routing, data storage, and WebSocket communication.

Key backend architectural decisions:
- **Express.js Framework**: Provides robust HTTP server capabilities with middleware support
- **RESTful API Design**: Standard HTTP methods and status codes for predictable client-server communication
- **WebSocket Integration**: Real-time bidirectional communication for chat functionality
- **Modular Storage Layer**: Abstract storage interface enabling easy database swapping (currently in-memory with sample data)
- **Request Logging**: Custom middleware for API request monitoring and debugging

### Data Architecture
The application uses a PostgreSQL-compatible schema designed with Drizzle ORM, though currently operates with an in-memory storage implementation for development. The schema supports core entities including users, businesses, reviews, and chat messages with proper relational constraints.

Schema design decisions:
- **UUID Primary Keys**: Ensures unique identifiers across distributed systems
- **Geospatial Support**: Latitude/longitude coordinates enable location-based features
- **Flexible Business Hours**: JSON storage allows complex scheduling patterns
- **Ownership Classification**: Dedicated field for minority business categorization
- **Audit Trails**: Timestamp fields for tracking entity creation and updates

### Authentication & State Management
The application implements session-based authentication with server-side state management. Client state is handled through React Query's caching layer, reducing the need for additional state management libraries.

State management decisions:
- **Server Sessions**: Secure, HTTP-only session cookies prevent XSS attacks
- **Query State**: TanStack Query manages all server-derived state with automatic invalidation
- **Local Component State**: React's built-in state hooks handle UI-specific state
- **WebSocket State**: Custom hooks manage real-time connection state and message handling

### Real-time Communication
WebSocket integration enables live chat functionality and proximity notifications. The implementation uses a custom hook pattern for connection management and automatic reconnection handling.

Real-time architecture:
- **WebSocket Server**: Integrated with HTTP server for unified deployment
- **Connection Resilience**: Automatic reconnection with exponential backoff
- **Message Broadcasting**: Server-side message distribution to connected clients
- **Type Safety**: Shared schema types ensure message format consistency

## External Dependencies

### Core Framework Dependencies
- **React & React DOM**: Frontend framework for component-based UI development
- **Express.js**: Backend web framework for API server implementation
- **TypeScript**: Static typing for both client and server code
- **Vite**: Build tool and development server with hot module replacement

### Database & ORM
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **@neondatabase/serverless**: PostgreSQL-compatible database connector for serverless environments
- **Drizzle-Kit**: Database migration and schema management tools

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessible component development
- **shadcn/ui**: Pre-built component library based on Radix UI
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library providing consistent iconography

### Data Fetching & Forms
- **TanStack React Query**: Server state management and caching solution
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Schema validation library for type-safe data parsing

### Real-time & Geolocation
- **WebSocket (ws)**: WebSocket implementation for real-time communication
- **Leaflet**: Interactive mapping library for location-based features
- **Navigator Geolocation API**: Browser API for user location detection

### Development & Build Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution engine for development
- **PostCSS & Autoprefixer**: CSS processing and vendor prefixing
- **Replit Integration**: Development environment optimization plugins