import type { Node } from "@prisma/client";

type NodeAddress = Pick<Node, "scheme" | "fqdn" | "port">;
type NodeAuth = NodeAddress & Pick<Node, "token">;

export class WingsError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function nodeBaseUrl(node: NodeAddress): string {
  return `${node.scheme}://${node.fqdn}:${node.port}`;
}

export function nodeWsUrl(node: NodeAddress): string {
  const scheme = node.scheme === "https" ? "wss" : "ws";
  return `${scheme}://${node.fqdn}:${node.port}`;
}

type WingsInit = Omit<RequestInit, "signal"> & { timeoutMs?: number };

/** Low-level request to a node. Throws WingsError(502) if the node is unreachable. */
export async function wingsFetch(
  node: NodeAuth,
  path: string,
  init: WingsInit = {},
): Promise<Response> {
  const { timeoutMs = 15_000, headers, ...rest } = init;

  try {
    return await fetch(`${nodeBaseUrl(node)}${path}`, {
      ...rest,
      headers: { ...headers, Authorization: `Bearer ${node.token}` },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch {
    throw new WingsError(502, `Cannot reach node ${node.fqdn}:${node.port}.`);
  }
}

/** JSON request to a node. Non-2xx responses become WingsError with Wings' message. */
export async function wingsJson<T = unknown>(
  node: NodeAuth,
  path: string,
  init: WingsInit & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = init;

  const res = await wingsFetch(node, path, {
    ...rest,
    headers: {
      ...headers,
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  const data = (await res.json().catch(() => null)) as
    | (T & { error?: string })
    | null;

  if (!res.ok) {
    throw new WingsError(res.status, data?.error ?? `Node returned ${res.status}.`);
  }

  return data as T;
}
