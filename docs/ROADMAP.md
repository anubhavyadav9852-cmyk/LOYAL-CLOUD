# LoyalLP Cloud Roadmap

## Phase 1: Foundation (done)
- Turborepo monorepo, Next.js, TypeScript, Tailwind CSS
- Home, Login, Register, Dashboard (UI only)
- Dark/Light mode, glass UI, responsive layout

## Phase 2: Core (done)
- Authentication: Auth.js credentials login, protected dashboard, register API
- Database: PostgreSQL + Prisma
- Backend: Next.js API routes
- Left for later: forgot password (needs email)

## Phase 3: Hosting features (current)
- Wings daemon (`apps/wings`) (done)
- Nodes (done)
- Server creation (done)
- Console (done)
- File manager (done)
- Plugin manager, Modrinth (done, plugin servers only)
- Backup manager (done)
- Installer: Wings via `docker-compose.wings.yml` (done); fully automatic install is Phase 4
- Left for later: Fabric/Forge mod manager, scheduled backups, resource graphs, Wings behind TLS

## Phase 4: Deployment
- `loyallp install` command
- One-click Installer
- Domain Setup (TLS, reverse proxy)
- Docker Support (panel image + compose)
- VPS Auto Setup
