# FanLinks Social Link Platform

## Overview

FanLinks is a full-stack social media link aggregation platform that allows users to create customizable profile pages with organized links across social, payment, and contact categories. The application features user authentication, premium subscriptions with Stripe, payment processing via PayPal, and comprehensive analytics tracking. Users can create personalized profiles with custom themes and share their social media presence through a single, branded link.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL as the primary database
- **Session Management**: Express sessions with PostgreSQL session store
- **File Uploads**: Multer middleware for handling image uploads
- **API Design**: RESTful API structure with comprehensive route handling

### Authentication & Authorization
- **Primary Auth**: Replit Authentication (OpenID Connect) with Passport.js integration
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **User Management**: Role-based access control with admin privileges and premium user tiers

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for schema management and migrations
- **Dual Database Support**: MongoDB integration available as alternative storage layer with Mongoose ODM
- **Session Storage**: Dedicated PostgreSQL table for session persistence
- **File Storage**: Local file system with Multer for user-uploaded profile images

### Payment Integration
- **Subscription Payments**: Stripe integration for premium subscription management
- **One-time Payments**: PayPal SDK integration for donation and one-time payment processing
- **Customer Management**: Automated Stripe customer creation and subscription lifecycle management

### Analytics & Tracking
- **User Analytics**: Comprehensive tracking of profile views, link clicks, and user engagement
- **Platform Metrics**: Admin dashboard with platform-wide statistics and revenue tracking
- **Data Aggregation**: SQL-based analytics queries for performance insights and user behavior analysis

## External Dependencies

### Payment Processors
- **Stripe**: Subscription billing, customer management, and payment processing for premium features
- **PayPal**: Alternative payment gateway for donations and one-time payments with webhook support

### Database Services
- **PostgreSQL**: Primary relational database for user data, links, analytics, and session storage
- **MongoDB**: Optional document database for flexible data storage with Mongoose integration
- **Neon Database**: Serverless PostgreSQL provider for cloud deployment

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication and identity management

### Development & Deployment
- **Vite**: Frontend build tool with hot module replacement and development server
- **TypeScript**: Type safety across frontend and backend with shared schema definitions
- **ESBuild**: Backend bundling for production deployment

### UI & Styling
- **Radix UI**: Headless component primitives for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework with design system integration
- **Google Fonts**: Custom typography with Inter font family and additional typefaces

### Utilities & Libraries
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management with validation integration
- **Wouter**: Lightweight routing solution for single-page application navigation
- **TanStack Query**: Server state management with caching and synchronization