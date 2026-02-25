# PersonOS — Professional Assessment System

A decision-grade professional and personality assessment system built with Next.js 16, TypeScript, Prisma, and PostgreSQL. Designed for elite-level career diagnostics — not self-esteem or entertainment.

## Features

- **5-Tier Assessment**: Core Motive Mapping, Risk & Uncertainty Profile, Skill Compounding, Founder & Operator Index, Blind Spot Detection
- **6 Question Types**: Likert scale, MC single, MC multi-select, forced trade-off (A vs B), ranking, and open-ended
- **Validity Checks**: Attention checks, consistency checks, contradiction traps, response time anomaly detection, straight-lining detection
- **Server-Side Scoring**: Archetypes, risk map, career alignment (5 paths), founder readiness, blind spot heatmap
- **Results Dashboard**: Executive summary, archetype classification, risk profile, career alignment, action plan, warnings
- **Export & Share**: PDF report export, shareable read-only links with configurable privacy
- **Admin Interface**: Manage assessment versions, question banks, scoring weights — no code changes needed
- **Multi-Tenant Ready**: `org_id` field on all relevant models
- **Privacy**: Users can delete all their data; share links don't expose raw answers by default
- **Auth**: Credentials-based authentication via NextAuth (Auth.js)
- **Observability**: Analytics event table, error boundaries, structured logging

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: NextAuth v5 (Auth.js) with credentials provider
- **UI**: Tailwind CSS v4 + shadcn/ui
- **Charts**: Recharts
- **Testing**: Vitest (unit) + Playwright (e2e)

## Prerequisites

- Node.js 22+
- PostgreSQL 14+
- pnpm 9+

## Setup

### 1. Clone and install

```bash
cd app
pnpm install
```

### 2. Configure environment

Copy `.env` and update the values:

```bash
# .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/person_os"
AUTH_SECRET="generate-a-random-string-at-least-32-characters"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a proper `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Set up database

```bash
# Create the database
createdb person_os

# Push the schema to the database
pnpm db:push

# Generate Prisma client
pnpm db:generate

# Seed with v1.0 assessment + admin/demo users
pnpm db:seed
```

### 4. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Default accounts (after seeding)

| Role  | Email               | Password   |
|-------|---------------------|------------|
| Admin | admin@person-os.dev | admin123!  |
| User  | user@person-os.dev  | user123!   |

## Assessment Flow

1. **Sign up / Sign in**
2. **Start assessment** — see available assessments
3. **Consent** — read and accept assessment terms
4. **Answer questions** — progress auto-saved, can resume anytime
5. **Review** — see answered/unanswered status for all questions
6. **Submit** — triggers server-side scoring
7. **View results** — dashboard with archetypes, risk map, career alignment, etc.
8. **Export** — download PDF report or create share link

## Architecture

```
src/
├── app/
│   ├── (auth)/          # Sign in, sign up pages
│   ├── (dashboard)/     # Authenticated pages (sidebar layout)
│   │   ├── assessment/  # Assessment list, take, results
│   │   ├── admin/       # Admin: assessments, questions, scoring, users
│   │   ├── results/     # Results list
│   │   └── settings/    # User settings, data deletion
│   ├── share/           # Public share page (no auth)
│   └── api/             # Auth routes, PDF export
├── components/
│   ├── assessment/      # Question renderers (Likert, MC, trade-off, etc.)
│   ├── layout/          # Sidebar, header
│   ├── results/         # Results dashboard
│   └── ui/              # shadcn/ui components
├── lib/
│   ├── actions/         # Server Actions (session, response, submit, share, admin)
│   ├── scoring/         # Scoring engine (archetypes, risk, career, founder, blind spots)
│   └── validation/      # Validity checks (attention, consistency, timing, straight-lining)
└── types/               # TypeScript types (assessment, scoring)
```

## Scoring System

All scoring runs server-side on submission. Dimension scores are normalized to 0-100.

- **Archetype**: Maps to 6 archetypes (Architect, Strategist, Builder, Analyst, Operator, Maverick)
- **Risk Map**: Risk capacity vs risk appetite with mismatch detection
- **Career Alignment**: Weighted scoring across 5 career paths with percentile ranking
- **Founder Index**: 5 sub-indices (readiness, discipline, patience, ego, velocity)
- **Blind Spots**: 6 bias dimensions with severity heatmap

## Testing

```bash
# Unit tests (scoring + validation)
pnpm test

# E2E tests (requires running app + seeded DB)
pnpm test:e2e
```

## Admin

Admins can:
- Activate/deactivate assessment versions
- Edit assessment metadata (title, description, time estimate)
- Edit questions: text, options, weights, scoring config (JSON)
- View question bank across all assessments
- View scoring dimension coverage
- View all users and their session counts

## Database Management

```bash
pnpm db:push      # Push schema changes
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed initial data
pnpm db:studio    # Open Prisma Studio (GUI)
pnpm db:reset     # Reset database (destructive)
```

## Key Design Decisions

1. **Server-side scoring only**: Sensitive scoring logic never runs in the client. Results are computed on submission and stored in the database.
2. **JSON scoring config**: Each question has a `scoringConfig` JSON field, making it easy to adjust scoring dimensions and weights via the admin UI without code changes.
3. **Multi-tenant at the data level**: `org_id` field on `User` with `Organization` model. Full org UI not built yet, but data model supports it.
4. **Upsert responses**: Each response is upserted on `(sessionId, questionId)`, enabling safe autosave without duplicates.
5. **Validity report stored with results**: The validity check runs on every submission and is persisted, making it auditable.

## Future Enhancements

- Full organization/team management UI
- Email magic link authentication
- Response percentile comparison across users
- Assessment versioning with diff/migration
- Webhook integrations for result notifications
- Real-time collaboration features
