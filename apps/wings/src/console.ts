import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";
import { WebSocketServer, type WebSocket } from "ws";
import { config } from "./config.js";
import { containerName, docker } from "./docker.js";
import { verifyJwt } from "./security.js";
import { assertValidId } from "./storage.js";

const MAX_COMMAND_LENGTH = 1000;

function send(ws: WebSocket, type: string, data: string): void {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify({ type, data }));
}

/**
 * WebSocket console at /ws/console?token=<JWT>.
 * The token is created by the panel (signed with the node token) and is only valid for one server.
 */
export function attachConsole(server: Server): void {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 8 * 1024 });

  server.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    const url = new URL(req.url ?? "/", "http://localhost");

    if (url.pathname !== "/ws/console") {
      socket.destroy();
      return;
    }

    const payload = verifyJwt(url.searchParams.get("token") ?? "", config.token);
    const sid = typeof payload?.sid === "string" ? payload.sid : null;

    if (!payload || payload.scope !== "console" || !sid) {
      socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }

    try {
      assertValidId(sid);
    } catch {
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => void handleConnection(ws, sid));
  });
}

async function handleConnection(ws: WebSocket, id: string): Promise<void> {
  const container = docker.getContainer(containerName(id));
  let logs: NodeJS.ReadableStream | null = null;
  let input: NodeJS.WritableStream | null = null;

  const cleanup = () => {
    (logs as { destroy?: () => void } | null)?.destroy?.();
    (input as { destroy?: () => void } | null)?.destroy?.();
    logs = null;
    input = null;
  };

  ws.on("close", cleanup);
  ws.on("error", cleanup);

  try {
    const info = await container.inspect();

    logs = (await container.logs({
      follow: true,
      stdout: true,
      stderr: true,
      tail: 200,
    })) as unknown as NodeJS.ReadableStream;

    // Containers use a TTY, so the log stream is plain text (not multiplexed).
    logs.on("data", (chunk: Buffer) => send(ws, "log", chunk.toString("utf8")));
    logs.on("end", () => send(ws, "status", "closed"));

    if (info.State.Running) {
      input = (await container.attach({
        stream: true,
        stdin: true,
        stdout: false,
        stderr: false,
        hijack: true,
      })) as unknown as NodeJS.WritableStream;
    }

    send(ws, "status", info.State.Running ? "connected" : "offline");
  } catch {
    send(ws, "error", "Server container not found.");
    ws.close();
    return;
  }

  ws.on("message", async (raw) => {
    let msg: { type?: unknown; data?: unknown };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type !== "command" || typeof msg.data !== "string") return;

    // One command per line; no embedded newlines.
    const command = msg.data.replace(/[\r\n]+/g, " ").slice(0, MAX_COMMAND_LENGTH).trim();
    if (!command) return;

    try {
      if (!input) {
        // The server may have been started after the socket opened.
        const info = await container.inspect();
        if (!info.State.Running) {
          send(ws, "error", "Server is offline.");
          return;
        }
        input = (await container.attach({
          stream: true,
          stdin: true,
          stdout: false,
          stderr: false,
          hijack: true,
        })) as unknown as NodeJS.WritableStream;
      }
      input.write(`${command}\n`);
    } catch {
      input = null;
      send(ws, "error", "Could not send the command.");
    }
  });
}
