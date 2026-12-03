# Commission Portal

**Commission Portal** is a containerized, production-ready Higher Education Regulatory & Institutional Management Web Application built with Next.js 15 (App Router), TypeScript, Tailwind CSS, TanStack Table v8, Recharts, Prisma + PostgreSQL 16, Redis 7 + BullMQ, ExcelJS, and MinIO (S3).

## Tech Stack
- **Frontend & API**: Next.js 15 (App Router), TypeScript (strict), Tailwind CSS, Lucide Icons, Recharts, TanStack Table v8
- **Database & ORM**: PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`, `prisma/migrations`, `prisma/seed.ts`)
- **Async Jobs & Excel Engine**: Redis 7 + BullMQ (`src/worker/index.ts`) + ExcelJS (`src/lib/excel.ts`)
- **Object Storage**: MinIO (S3-compatible)
- **Authentication & RBAC**: NextAuth v5 (Credentials + JWT/Session) with 5 roles:
  - `DATA_OFFICER` (`officer@meridian.edu.local`)
  - `INSTITUTION_APPROVER` (`approver@meridian.edu.local`)
  - `COMMISSION_REVIEWER` (`reviewer@commissionportal.local`)
  - `FINANCE_OFFICER` (`finance@commissionportal.local`)
  - `SYSTEM_ADMIN` (`admin@commissionportal.local`)
  - Demo password for all seeded accounts: `Password123!`

## Docker-First Startup

Copy `.env.example` to `.env` if needed, then build and start the entire stack:

```bash
docker compose build --no-cache && \
docker compose up -d && \
docker image prune -f
```

## Verification & Health Checks

```bash
# Check container health
docker compose ps

# Verify app health endpoint
curl -f http://localhost:3000/api/health

# View app & worker logs
docker compose logs -f app worker
```

## Local Development & Testing

```bash
npm run typecheck
npm run lint
npm run build
npx playwright test
```
