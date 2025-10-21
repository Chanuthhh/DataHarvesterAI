# AdaptiveLearn Platform

## Overview

AdaptiveLearn is a modern adaptive learning platform built with TypeScript, React, Express.js, and PostgreSQL. The platform provides personalized learning experiences with AI-powered recommendations, skill assessments, and interactive study features. The application follows a full-stack architecture with a React frontend, Node.js/Express backend, and PostgreSQL database using Drizzle ORM.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite for development and production builds
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js 20 with TypeScript
- **Framework**: Express.js for REST API
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store
- **Database ORM**: Drizzle ORM with PostgreSQL
- **AI Integration**: OpenAI GPT-4 for intelligent tutoring and recommendations

### Database Design
- **Primary Database**: PostgreSQL 16
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Key Tables**: users, courses, learning_paths, skill_assessments, chat_messages, activities, achievements

## Key Components

### Authentication System
- Replit Auth integration with OpenID Connect
- Session-based authentication with PostgreSQL session store
- Automatic user profile creation and management
- Secure session handling with HTTP-only cookies

### Learning Management
- **Courses**: Create, manage, and track learning courses with progress
- **Learning Paths**: Structured learning sequences with difficulty progression
- **Skill Assessments**: Track current and target skill levels across categories
- **Progress Tracking**: Comprehensive analytics and learning statistics

### AI-Powered Features
- **AI Tutor**: GPT-4 powered conversational learning assistant
- **Personalized Recommendations**: Context-aware learning suggestions
- **Skill Gap Analysis**: AI-driven identification of learning opportunities
- **Study Buddy**: Interactive learning companion with motivational features

### User Experience
- **Dashboard**: Centralized learning overview with stats and recent activity
- **Progress Visualization**: Charts and metrics for learning analytics
- **Achievement System**: Badges and rewards for learning milestones
- **Study Groups**: Collaborative learning features (planned)

## Data Flow

1. **User Authentication**: Replit Auth → Express session → Database user lookup
2. **Learning Content**: Frontend requests → Express API → Drizzle ORM → PostgreSQL
3. **AI Interactions**: User queries → OpenAI API → Contextual responses → Database logging
4. **Progress Tracking**: Learning activities → Database updates → Real-time dashboard updates
5. **State Management**: TanStack Query caching → Optimistic updates → Background synchronization

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection with WebSocket support
- **drizzle-orm**: Type-safe database operations and migrations
- **openai**: GPT-4 integration for AI tutoring features
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React routing

### UI Dependencies
- **@radix-ui/***: Accessible component primitives
- **tailwindcss**: Utility-first CSS framework
- **react-hook-form**: Form handling with validation
- **zod**: Schema validation and type safety

### Authentication
- **openid-client**: OpenID Connect authentication
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 runtime
- **Database**: Replit PostgreSQL 16 instance
- **Development Server**: Vite dev server with HMR
- **API Server**: tsx for TypeScript execution with auto-reload

### Production Build
- **Frontend**: Vite production build to `dist/public`
- **Backend**: esbuild bundle to `dist/index.js`
- **Deployment**: Replit autoscale deployment target
- **Port Configuration**: Internal port 5000, external port 80

### Environment Configuration
- Database URL from Replit environment
- OpenAI API key configuration
- Session secrets for authentication
- Automatic SSL termination and scaling

## Changelog

```
Changelog:
- June 24, 2025. Initial setup
- January 2, 2025. Enhanced diagnostic quiz system with 20 questions per assessment category (Programming & Development, Data Science & AI, Cybersecurity, Cloud Computing)
- January 18, 2025. Fixed diagnostic quiz API endpoint issues, resolved authentication middleware problems, completed comprehensive code export with documentation
- July 22, 2025. Resolved Replit OAuth authentication barriers by implementing demo mode with mock user, fixed database foreign key constraints, enabled full platform access without authentication flow
- October 12, 2025. Redesigned Learning Paths page with topic-based course organization featuring 38 courses across 6 major topics (Programming, Web Development, Data Science & AI, Cloud/DevOps, Mobile Development, Cybersecurity) using accordion UI for expandable content, course enrollment tracking, and on-page course details without external navigation. Implemented "Continue Learning" functionality that displays course content with dynamically generated modules (lessons, videos, projects) when clicked, allowing learners to view and access all course materials on the same page. Added rich module content system with three content types: (1) Reading modules with documentation links, learning resources, topics covered, and interactive quizzes; (2) Video modules with video lessons from YouTube, Coursera, freeCodeCamp and practice exercises; (3) Project modules with requirements, step-by-step implementation guides, starter code from GitHub, and project submission. Enhanced dashboard with prominent course recommendations and user email display from localStorage.
- October 21, 2025. **Major Update - All Project Objectives Achieved**: Implemented adaptive learning paths that adjust course difficulty based on user performance with module performance tracking (time spent, attempts, quiz scores), AI-powered difficulty recommendations (easier/same/harder), and struggling indicator detection. Added comprehensive user feedback system including course ratings and reviews (1-5 stars with detailed feedback), platform feedback collection (bug reports, feature requests, improvements), satisfaction surveys (NPS score, most/least valuable features), and learning outcome metrics tracking (pre/post assessment scores, skill improvement, completion time, retention scores). Implemented scalability improvements including database indexing on frequently queried columns (user_id, course_id combinations), query optimization with proper indexes on enrollment and completion tables, and comprehensive API endpoints for all feedback mechanisms. Created reusable FeedbackDialog component for collecting course reviews, platform feedback, and satisfaction surveys with star ratings, NPS scoring, and detailed feedback forms. All new features integrated with demo user system and fully tested with persistent data storage.
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```