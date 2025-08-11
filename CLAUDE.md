# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Full-Stack AI Website Generator - Production-Ready Implementation

## Project Overview
AI-powered website generator using Puter.js for intelligent content creation, enabling users to generate and iteratively refine website sections through natural conversation. Built with modern full-stack architecture focusing on real-time collaboration, persistent chat history, and export capabilities.

## Technology Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Shadcn/ui, Framer Motion
- **Backend**: NestJS, TypeScript, Prisma ORM, Swagger/OpenAPI
- **Database**: MongoDB with transaction support (replica set)
- **AI Integration**: Puter.js SDK with multiple model support (GPT-4.1-nano, Claude Sonnet-4, GPT-4o)
- **State Management**: TanStack Query, Zustand, React Hook Form + Zod
- **Real-time**: WebSocket integration for live preview updates
- **Containerization**: Docker with docker-compose for development and production
- **Monorepo**: Turborepo with pnpm workspace management

## Project Structure
```
├── apps/
│   ├── frontend/          # Next.js application
│   └── backend/           # NestJS API
├── packages/
│   ├── shared/            # Shared types and utilities
│   └── ui/                # Shared UI components
├── tools/
│   └── eslint-config/     # Shared ESLint configuration
└── turbo.json             # Turborepo configuration
```

## Development Commands

### Quick Start (Docker - Recommended)

**One-Command Setup**: Use Docker to run the entire stack with MongoDB, backend API, and frontend automatically configured.

```bash
# Windows
docker-start.bat

# Linux/Mac
./docker-start.sh

# Manual Docker commands
docker-compose up --build -d    # Start all services
docker-compose logs -f          # View logs
docker-compose down             # Stop services

# Development mode (with hot reload)
docker-compose -f docker-compose.dev.yml up -d
```

**Services Started**:
- 🌐 Frontend: http://localhost:3000 (Next.js with hot reload)
- 🔧 Backend API: http://localhost:3001 (NestJS with auto-restart) 
- 📚 API Documentation: http://localhost:3001/api/docs (Swagger UI)
- 🗄️ MongoDB: localhost:27017 (with replica set for transactions)

**Docker Benefits**:
- Zero configuration required - works out of the box
- Consistent environment across all developers  
- MongoDB replica set configured automatically for transactions
- Hot reload enabled for development
- Health checks ensure services start in correct order

### Manual Setup (Alternative)
```bash
# Install dependencies
pnpm install

# Set up database (requires MongoDB running)
cd apps/backend
pnpm db:push
pnpm db:generate

# Start all services
pnpm dev          # Root command starts frontend + backend
```

### Individual Service Commands
```bash
# Frontend only (from root)
cd apps/frontend && pnpm dev

# Backend only (from root) 
cd apps/backend && pnpm dev

# Database operations
cd apps/backend
pnpm db:studio     # Open Prisma Studio
pnpm db:push       # Push schema changes
pnpm db:generate   # Generate Prisma client
```

### Quality Assurance
```bash
# Linting and formatting
pnpm lint         # Run ESLint
pnpm lint:fix     # Fix ESLint issues
pnpm format       # Format with Prettier

# Type checking
pnpm type-check   # TypeScript type checking

# Testing
pnpm test         # Run unit tests
pnpm test:e2e     # Run E2E tests
pnpm test:coverage # Generate coverage report
```

### Build and Deployment
```bash
# Build all applications
pnpm build

# Build specific app
cd apps/frontend && pnpm build
cd apps/backend && pnpm build

# Production Docker build
docker-compose -f docker-compose.yml up --build -d

# Start production server (manual)
cd apps/frontend && pnpm start
cd apps/backend && pnpm start:prod
```

### Git Workflow and Repository Management

```bash
# Initial setup
git clone <repository-url>
cd website-generator

# Development workflow
git checkout -b feature/your-feature-name
# Make changes...
git add .
git commit -m "feat: add new feature"
git push origin feature/your-feature-name

# Common Git commands for this project
git status                    # Check working directory status
git log --oneline            # View commit history  
git branch                   # List local branches
git checkout main           # Switch to main branch
git pull origin main        # Pull latest changes
git merge feature/branch    # Merge feature branch
```

### Important Git Configuration Notes
- **Monorepo Structure**: Uses Turborepo for managing multiple apps
- **Package Lock Files**: Commit `pnpm-lock.yaml` files to ensure consistent dependencies
- **Environment Files**: Never commit `.env` files - use `.env.example` for templates
- **Build Artifacts**: `.next/`, `dist/`, `node_modules/` are gitignored
- **Docker Data**: MongoDB volumes are persistent but not tracked in git

## Key Features to Implement

### Core Requirements
1. ✅ Next.js form for website idea input
2. ✅ NestJS API returning 3 dummy sections
3. ✅ MongoDB storage of sections
4. ✅ Landing page preview rendering
5. ✅ Loading states and error handling

### Modern Enhancements
- **Real-time Updates**: WebSocket integration for live preview
- **Caching Strategy**: Redis for API response caching
- **File Uploads**: Image handling for section content
- **SEO Optimization**: Dynamic meta tags and structured data
- **Analytics**: User interaction tracking
- **Internationalization**: Multi-language support

## Database Schema (Enhanced with AI Chat History)

### Website Model
```prisma
model Website {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  idea        String
  title       String?
  description String?
  status      Status    @default(GENERATING)
  sections    Section[]
  chats       Chat[]    // AI conversation history
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

### Section Model (With Versioning)
```prisma
model Section {
  id        String      @id @default(auto()) @map("_id") @db.ObjectId
  title     String
  content   String
  type      SectionType
  order     Int
  websiteId String      @db.ObjectId
  website   Website     @relation(fields: [websiteId], references: [id])
  metadata  Json?       // AI-generated metadata
  version   Int         @default(1) // Track versions for rollback
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
}
```

### Chat Model (New - AI History)
```prisma
model Chat {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  websiteId String   @db.ObjectId
  website   Website  @relation(fields: [websiteId], references: [id])
  role      String   // 'user' or 'assistant'
  content   String
  metadata  Json?    // Store model info, tokens, etc
  createdAt DateTime @default(now())
}
```

## API Endpoints (Enhanced with AI Chat)

### Websites
- `POST /api/websites` - Create website from idea (with AI generation)
- `GET /api/websites/:id` - Get website details with sections
- `GET /api/websites` - List all user websites (gallery view)
- `PUT /api/websites/:id` - Update website metadata
- `DELETE /api/websites/:id` - Delete website and all data
- `POST /api/websites/:id/export` - Export website (HTML/Markdown/JSON)

### Sections (Enhanced)
- `GET /api/websites/:id/sections` - Get website sections
- `PATCH /api/websites/:id/sections` - Bulk update sections (with versioning)
- `PUT /api/sections/:id` - Update single section
- `GET /api/sections/:id/versions` - Get section version history
- `POST /api/sections/:id/rollback` - Rollback to previous version

### Chat (New - AI Integration)
- `POST /api/websites/:id/chat` - Send message and get AI response
- `GET /api/websites/:id/chat` - Get full conversation history
- `DELETE /api/websites/:id/chat` - Clear chat history
- `POST /api/chat/models` - Switch AI model preference

## Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXT_PUBLIC_PUTER_APP_ID=your_puter_app_id
```

### Backend (.env)
```env
DATABASE_URL="mongodb://admin:password123@mongodb:27017/website-generator?authSource=admin"
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Docker Environment (Managed automatically)
- MongoDB credentials and replica set configuration
- Inter-service networking and health checks
- Volume persistence for database data

## Component Architecture (Production-Ready)

### Frontend Structure (apps/frontend/src/)
```
├── app/
│   ├── page.tsx                    # Landing with gallery + form
│   ├── website/[id]/page.tsx      # Individual website with chat interface
│   └── layout.tsx                 # Root layout with Puter.js
├── components/
│   ├── ui/                        # Shadcn/ui base components
│   ├── website-form.tsx           # Enhanced with AI generation
│   ├── website-chat.tsx           # NEW: Interactive AI refinement
│   ├── website-gallery.tsx        # NEW: Previous websites grid
│   ├── website-preview.tsx        # Enhanced with real-time updates
│   ├── model-selector.tsx         # NEW: AI model choice
│   └── export-dialog.tsx          # NEW: Export functionality
├── hooks/
│   ├── use-puter-ai.ts           # NEW: Puter.js integration
│   ├── use-auto-save.ts          # NEW: Auto-save with debouncing
│   ├── use-websocket.ts          # NEW: Real-time updates
│   └── use-websites.ts           # Enhanced with chat support
├── lib/
│   ├── puter-config.ts           # NEW: Puter.js configuration
│   └── api.ts                    # Enhanced with chat endpoints
└── stores/
    └── chat-store.ts             # NEW: Chat state management
```

### Backend Structure (apps/backend/src/)
```
├── websites/
│   ├── websites.controller.ts     # Enhanced with chat endpoints
│   ├── websites.service.ts        # AI integration logic
│   └── dto/                       # Request/response schemas
├── sections/
│   ├── sections.service.ts        # Versioning and rollback
│   └── sections.module.ts
├── chat/                          # NEW: Chat history module
│   ├── chat.controller.ts
│   ├── chat.service.ts
│   └── dto/
├── export/                        # NEW: Export functionality
│   ├── export.controller.ts
│   └── export.service.ts
└── common/
    ├── prisma/                    # Database connection
    └── websocket/                 # NEW: Real-time gateway
```

## Testing Strategy

### Unit Tests
- Component testing with Testing Library
- Service layer testing with Jest
- Mock external dependencies

### Integration Tests
- API endpoint testing
- Database operations testing
- Authentication flow testing

### E2E Tests
- Complete user workflows
- Cross-browser compatibility
- Performance testing

## Performance Optimization

### Frontend
- Server Components for better performance
- Image optimization with Next.js Image
- Bundle splitting and lazy loading
- Service Worker for caching

### Backend
- Database query optimization
- Redis caching for frequent queries
- Connection pooling
- Response compression

## Security Considerations

### Input Validation
- Zod schemas for request validation
- SQL injection prevention
- XSS protection with CSP headers

### Authentication
- JWT token-based authentication
- Secure session management
- Rate limiting for API endpoints

## Monitoring and Observability

### Logging
- Structured logging with Winston
- Request/response logging
- Error tracking with Sentry

### Metrics
- Application performance monitoring
- Database query performance
- User interaction analytics

## Deployment Pipeline

### Development Workflow
1. Feature branch creation
2. Development with hot reload
3. Unit and integration tests
4. Code review process
5. Staging deployment
6. Production deployment

### CI/CD Pipeline
- GitHub Actions workflow
- Automated testing
- Security scanning
- Preview deployments
- Production deployment with rollback

## Troubleshooting

### Common Issues
- Database connection timeouts
- CORS configuration problems
- Build failures due to type errors
- Performance issues with large datasets

### Debug Commands
```bash
# Check database connection
pnpm db:ping

# View application logs
pnpm logs:frontend
pnpm logs:backend

# Profile performance
pnpm profile

# Check build size
pnpm analyze
```

## Best Practices

### Code Quality
- Follow TypeScript strict mode
- Use ESLint and Prettier consistently
- Implement proper error boundaries
- Write meaningful commit messages

### Performance
- Implement proper loading states
- Use optimistic updates where appropriate
- Cache frequently accessed data
- Monitor Core Web Vitals

### Security
- Sanitize all user inputs
- Implement proper CORS policies
- Use HTTPS in production
- Regularly update dependencies

## Key Implementation Patterns

### Puter.js AI Integration Flow
```typescript
// 1. Quick draft generation (GPT-4.1-nano)
const generateWebsite = async (idea: string) => {
  const draft = await puter.ai.chat(
    `Generate website structure for: ${idea}`,
    { model: 'gpt-4.1-nano' }
  );
  setPreviewSections(parseResponse(draft));
  return saveWebsite(idea, sections, 'DRAFT');
};

// 2. Interactive refinement (Claude Sonnet-4)
const refineSection = async (message: string) => {
  const response = await puter.ai.chat([
    { role: 'system', content: 'You are a website designer...' },
    ...chatHistory,
    { role: 'user', content: message }
  ], { model: 'claude-sonnet-4', stream: true });
  
  // Real-time updates via WebSocket
  for await (const part of response) {
    updatePreviewViaWebSocket(part);
  }
};
```

### Auto-Save Strategy
```typescript
// Debounced auto-save every 5 seconds during chat
const useAutoSave = (websiteId: string, sections: Section[]) => {
  const debouncedSave = useMemo(
    () => debounce((data) => autoSaveWebsite(websiteId, data), 5000),
    [websiteId]
  );
  
  useEffect(() => {
    debouncedSave(sections);
  }, [sections, debouncedSave]);
};
```

### State Management Architecture
```typescript
// Chat store with Zustand
interface ChatStore {
  messages: ChatMessage[];
  currentWebsite: Website | null;
  isGenerating: boolean;
  selectedModel: string;
  addMessage: (message: ChatMessage) => void;
  updateSections: (sections: Section[]) => void;
  setModel: (model: string) => void;
}

// React Query for server state
const useWebsites = () => {
  return useQuery(['websites'], fetchAllWebsites, {
    staleTime: 1000 * 60 * 5, // 5 minutes
    cacheTime: 1000 * 60 * 30, // 30 minutes
  });
};
```

## Production Implementation Priorities

### Phase 1: Core AI Integration (PRIORITY)
1. **Puter.js SDK Setup**: Install `@puter/js-sdk` and configure authentication
2. **Database Schema Migration**: Add Chat model and Section versioning
3. **WebsiteChat Component**: Interactive message interface with streaming responses
4. **Model Selection**: Support for GPT-4.1-nano (fast) and Claude Sonnet-4 (quality)

### Phase 2: User Experience (HIGH)
5. **WebsiteGallery**: Grid view of all previous website generations
6. **Auto-Save System**: Debounced persistence with optimistic UI updates
7. **Real-time Preview**: WebSocket integration for live section updates
8. **Export Functionality**: HTML, Markdown, and JSON export options

### Phase 3: Advanced Features (MEDIUM)
9. **Version History**: Section rollback and version comparison
10. **WebSocket Gateway**: Real-time collaboration support
11. **Performance Optimization**: Lazy loading, code splitting, caching
12. **Testing Suite**: Unit tests, integration tests, E2E workflows

## User Journey Implementation

### Initial Website Creation
1. User enters idea → GPT-4.1-nano generates instant draft
2. Preview displays immediately with loading states
3. Website saved to MongoDB with DRAFT status
4. Chat interface becomes available for refinement

### Website Refinement Process
1. User selects previous website from gallery
2. Full chat history loads with context
3. User sends refinement message
4. Claude Sonnet-4 processes with conversation context
5. Real-time preview updates via WebSocket
6. Auto-save persists changes every 5 seconds

### Export and Sharing
1. Export button generates HTML/Markdown/JSON
2. Version history shows all iterations
3. Rollback functionality restores previous versions
4. Share links with preview capabilities

## Available MCP Tools for Development

### Core Development Tools
- **mcp__gemini-cli**: Alternative AI perspectives and code analysis
- **mcp__Memory**: Project knowledge persistence across sessions  
- **mcp__Puppeteer**: Visual testing and E2E automation
- **mcp__Context7**: Library documentation and API references

### Specialized Resources
- **MongoDB Documentation**: Database optimization and query patterns
- **Next.js Documentation**: App Router features and performance optimization  
- **Color Scheme Generator**: Professional UI/UX color palettes

## Success Metrics

### Technical Metrics
- Page load time < 2 seconds
- API response time < 500ms
- 95% test coverage
- Zero TypeScript errors
- Lighthouse score > 90

### User Experience
- Intuitive form interaction
- Smooth preview generation
- Clear error messages
- Responsive design across devices

### Development Quality
- Consistent code patterns and architecture
- Comprehensive error handling
- Proper validation and security measures
- Modern development practices implementation

This configuration ensures Claude has comprehensive access to all necessary tools and documentation to build a modern, scalable, and impressive full-stack application that demonstrates enterprise-level development capabilities.