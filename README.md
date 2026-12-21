# LoyalLP Cloud

Modern Minecraft hosting panel. This repository is a **Turborepo** monorepo.

## Structure

```text
apps/web          Next.js 15 + React 19 + Tailwind CSS (panel UI)
packages/ui       Shared UI helpers
packages/config   Shared TypeScript base config + Tailwind preset
packages/types    Shared TypeScript types
docs/             Documentation and roadmap
scripts/          Helper scripts
legacy/           Original prototype (kept for reference, not part of the build)
```

## Getting started

```bash
# 1. Start PostgreSQL (needs Docker)
docker compose up -d

# 2. Configure environment
cp apps/web/.env.example apps/web/.env
#    then set AUTH_SECRET (openssl rand -base64 32)

# 3. Install and create the database tables
npm install
npm run db:migrate -w web -- --name init

# 4. Run
npm run dev        # http://localhost:3000
```

Other commands: `npm run build`, `npm run typecheck`, `npm run db:studio -w web`.

The first account you register becomes the administrator.

## Stack (Phase 2)

PostgreSQL + Prisma, Auth.js v5 (credentials, JWT sessions), Next.js API routes, bcrypt password hashing, zod validation.

## Pages

| Route         | Description                                             |
| ------------- | ------------------------------------------------------- |
| `/`           | Home: logo, Get Started, Login                          |
| `/login`      | Email, password, remember me, forgot password (not yet) |
| `/register`   | Username, email, password, confirm password             |
| `/dashboard`  | Protected. Sidebar, topbar, stat cards (mock data)      |

API: `POST /api/register`, `/api/auth/*` (Auth.js).

Theme: blue `#2563EB`, dark navy background, glass cards, dark/light mode, mobile + desktop responsive.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).
