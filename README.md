# ClickUp Task Dashboard

Internal dashboard for cross-client task visibility on top of ClickUp's CSV export. Built per Phloing's PRD for a small bookkeeping firm: 4 views (master list, week, clients, employees) plus CSV import.

**Stack:** Next.js 14 (App Router) · Supabase Postgres · Tailwind · TanStack Table · papaparse · date-fns.

## First-time setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free-tier project.
2. Once it's provisioned, open **Project Settings → API** and copy:
   - `Project URL`
   - `anon` (public) key
   - `service_role` (secret) key — keep this off the client.

### 2. Set environment variables

```bash
cp .env.example .env.local
# Then edit .env.local with the three values above.
```

### 3. Apply the schema

In Supabase, open **SQL Editor → New query** and paste the contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). Run it. You should see the `tasks` and `task_assignees` tables under **Database → Tables**.

### 4. Install + seed

```bash
npm install
npm run seed     # imports ~/Downloads/9016427028HNBCAIOE.csv (override with SEED_CSV_PATH)
```

Expected output: ~2,306 tasks upserted, 0 errors.

### 5. Run

```bash
npm run dev
# → http://localhost:3000
```

## Routes

| Route | Purpose |
|---|---|
| `/tasks` | Master task list with filter sidebar + CSV export |
| `/week` | Mon–Sun grid of tasks due this week + overdue strip |
| `/clients` | Per-client cards: total, % complete, open, overdue, due-this-week |
| `/employees` | Side-by-side workload split for Moushumi & Shabana with shared-task tags |
| `/import` | Upload a fresh ClickUp CSV |

## Refreshing data

Either re-run `npm run seed` after replacing the CSV at `SEED_CSV_PATH`, or visit `/import` and upload through the UI. Both paths use the same normalize/upsert pipeline ([src/lib/csv/import.ts](src/lib/csv/import.ts)). Existing rows update in place; old tasks are kept for history.

## Deployment

Push to GitHub and deploy via Vercel. Set the same three env vars in **Vercel → Project → Settings → Environment Variables**. The free Hobby tier is sufficient at this scale.

## Out of scope (per agreed v1)

- Auth — anyone with the URL can view. Add Supabase magic link before exposing publicly.
- Multi-tenancy / SaaS — see PRD §05 upgrade path.
- Time-tracking / capacity planning — `time_estimated` is captured but not visualized.
