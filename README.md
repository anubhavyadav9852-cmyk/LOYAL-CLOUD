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
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## Phase 1 pages (UI only)

| Route         | Description                                  |
| ------------- | -------------------------------------------- |
| `/`           | Home: logo, Get Started, Login               |
| `/login`      | Email, password, remember me, forgot password |
| `/register`   | Username, email, password, confirm password  |
| `/dashboard`  | Sidebar, topbar, stat cards (mock data)      |

Theme: blue `#2563EB`, dark navy background, glass cards, dark/light mode, mobile + desktop responsive.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).
