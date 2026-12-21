import type { Node, Server } from "@prisma/client";
import type { NodeSummary, PowerState, ServerSummary, ServerType } from "@loyallp/types";
import { prisma } from "./db";
import { wingsJson } from "./wings";

export const FIRST_PORT = 25565;
export const LAST_PORT = 25999;

type ServerWithNode = Server & { node: Node };

/** Live state from the node; "unknown" if the node cannot be reached. */
export async function fetchState(server: ServerWithNode): Promise<PowerState> {
  try {
    const data = await wingsJson<{ state: PowerState }>(
      server.node,
      `/api/servers/${server.id}/state`,
      { timeoutMs: 4000 },
    );
    return data.state;
  } catch {
    return "unknown";
  }
}

export async function toSummary(server: ServerWithNode): Promise<ServerSummary> {
  return {
    id: server.id,
    name: server.name,
    type: server.type as ServerType,
    version: server.version,
    memory: server.memory,
    cpu: server.cpu,
    port: server.port,
    nodeName: server.node.name,
    address: `${server.node.fqdn}:${server.port}`,
    state: await fetchState(server),
  };
}

/** Lowest free public port on a node. */
export async function nextFreePort(nodeId: string): Promise<number> {
  const used = new Set(
    (await prisma.server.findMany({ where: { nodeId }, select: { port: true } })).map((s) => s.port),
  );
  for (let port = FIRST_PORT; port <= LAST_PORT; port++) {
    if (!used.has(port)) return port;
  }
  throw new Error("No free ports left on this node.");
}

export async function nodeStatus(node: Node): Promise<{
  online: boolean;
  cpuPercent: number;
  memoryTotal: number;
  memoryUsed: number;
  diskTotal: number;
  diskUsed: number;
} | null> {
  try {
    const info = await wingsJson<{
      cpuPercent: number;
      memoryTotal: number;
      memoryUsed: number;
      diskTotal: number;
      diskUsed: number;
    }>(node, "/api/system", { timeoutMs: 4000 });
    return { online: true, ...info };
  } catch {
    return null;
  }
}

export async function nodeSummary(
  node: Node & { servers: Pick<Server, "memory">[] },
): Promise<NodeSummary> {
  const status = await nodeStatus(node);
  return {
    id: node.id,
    name: node.name,
    fqdn: node.fqdn,
    port: node.port,
    scheme: node.scheme as "http" | "https",
    memory: node.memory,
    allocatedMemory: node.servers.reduce((sum, s) => sum + s.memory, 0),
    serverCount: node.servers.length,
    online: status !== null,
  };
}
