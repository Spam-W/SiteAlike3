# SiteAlike

A tag-based website discovery platform with Danbooru-style search. Find similar websites by choosing tags that describe the content, style, and technology you're looking for.

## Features

- 🏷️ **Danbooru-style tagging** - Search with AND, OR, exclusions, and wildcards
- 🖼️ **Visual browsing** - Site cards with screenshots
- 🔍 **Smart autocomplete** - Tag suggestions as you type
- 🚫 **Blacklist support** - Hide unwanted content
- 💾 **Saved searches** - Quick access to favorite queries
- 👤 **User accounts** - Powered by AWS Cognito
- ⚡ **Serverless** - Cost-effective AWS Lambda backend

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js 20, Serverless Framework, Lambda |
| Database | PostgreSQL 15 (AWS RDS) |
| Auth | AWS Cognito |
| Storage | AWS S3 + CloudFront |
| Screenshots | Puppeteer + @sparticuz/chromium |

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- AWS CLI (configured for deployment)

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd SiteAlike3
npm install
```

### 2. Setup environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Start local services

```bash
npm run docker:up
```

This starts:
- PostgreSQL on port 5432
- LocalStack (S3, SQS) on port 4566

### 4. Run migrations and seed data

```bash
npm run db:migrate
npm run db:seed
```

### 5. Start development servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Project Structure

```
SiteAlike3/
├── frontend/          # React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── store/
│   └── package.json
├── backend/           # Serverless Lambda functions
│   ├── src/
│   │   ├── handlers/
│   │   ├── services/
│   │   └── utils/
│   ├── serverless.yml
│   └── package.json
├── shared/            # Shared TypeScript types
├── scripts/           # Database migrations & seeds
├── docker-compose.yml
└── package.json
```

## Search Syntax

| Syntax | Meaning | Example |
|--------|---------|---------|
| `tag1 tag2` | AND - both required | `react responsive` |
| `-tag` | Exclude tag | `react -wordpress` |
| `~tag1 ~tag2` | OR - any of these | `~react ~vue ~angular` |
| `tag*` | Wildcard | `dark*` matches `dark-theme`, `dark-mode` |
| `rating:safe` | Meta filter | `react rating:safe` |

## Deployment

### Backend

```bash
cd backend
npm run deploy -- --stage production
```

### Frontend

```bash
cd frontend
npm run build
# Deploy dist/ to S3 bucket
```

## Testing

```bash
# All tests
npm test

# With coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## License

MIT
