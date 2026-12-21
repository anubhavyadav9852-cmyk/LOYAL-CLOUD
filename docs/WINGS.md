# Wings (node daemon)

Wings runs on every node (a VPS or dedicated machine). It creates and controls the Minecraft Docker containers, serves files, backups and the live console. The panel talks to it over HTTP using a secret **node token**.

## Requirements

- Docker installed and running on the node
- Linux (Ubuntu or Debian recommended)
- The Wings port (default `8080`) reachable from the panel; game ports `25565-25999` reachable by players

## Install

1. In the panel, open **Nodes → Add node** (admin only) and fill in the node's address. The panel shows a token once and the exact command to run.
2. On the node machine, inside a checkout of this repository:

```bash
WINGS_TOKEN=<token from the panel> docker compose -f docker-compose.wings.yml up -d --build
```

3. The node turns **Online** in the panel within a few seconds. The Minecraft Docker images are downloaded in the background on first start.

## Settings (environment variables)

| Variable            | Default            | Meaning                                              |
| ------------------- | ------------------ | ---------------------------------------------------- |
| `WINGS_TOKEN`       | required (32+ chars) | Shared secret with the panel                       |
| `WINGS_PORT`        | `8080`             | HTTP and WebSocket port                              |
| `WINGS_DATA_DIR`    | `/var/lib/loyallp` | Server files, backups and metadata                   |
| `WINGS_MAX_BACKUPS` | `10`               | Backups kept per server                              |
| `WINGS_SERVER_UID/GID` | `1000`          | Owner of server files (matches the Minecraft image)  |

## How it works

- Each server is a container `loyallp-<id>` from `itzg/minecraft-server` (or `itzg/mc-proxy` for Velocity and BungeeCord), with its folder bind-mounted at `/data`.
- Memory limit is the server's memory plus 512 MB of JVM overhead.
- Changing settings recreates the container (server files are kept) and requires the server to be stopped.
- Backups are `tar.gz` archives of the server folder. Restore needs the server stopped and extracts to a temporary folder first, so a broken archive never destroys current files.

## Security notes

- Every request needs `Authorization: Bearer <WINGS_TOKEN>` (compared in constant time). Treat the token like a password; anyone with it controls every server on the node.
- File paths are confined to the server's folder, including against `..` and symlinks. Wings never follows a symlink out of it.
- Plugins can only be downloaded from `cdn.modrinth.com` over https (redirects are refused).
- The console WebSocket uses a 5-minute token that the panel signs with the node token and that is valid for a single server.
- Wings needs access to the Docker socket, which is equivalent to root on that machine. Run it only on machines dedicated to hosting.
- Wings speaks plain HTTP. When the panel is served over https, put Wings behind https as well (a reverse proxy such as Caddy or Nginx), otherwise browsers block the console WebSocket. Domain and TLS setup will be automated in Phase 4.
- The node token is stored in the panel database in plain text because the panel must send it to Wings. Protect database backups accordingly.
