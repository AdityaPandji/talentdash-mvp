# TalentDash

TalentDash is a production-quality MVP for salary intelligence inspired by Levels.fyi and AmbitionBox. It focuses only on the core compensation browsing, company salary intelligence, and record comparison workflows.

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL, Neon compatible
- React Server Components by default
- ESLint and Prettier

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env`:

   ```bash
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

3. Generate Prisma Client and run migrations:

   ```bash
   npx prisma migrate dev --name init
   ```

4. Seed realistic salary data:

   ```bash
   npm run prisma:seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string. Neon pooled or direct URLs both work; use SSL for hosted databases.
- `NEXT_PUBLIC_SITE_URL`: Public base URL used for metadata, canonical URLs, and OpenGraph metadata.

## API Routes

- `POST /api/ingest-salary`: validates input, normalizes company names, computes total compensation server-side, and rejects duplicate submissions within 48 hours.
- `GET /api/salaries`: paginated salary search with company, role, level, location, currency, sorting, and a maximum page size of 100.
- `GET /api/companies/[slug]`: company metadata, salary records, median total compensation, and level distribution.
- `GET /api/compare?s1=...&s2=...`: two records plus normalized INR compensation deltas.

## Architecture Decisions

- Server Components are the default. Filtering, sorting, pagination, currency display, and comparison state are driven by URL query params to keep client JavaScript minimal.
- Prisma models use the snake_case field names specified in the product brief and keep indexes close to the main read paths.
- Ingest never trusts client-provided `total_compensation`; it computes base, bonus, and stock on the server.
- Company matching uses a normalized name field and slug generation to keep imported or submitted company names consistent.
- Cross-currency comparisons and company summaries normalize values to INR before calculating deltas, medians, minimums, and maximums.

## Excluded By Design

Authentication, AI integrations, community, reviews, interviews, and jobs are intentionally omitted to keep the MVP focused on salary intelligence.
