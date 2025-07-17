# AdaptiveLearn Platform - Code Export Instructions

## Files Available for Export

### 1. Complete Code Archive
- **File**: `adaptivelearn-code-export.tar.gz`
- **Contents**: All source code, configuration files, and documentation
- **Size**: Contains entire project structure

### 2. Documentation
- **File**: `code-export.md` - Complete project documentation
- **File**: `EXPORT_INSTRUCTIONS.md` - This file with export instructions
- **File**: `replit.md` - Project architecture and preferences

## How to Export

### Option 1: Download Archive (Recommended)
1. Download `adaptivelearn-code-export.tar.gz`
2. Extract: `tar -xzf adaptivelearn-code-export.tar.gz`
3. Navigate to extracted folder
4. Run: `npm install`
5. Set up environment variables (see below)
6. Run: `npm run dev`

### Option 2: Copy Individual Files
You can view and copy individual files from the project:
- **Frontend**: `client/src/` folder
- **Backend**: `server/` folder  
- **Database Schema**: `shared/schema.ts`
- **Configuration**: `package.json`, `vite.config.ts`, `tailwind.config.ts`

## Environment Variables Required

Create a `.env` file with:
```
DATABASE_URL=your_postgresql_connection_string
OPENAI_API_KEY=your_openai_api_key
SESSION_SECRET=your_session_secret
REPLIT_DOMAINS=your_domain.com
```

## Key Features Exported

✓ **Diagnostic Quiz System** - 20 questions per category (Programming, Data Science, Cybersecurity, Cloud Computing)
✓ **AI-Powered Learning** - GPT-4 integration for personalized recommendations
✓ **Authentication System** - Replit Auth with OpenID Connect
✓ **Learning Management** - Courses, paths, skill assessments, progress tracking
✓ **Modern UI** - React 18, Tailwind CSS, Radix UI components
✓ **Database Integration** - PostgreSQL with Drizzle ORM

## Project Structure

```
AdaptiveLearn/
├── client/src/           # React frontend
├── server/              # Express.js backend
├── shared/              # Shared TypeScript schemas
├── package.json         # Dependencies
├── vite.config.ts       # Build configuration
├── tailwind.config.ts   # Styling configuration
└── drizzle.config.ts    # Database configuration
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: OpenAI GPT-4
- **Authentication**: Replit Auth (OpenID Connect)
- **State Management**: TanStack Query
- **UI Components**: Radix UI, shadcn/ui

## Getting Started After Export

1. **Install dependencies**: `npm install`
2. **Set up database**: `npm run db:push`
3. **Start development**: `npm run dev`
4. **Build for production**: `npm run build`

## Support

The codebase includes:
- Comprehensive TypeScript types
- Error handling and validation
- Responsive design
- Authentication flows
- AI-powered features
- Database migrations
- Modern development tooling

---

*Export created: January 18, 2025*
*Platform: AdaptiveLearn - AI-Powered Learning Platform*