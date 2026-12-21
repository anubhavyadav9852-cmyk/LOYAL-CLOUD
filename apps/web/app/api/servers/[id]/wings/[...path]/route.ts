import { requireServer, route, ApiError } from "../../../../../../lib/api";
import { wingsFetch } from "../../../../../../lib/wings";

type Ctx = { params: Promise<{ id: string; path: string[] }> };

/**
 * Only these Wings endpoints (and methods) can be reached through the panel.
 * Everything else, including server creation/deletion, goes through dedicated routes.
 */
const ALLOWED: { pattern: RegExp; methods: string[] }[] = [
  { pattern: /^state$/, methods: ["GET"] },
  { pattern: /^stats$/, methods: ["GET"] },
  { pattern: /^power$/, methods: ["POST"] },
  { pattern: /^files$/, methods: ["GET"] },
  { pattern: /^files\/content$/, methods: ["GET", "PUT"] },
  { pattern: /^files\/(mkdir|delete|rename)$/, methods: ["POST"] },
  { pattern: /^plugins$/, methods: ["GET", "DELETE"] },
  { pattern: /^backups$/, methods: ["GET", "POST", "DELETE"] },
  { pattern: /^backups\/restore$/, methods: ["POST"] },
];

const handler = route(async (request: Request, { params }: Ctx) => {
  const { id, path } = await params;
  const { server } = await requireServer(id);

  const sub = path.join("/");
  const rule = ALLOWED.find((r) => r.pattern.test(sub));
  if (!rule || !rule.methods.includes(request.method)) {
    throw new ApiError(404, "Not found.");
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("path");
  const qs = query !== null ? `?path=${encodeURIComponent(query)}` : "";

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const isUpload = sub === "files/content" && request.method === "PUT";

  const upstream = await wingsFetch(server.node, `/api/servers/${server.id}/${sub}${qs}`, {
    method: request.method,
    headers: {
      "Content-Type": request.headers.get("content-type") ?? "application/json",
    },
    body: hasBody ? request.body : undefined,
    // Uploads are streamed to the node; the Wings side enforces the size limit.
    ...(hasBody ? ({ duplex: "half" } as object) : {}),
    timeoutMs: isUpload ? 300_000 : sub.startsWith("backups") ? 600_000 : 30_000,
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
  });
});

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
