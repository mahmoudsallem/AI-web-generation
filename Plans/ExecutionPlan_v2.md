Modern Full-Stack Development with Puter.js AI Integration

  Phase 1: Project Foundation & Architecture (COMPLETED)

  1. Project Setup & Architecture Planning ✓
  - Monorepo Structure: Turborepo for efficient monorepo management
  - Package Management: pnpm for faster installs and better disk usage
  - TypeScript: Full type safety across frontend and backend
  - Modern Tooling: ESLint, Prettier, Git hooks

  2. Next.js Frontend Initialization ✓
  - App Router: Next.js 15 App Router for better performance
  - Tailwind CSS: For responsive, utility-first styling
  - Shadcn/ui: Modern component library for professional UI
  - Framer Motion: Smooth animations and transitions
  - React Hook Form + Zod: Type-safe form validation

  3. NestJS Backend Setup ✓
  - Modular Architecture: Feature-based modules (websites, sections)
  - Dependency Injection: Proper service layer architecture
  - Validation Pipes: Class-validator with DTO pattern
  - Swagger/OpenAPI: Auto-generated API documentation

  Phase 2: Database & Data Layer (COMPLETED)

  4. MongoDB Configuration ✓
  - Prisma ORM: Type-safe database operations
  - Replica Set: Transaction support enabled
  - Connection Pooling: Optimized connection management

  5. Enhanced Database Schema for AI Chat History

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

  model Section {
    id        String      @id @default(auto()) @map("_id") @db.ObjectId
    title     String
    content   String
    type      SectionType
    order     Int
    websiteId String      @db.ObjectId
    website   Website     @relation(fields: [websiteId], references: [id])
    metadata  Json?       // Store AI-generated metadata
    version   Int         @default(1) // Track versions
    createdAt DateTime    @default(now())
    updatedAt DateTime    @updatedAt
  }

  model Chat {
    id        String   @id @default(auto()) @map("_id") @db.ObjectId
    websiteId String   @db.ObjectId
    website   Website  @relation(fields: [websiteId], references: [id])
    role      String   // 'user' or 'assistant'
    content   String
    metadata  Json?    // Store model info, tokens, etc
    createdAt DateTime @default(now())
  }

  Phase 3: Puter.js AI Integration (NEW - FOR SONNET TO IMPLEMENT)

  6. Puter.js SDK Integration
  - Install and configure Puter.js SDK in frontend
  - Set up authentication for Puter services
  - Configure AI model preferences (GPT-4.1-nano for quick drafts, Claude for refinement)

  7. AI-Powered Website Generation Flow
  ```typescript
  // Frontend: WebsiteForm component enhancement
  const generateWebsite = async (idea: string) => {
    // Step 1: Use Puter.ai.chat() for initial draft generation
    const draft = await puter.ai.chat(
      `Generate a website structure for: ${idea}. 
       Return JSON with sections: hero, features, about, etc.`,
      { model: 'gpt-4.1-nano' }
    );
    
    // Step 2: Parse and display preview immediately
    const sections = parseDraftResponse(draft);
    setPreviewSections(sections);
    
    // Step 3: Save to MongoDB with status 'DRAFT'
    const website = await saveWebsite(idea, sections, 'DRAFT');
    
    // Step 4: Enable chat interface for refinement
    enableChatMode(website.id);
  };
  ```

  8. Interactive Chat Interface Component
  ```typescript
  // New component: WebsiteChat.tsx
  interface WebsiteChatProps {
    websiteId: string;
    sections: Section[];
    onSectionUpdate: (sections: Section[]) => void;
  }

  const WebsiteChat = ({ websiteId, sections, onSectionUpdate }) => {
    // Chat interface for section refinement
    const refineSection = async (userMessage: string) => {
      // Use Puter.ai.chat with conversation context
      const response = await puter.ai.chat([
        { role: 'system', content: 'You are a website designer...' },
        { role: 'user', content: userMessage },
        { role: 'assistant', content: JSON.stringify(sections) }
      ], { model: 'claude-sonnet-4', stream: true });
      
      // Update sections in real-time
      for await (const part of response) {
        updatePreview(part);
      }
      
      // Auto-save to MongoDB after each refinement
      await autoSaveWebsite(websiteId, sections);
    };
  };
  ```

  9. Previous Websites Gallery
  ```typescript
  // New component: WebsiteGallery.tsx
  const WebsiteGallery = () => {
    // Display all previous website ideas
    const websites = useQuery(['websites'], fetchAllWebsites);
    
    return (
      <div className="grid grid-cols-3 gap-4">
        {websites.map(site => (
          <WebsiteCard 
            key={site.id}
            website={site}
            onClick={() => expandWebsite(site.id)}
          />
        ))}
      </div>
    );
  };
  ```

  10. Enhanced Backend API Endpoints
  ```typescript
  // websites.controller.ts additions
  @Post(':id/chat')
  async addChatMessage(@Param('id') id: string, @Body() dto: ChatMessageDto) {
    // Save chat history to MongoDB
    return this.websitesService.addChatMessage(id, dto);
  }

  @Get(':id/chat')
  async getChatHistory(@Param('id') id: string) {
    // Retrieve full conversation history
    return this.websitesService.getChatHistory(id);
  }

  @Patch(':id/sections')
  async updateSections(@Param('id') id: string, @Body() sections: Section[]) {
    // Update sections with version tracking
    return this.websitesService.updateSections(id, sections);
  }
  ```

  Phase 4: User Experience Enhancements (FOR SONNET TO IMPLEMENT)

  11. Real-time Preview with Live Updates
  - WebSocket connection for live preview updates
  - Markdown rendering for section content
  - Syntax highlighting for code sections
  - Export options (HTML, Markdown, JSON)

  12. AI Model Selection Interface
  ```typescript
  const ModelSelector = () => {
    const models = [
      { id: 'gpt-4.1-nano', name: 'Fast Draft', speed: 'instant' },
      { id: 'claude-sonnet-4', name: 'Quality Refinement', speed: 'slower' },
      { id: 'gpt-4o', name: 'Balanced', speed: 'medium' }
    ];
    
    return (
      <Select onValueChange={setSelectedModel}>
        {models.map(model => (
          <SelectItem key={model.id} value={model.id}>
            {model.name} ({model.speed})
          </SelectItem>
        ))}
      </Select>
    );
  };
  ```

  13. Auto-Save with Optimistic Updates
  - Debounced auto-save every 5 seconds during chat
  - Optimistic UI updates for instant feedback
  - Conflict resolution for concurrent edits
  - Version history with rollback capability

  Phase 5: Complete User Flow (FOR SONNET TO IMPLEMENT)

  14. User Journey Implementation
  
  a) Initial Website Creation:
     1. User enters website idea
     2. Puter.ai generates quick draft (GPT-4.1-nano)
     3. Preview shows immediately
     4. Save to MongoDB with chat history

  b) Website Refinement:
     1. User clicks on previous website from gallery
     2. Website expands with chat interface
     3. User chats with AI to refine sections
     4. Each message updates preview in real-time
     5. Auto-save preserves all changes

  c) Export and Share:
     1. Export website as HTML/Markdown
     2. Share link generation
     3. Version history browsing
     4. Rollback to previous versions

  Phase 6: Technical Implementation Details (FOR SONNET TO IMPLEMENT)

  15. Frontend File Structure
  ```
  apps/frontend/src/
  ├── components/
  │   ├── website-form.tsx (enhanced with Puter.js)
  │   ├── website-chat.tsx (NEW)
  │   ├── website-gallery.tsx (NEW)
  │   ├── website-preview.tsx (enhanced)
  │   ├── model-selector.tsx (NEW)
  │   └── ui/ (existing shadcn components)
  ├── hooks/
  │   ├── use-puter-ai.ts (NEW)
  │   ├── use-auto-save.ts (NEW)
  │   └── use-websites.ts (enhanced)
  ├── lib/
  │   ├── puter-config.ts (NEW)
  │   └── api.ts (enhanced)
  └── app/
      ├── page.tsx (show gallery + form)
      └── website/[id]/page.tsx (NEW - chat interface)
  ```

  16. State Management Updates
  ```typescript
  // zustand store for chat state
  interface ChatStore {
    messages: ChatMessage[];
    currentWebsite: Website | null;
    isGenerating: boolean;
    selectedModel: string;
    addMessage: (message: ChatMessage) => void;
    updateSections: (sections: Section[]) => void;
    setModel: (model: string) => void;
  }
  ```

  17. Environment Variables
  ```env
  # Frontend
  NEXT_PUBLIC_PUTER_APP_ID=your_app_id
  NEXT_PUBLIC_API_URL=http://localhost:3001
  
  # Backend  
  DATABASE_URL=mongodb://mongodb:27017/website-generator?replicaSet=rs0
  FRONTEND_URL=http://localhost:3000
  ```

  Phase 7: Docker & Deployment Updates (COMPLETED BASICS)

  18. Docker Configuration ✓
  - MongoDB with replica set for transactions
  - Backend with Prisma and NestJS
  - Frontend with Next.js and Puter.js
  - Development and production configurations

  Key Implementation Tasks for Sonnet:

  PRIORITY 1 - Core Puter.js Integration:
  [ ] Install Puter.js SDK in frontend (`npm install @puter/js-sdk`)
  [ ] Add Puter.js script tag to layout.tsx
  [ ] Create puter-config.ts for SDK initialization
  [ ] Implement use-puter-ai.ts hook for AI interactions

  PRIORITY 2 - Database Schema Updates:
  [ ] Add Chat model to Prisma schema
  [ ] Update Website model with chat relation
  [ ] Add version field to Section model
  [ ] Run Prisma migrations

  PRIORITY 3 - New Components:
  [ ] Create WebsiteChat component with message interface
  [ ] Build WebsiteGallery for previous websites
  [ ] Add ModelSelector for AI model choice
  [ ] Enhance WebsitePreview with live updates

  PRIORITY 4 - Backend API Extensions:
  [ ] Add chat endpoints (POST/GET /websites/:id/chat)
  [ ] Implement section update with versioning
  [ ] Add WebSocket support for real-time updates
  [ ] Create export endpoints

  PRIORITY 5 - User Experience:
  [ ] Implement auto-save with debouncing
  [ ] Add loading states and error handling
  [ ] Create smooth transitions between states
  [ ] Add export functionality

  Testing Requirements:
  - Test AI generation with different models
  - Verify auto-save functionality
  - Test chat history persistence
  - Validate real-time preview updates
  - Check export formats

  Success Metrics:
  - User can generate website in < 2 seconds with GPT-4.1-nano
  - Chat refinement updates preview in real-time
  - All conversations saved and retrievable
  - Previous websites accessible from gallery
  - Smooth UX with no data loss