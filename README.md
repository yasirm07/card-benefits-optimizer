# Credit Card Benefits Optimizer MVP

A web application that scans Gmail accounts to identify missed credit card benefit opportunities.

## Features

- Gmail integration with OAuth 2.0
- Support for Capital One Venture X and AMEX Gold cards
- Identifies 3 opportunity types:
  - Flight delay protection
  - Dining optimization
  - Travel points optimization
- LLM-based email analysis using Claude 3.5 Sonnet
- Privacy-first design (metadata only, no full email storage)

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL 15+ with Prisma ORM
- **Queue**: Bull (Redis-backed)
- **AI**: Claude 3.5 Sonnet

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose (for local development)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your credentials:
   - Google OAuth credentials (from Google Cloud Console)
   - Anthropic API key (from Anthropic Console)
   - Generate encryption key: `openssl rand -hex 32`

5. Start local database and Redis:
   ```bash
   docker-compose up -d
   ```

6. Run database migrations:
   ```bash
   pnpm db:migrate
   ```

7. Start development servers:
   ```bash
   pnpm dev
   ```

   Or separately:
   ```bash
   pnpm backend  # API server on http://localhost:3001
   pnpm frontend # Frontend on http://localhost:5173
   ```

## Project Structure

```
card-benefits-optimizer/
├── packages/
│   ├── backend/          # Express API server
│   │   ├── prisma/      # Database schema & migrations
│   │   ├── src/
│   │   │   ├── routes/  # API routes
│   │   │   ├── services/ # Business logic
│   │   │   ├── workers/ # Background job workers
│   │   │   └── server.ts
│   │   └── package.json
│   └── frontend/         # React SPA
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── hooks/
│       │   └── lib/
│       └── package.json
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

## Development

- View Prisma Studio: `pnpm db:studio`
- Run migrations: `pnpm db:migrate`
- Build all packages: `pnpm build`

## License

MIT
