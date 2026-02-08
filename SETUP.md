# Setup Guide - Card Benefits Optimizer

This guide will help you get the application running locally.

## Phase 1 Complete! ✅

We've successfully built:
- ✅ Monorepo structure with backend and frontend
- ✅ PostgreSQL + Redis infrastructure (Docker)
- ✅ Express API server with TypeScript
- ✅ Prisma ORM with complete database schema
- ✅ Google OAuth 2.0 authentication
- ✅ React frontend with Vite, TypeScript, and Tailwind CSS
- ✅ Session management and secure token encryption
- ✅ API routes for auth, cards, opportunities, and Gmail
- ✅ Landing page with login
- ✅ Dashboard page

## Prerequisites

Make sure you have these installed:
- **Node.js 20+**: [Download](https://nodejs.org/)
- **pnpm 8+**: Install with `npm install -g pnpm`
- **Docker Desktop**: [Download](https://www.docker.com/products/docker-desktop/)

## Step 1: Install Dependencies

Navigate to the project directory and install all dependencies:

```bash
cd card-benefits-optimizer
pnpm install
```

This will install dependencies for both backend and frontend packages.

## Step 2: Set Up Google OAuth Credentials

You need to create OAuth credentials in Google Cloud Console:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client ID"
   - Application type: "Web application"
   - Name: "Card Benefits Optimizer"
   - Authorized redirect URIs: `http://localhost:3001/auth/google/callback`
   - Click "Create"
5. Copy the Client ID and Client Secret

## Step 3: Generate Encryption Key

Generate a secure encryption key for storing OAuth tokens:

```bash
openssl rand -hex 32
```

Copy the output (64 hex characters).

## Step 4: Configure Environment Variables

### Backend Environment

Create the backend `.env` file:

```bash
cp packages/backend/.env.example packages/backend/.env
```

Edit `packages/backend/.env` and add your credentials:

```env
# Application
NODE_ENV=development
API_PORT=3001
FRONTEND_URL=http://localhost:5173

# Database (matches docker-compose.yml)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/card_benefits_dev

# Redis
REDIS_URL=redis://localhost:6379

# Encryption (paste the key from step 3)
ENCRYPTION_KEY=<your_64_character_hex_string>

# Google OAuth (from step 2)
GOOGLE_CLIENT_ID=<your_google_client_id>
GOOGLE_CLIENT_SECRET=<your_google_client_secret>
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback

# Claude API (optional for Phase 1, required later)
ANTHROPIC_API_KEY=<your_api_key_when_ready>

# Session
SESSION_SECRET=<random_string_here>
```

**Generate a session secret:**
```bash
openssl rand -base64 32
```

### Frontend Environment

Create the frontend `.env` file:

```bash
cp packages/frontend/.env.example packages/frontend/.env
```

The default values should work:
```env
VITE_API_URL=http://localhost:3001
```

## Step 5: Start PostgreSQL and Redis

Start the Docker containers:

```bash
docker-compose up -d
```

Verify they're running:
```bash
docker-compose ps
```

You should see both `card-benefits-postgres` and `card-benefits-redis` running.

## Step 6: Run Database Migrations

Set up the database schema using Prisma:

```bash
pnpm db:migrate
```

When prompted for a migration name, enter: `init`

This will create all the necessary tables (User, Card, EmailRecord, Opportunity, ProcessingJob).

## Step 7: Start the Development Servers

You have two options:

### Option A: Start Both Servers Simultaneously

```bash
pnpm dev
```

This will start:
- Backend API server on `http://localhost:3001`
- Frontend dev server on `http://localhost:5173`

### Option B: Start Servers Separately

Terminal 1 (Backend):
```bash
pnpm backend
```

Terminal 2 (Frontend):
```bash
pnpm frontend
```

## Step 8: Test the Application

1. Open your browser to `http://localhost:5173`
2. You should see the landing page
3. Click "Sign in with Google"
4. Complete the Google OAuth flow (you'll be asked to grant Gmail read-only access)
5. You should be redirected to the Dashboard

## Verify It's Working

### Check Backend
- Health check: `http://localhost:3001/health`
- Should return: `{"status":"ok","timestamp":"..."}`

### Check Database
View your database with Prisma Studio:
```bash
pnpm db:studio
```

This opens a web UI at `http://localhost:5555` where you can see:
- Users table (should have your user after login)
- Cards, EmailRecord, Opportunity tables (empty for now)

### Check Logs
Backend logs will show:
- Server startup
- OAuth authentication
- API requests

## What Works in Phase 1

✅ **Authentication**:
- Google OAuth sign-in
- Session management
- Protected routes

✅ **API Endpoints**:
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout
- `GET /api/cards` - List cards
- `POST /api/cards` - Add card
- `DELETE /api/cards/:id` - Remove card
- `GET /api/opportunities` - List opportunities (empty for now)
- `GET /api/gmail/status` - Get sync status

✅ **Frontend**:
- Landing page with Google sign-in
- Dashboard (basic)
- Protected routes
- User session management

## What's NOT Implemented Yet (Coming in Later Phases)

❌ Gmail email fetching (Phase 2)
❌ Email classification (Phase 3)
❌ LLM analysis (Phase 4+)
❌ Opportunity detection (Phase 4+)
❌ Card management UI (Phase 2)
❌ Email sync jobs (Phase 2)

## Troubleshooting

### "Missing required environment variable"
- Make sure all variables in `.env` are set
- Check for typos in variable names
- Ensure ENCRYPTION_KEY is exactly 64 hex characters

### "Connection refused" to PostgreSQL
- Ensure Docker containers are running: `docker-compose ps`
- Check PostgreSQL logs: `docker-compose logs postgres`
- Verify DATABASE_URL port matches docker-compose.yml (5432)

### OAuth redirect error
- Verify GOOGLE_REDIRECT_URI matches exactly in both:
  - Google Cloud Console
  - Backend `.env` file
- Must be: `http://localhost:3001/auth/google/callback`

### "Prisma Client not found"
- Run: `pnpm --filter backend db:generate`
- Then restart the backend server

### Port already in use
- Backend (3001): Kill the process using port 3001
- Frontend (5173): Kill the process using port 5173
- PostgreSQL (5432): Stop any local PostgreSQL instances

## Next Steps (Phase 2)

To continue building the MVP, the next phase will implement:
1. Gmail email fetching with OAuth tokens
2. Email sync workers (Bull queue)
3. Card management UI
4. Sync status display
5. Background job processing

Refer to the implementation plan at `~/.claude/plans/whimsical-doodling-conway.md` for details.

## Useful Commands

```bash
# Development
pnpm dev                    # Start both servers
pnpm backend                # Start backend only
pnpm frontend               # Start frontend only

# Database
pnpm db:migrate             # Run migrations
pnpm db:studio              # Open Prisma Studio
pnpm --filter backend db:generate  # Regenerate Prisma Client

# Docker
docker-compose up -d        # Start databases
docker-compose down         # Stop databases
docker-compose logs -f      # View logs
docker-compose ps           # Check status

# Build
pnpm build                  # Build both packages
```

## Support

If you run into issues:
1. Check the logs in the terminal
2. Verify all environment variables are set
3. Ensure Docker containers are running
4. Check that ports 3001, 5173, 5432, and 6379 are available

---

**Congratulations!** 🎉 Phase 1 is complete. You now have a working authentication system and basic infrastructure.
