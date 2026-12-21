# LoyalLP Cloud

Modern Minecraft hosting panel. This repository is a **Turborepo** monorepo.

## Structure

```text
apps/web          Next.js 15 + React 19 + Tailwind CSS (the panel)
apps/wings        Node daemon: Docker, console, files, plugins, backups
packages/ui       Shared UI helpers
packages/config   Shared TypeScript base config + Tailwind preset
packages/types    Shared TypeScript types
docs/             Documentation and roadmap
scripts/          Helper scripts
legacy/           Original prototype (kept for reference, not part of the build)
```

## Getting started (panel)

```bash
# 1. Start PostgreSQL (needs Docker)
docker compose up -d

# 2. Configure environment
cp apps/web/.env.example apps/web/.env
#    then set AUTH_SECRET (openssl rand -base64 32)

# 3. Install and create the database tables
npm install
npm run db:migrate -w web -- --name init   # also commit the generated apps/web/prisma/migrations

# 4. Run the panel
npm run dev        # http://localhost:3000
```

The first account you register becomes the administrator.

If you change `apps/web/prisma/schema.prisma` later, run `npm run db:migrate -w web -- --name <what-changed>`.

## Hosting servers (Wings)

1. Log in as the administrator, open **Nodes → Add node**.
2. Run the shown command on the node machine (see [docs/WINGS.md](docs/WINGS.md)).
3. Open **Servers → Create server**, pick the node, type and memory.
4. Open the server to start it, use the console, edit files, install plugins and manage backups.

Develop Wings locally with `WINGS_TOKEN=<32+ characters> npm run wings` (needs Docker).

## Features

| Area            | What it does                                                                 |
| --------------- | ---------------------------------------------------------------------------- |
| Authentication  | Register and login (Auth.js), protected dashboard, admin and user roles       |
| Nodes           | Add nodes, live online/offline status, memory allocation                      |
| Server creation | Paper, Purpur, Fabric, Forge, Vanilla, Velocity, BungeeCord; automatic ports  |
| Power and stats | Start, stop, restart, kill; live CPU, memory and uptime                       |
| Console         | Live log stream and command input over WebSocket                              |
| File manager    | Browse, edit, upload, rename, delete (confined to the server folder)          |
| Plugin manager  | Search and install plugins from Modrinth (Paper, Purpur, Velocity, BungeeCord) |
| Backup manager  | Create, restore and delete `tar.gz` backups                                    |

Users only see their own servers; administrators see all of them and manage nodes.

## Pages

| Route                      | Description                                  |
| -------------------------- | -------------------------------------------- |
| `/`                        | Home                                         |
| `/login`, `/register`      | Authentication                               |
| `/dashboard`               | Overview with live data from the nodes       |
| `/dashboard/servers`       | Server list and creation                     |
| `/dashboard/servers/[id]`  | Console, Files, Plugins, Backups, Settings   |
| `/dashboard/nodes`         | Nodes (admins manage, users view)            |
| `/dashboard/files`         | Shortcut to every server's file manager      |
| `/dashboard/settings`      | Account details                              |

## Not done yet

- Forgot password (needs email sending)
- Mod installation for Fabric and Forge servers (upload mods through the Files tab for now)
- `loyallp install` command, one-click installer, domain and TLS setup (Phase 4)

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).
