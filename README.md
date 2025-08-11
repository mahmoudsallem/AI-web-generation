# Website Generator - Full Stack AI Application

A modern full-stack application that generates website sections from user ideas using AI-powered content generation. Built with Next.js, NestJS, MongoDB, and enhanced with modern developer tools.

## 🚀 Features

- **AI-Powered Generation**: Transform website ideas into professional sections
- **Real-time Preview**: See generated sections instantly with beautiful UI
- **Modern Architecture**: Monorepo setup with Turborepo and pnpm
- **Type Safety**: End-to-end TypeScript implementation
- **Responsive Design**: Beautiful UI with Tailwind CSS and shadcn/ui
- **Advanced State Management**: TanStack Query for server state
- **Form Validation**: React Hook Form with Zod validation
- **Database Integration**: MongoDB with Prisma ORM
- **API Documentation**: Auto-generated Swagger docs

## 🏗️ Architecture

### Frontend (Next.js 15)
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack Query + Zustand
- **Forms**: React Hook Form with Zod validation
- **Animations**: Framer Motion
- **TypeScript**: Strict mode enabled

### Backend (NestJS)
- **Framework**: NestJS with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Validation**: Class-validator with DTO pattern
- **API Docs**: Swagger/OpenAPI
- **Security**: Helmet, CORS, Rate limiting

### Database Schema
```prisma
model Website {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  idea        String
  status      Status    @default(GENERATING)
  sections    Section[]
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
}
```

## 🛠️ Setup & Development

### Quick Start with Docker (Recommended)

The easiest way to run the entire application:

#### Prerequisites
- Docker and Docker Compose
- Git

#### 🚀 One-Click Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd website-generator
```

2. **Start with Docker**
```bash
# Windows
docker-start.bat

# Linux/Mac
./docker-start.sh

# Or manually
docker-compose up --build -d
```

This will start:
- 🌐 **Frontend**: http://localhost:3000
- 🔧 **Backend API**: http://localhost:3001
- 📚 **API Documentation**: http://localhost:3001/api/docs
- 🗄️ **MongoDB**: mongodb://admin:password123@localhost:27017/website-generator

#### Docker Commands
```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up --build -d

# Development mode (with hot reload)
docker-compose -f docker-compose.dev.yml up -d
```

---

### Manual Setup (Alternative)

If you prefer to run without Docker:

#### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- pnpm package manager

#### Installation

1. **Clone and install**
```bash
git clone <repository-url>
cd website-generator
pnpm install
```

2. **Set up environment variables**

Frontend (`.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Backend (`.env`):
```env
DATABASE_URL="mongodb://admin:password123@localhost:27017/website-generator?authSource=admin"
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

3. **Set up the database**
```bash
cd apps/backend
pnpm db:push
```

4. **Start development servers**
```bash
# From root directory
pnpm dev
```

## 📁 Project Structure

```
├── apps/
│   ├── frontend/          # Next.js application
│   │   ├── src/
│   │   │   ├── app/       # App Router pages
│   │   │   ├── components/# React components
│   │   │   ├── hooks/     # Custom hooks
│   │   │   ├── lib/       # Utilities and configurations
│   │   │   └── types/     # TypeScript types
│   │   └── package.json
│   └── backend/           # NestJS API
│       ├── src/
│       │   ├── websites/  # Website module
│       │   ├── sections/  # Section module
│       │   └── common/    # Shared utilities
│       ├── prisma/        # Database schema
│       └── package.json
├── packages/              # Shared packages (future)
├── tools/                 # Development tools
├── turbo.json            # Turborepo configuration
└── package.json          # Root package.json
```

## 🔧 Available Scripts

### Root Level
```bash
pnpm dev          # Start all services in development
pnpm build        # Build all applications
pnpm lint         # Run ESLint on all projects
pnpm type-check   # Run TypeScript checks
pnpm clean        # Clean build artifacts
```

### Backend Specific
```bash
cd apps/backend
pnpm db:push      # Push schema to database
pnpm db:studio    # Open Prisma Studio
pnpm db:generate  # Generate Prisma client
```

## 🎨 UI Components

Built with **shadcn/ui** components:
- Form components with validation
- Button variants and states
- Card layouts for content
- Input components with accessibility
- Loading states and animations

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Server-side validation with class-validator
- **CORS Protection**: Configured for frontend-backend communication
- **Helmet**: Security headers for API endpoints
- **Type Safety**: End-to-end TypeScript implementation

## 🚀 Deployment

### Frontend (Vercel)
```bash
# Build and deploy frontend
cd apps/frontend
vercel --prod
```

### Backend (Railway/Render)
```bash
# Build backend
cd apps/backend
pnpm build

# Set environment variables:
# DATABASE_URL=<mongodb-atlas-url>
# NODE_ENV=production
# FRONTEND_URL=<frontend-url>
```

### Database (MongoDB Atlas)
Update `DATABASE_URL` in production environment variables to point to MongoDB Atlas.

## 🧪 Testing

```bash
# Run tests (when implemented)
pnpm test

# Run E2E tests
pnpm test:e2e
```

## 📈 Performance Optimizations

- **Server Components**: Leverage Next.js 14 RSC
- **Code Splitting**: Dynamic imports for better loading
- **Image Optimization**: Next.js Image component
- **Database Indexing**: Optimized queries with Prisma
- **Caching**: TanStack Query for client-side caching

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js** - React framework
- **NestJS** - Node.js framework
- **MongoDB** - Database
- **Prisma** - ORM
- **shadcn/ui** - UI components
- **TanStack Query** - Server state management
- **Tailwind CSS** - Styling framework"# AI-webGenerator" 
# AI-web-generation
