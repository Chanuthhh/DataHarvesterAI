# AdaptiveLearn Platform - Complete Code Export

## Project Structure

```
AdaptiveLearn/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── use-toast.ts
│   │   ├── lib/
│   │   │   ├── queryClient.ts
│   │   │   ├── authUtils.ts
│   │   │   └── utils.ts
│   │   ├── pages/
│   │   │   ├── Landing.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── DiagnosticQuiz.tsx
│   │   │   ├── AITutor.tsx
│   │   │   ├── Courses.tsx
│   │   │   ├── LearningPaths.tsx
│   │   │   ├── Progress.tsx
│   │   │   ├── SkillAssessment.tsx
│   │   │   ├── StudyGroups.tsx
│   │   │   └── not-found.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── index.html
├── server/
│   ├── db.ts
│   ├── index.ts
│   ├── routes.ts
│   ├── storage.ts
│   ├── openai.ts
│   ├── replitAuth.ts
│   └── vite.ts
├── shared/
│   └── schema.ts
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── drizzle.config.ts
├── components.json
└── replit.md
```

## Key Features Implemented

### 1. Diagnostic Quiz System
- **20 comprehensive questions per assessment category**
- Categories: Programming & Development, Data Science & AI, Cybersecurity, Cloud Computing
- Questions cover beginner to advanced difficulty levels
- Skill area categorization for precise gap analysis
- AI-powered evaluation and personalized recommendations

### 2. Authentication System
- Replit Auth integration with OpenID Connect
- Session-based authentication with PostgreSQL session store
- Secure session handling with HTTP-only cookies
- Automatic user profile creation and management

### 3. Learning Management
- **Courses**: Create, manage, and track learning courses with progress
- **Learning Paths**: Structured learning sequences with difficulty progression
- **Skill Assessments**: Track current and target skill levels across categories
- **Progress Tracking**: Comprehensive analytics and learning statistics

### 4. AI-Powered Features
- **AI Tutor**: GPT-4 powered conversational learning assistant
- **Personalized Recommendations**: Context-aware learning suggestions
- **Skill Gap Analysis**: AI-driven identification of learning opportunities
- **Study Buddy**: Interactive learning companion with motivational features

### 5. User Experience
- **Dashboard**: Centralized learning overview with stats and recent activity
- **Progress Visualization**: Charts and metrics for learning analytics
- **Achievement System**: Badges and rewards for learning milestones
- **Study Groups**: Collaborative learning features

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query** for server state management
- **Radix UI** primitives with shadcn/ui components
- **Tailwind CSS** for styling
- **Vite** for build tooling
- **React Hook Form** with Zod validation

### Backend
- **Node.js 20** with TypeScript
- **Express.js** for REST API
- **Drizzle ORM** with PostgreSQL
- **OpenAI GPT-4** for AI features
- **Passport.js** for authentication
- **Express sessions** with PostgreSQL store

### Database
- **PostgreSQL 16** with Neon serverless connection
- **Drizzle Kit** for schema management
- Connection pooling for performance

## Export Instructions

To use this code:

1. **Clone/Download the repository**
2. **Install dependencies**: `npm install`
3. **Set up environment variables**:
   - `DATABASE_URL`: PostgreSQL connection string
   - `OPENAI_API_KEY`: OpenAI API key for AI features
   - `SESSION_SECRET`: Session encryption secret
   - `REPLIT_DOMAINS`: Domains for Replit Auth

4. **Initialize database**: `npm run db:push`
5. **Start development server**: `npm run dev`

## Recent Updates

- Enhanced diagnostic quiz with exactly 20 questions per category
- Fixed API endpoint parameter handling
- Resolved authentication middleware issues
- Improved question structure with skill area categorization
- Added comprehensive error handling and loading states

## Deployment

The application is configured for deployment on Replit with:
- Automatic scaling and SSL termination
- PostgreSQL database integration
- OpenAI API integration for AI features
- Session-based authentication with secure cookies

---

*Generated on: January 18, 2025*
*Platform: AdaptiveLearn - AI-Powered Learning Platform*