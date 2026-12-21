import { NextResponse } from "next/server";
import { ApiError, readJson, requireServer, route } from "../../../../lib/api";
import { prisma } from "../../../../lib/db";
import { toSummary } from "../../../../lib/servers";
import { updateServerSchema } from "../../../../lib/validators";
import { WingsError, wingsJson } from "../../../../lib/wings";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);
  return NextResponse.json({ server: await toSummary(server) });
});

/** Change name or resources. The node rebuilds the container, so the server must be stopped. */
export const PATCH = route(async (request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);
  const changes = updateServerSchema.parse(await readJson(request));

  if (changes.memory !== undefined && changes.memory !== server.memory) {
    const others = await prisma.server.aggregate({
      where: { nodeId: server.nodeId, id: { not: server.id } },
      _sum: { memory: true },
    });
    if ((others._sum.memory ?? 0) + changes.memory > server.node.memory) {
      throw new ApiError(409, "Not enough memory left on this node.");
    }
  }

  const next = { ...server, ...changes };

  await wingsJson(server.node, `/api/servers/${server.id}`, {
    method: "PUT",
    json: {
      type: next.type,
      version: next.version,
      memory: next.memory,
      cpu: next.cpu,
      port: next.port,
    },
    timeoutMs: 120_000,
  });

  await prisma.server.update({ where: { id: server.id }, data: changes });
  return NextResponse.json({ ok: true });
});

export const DELETE = route(async (_request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);

  try {
    await wingsJson(server.node, `/api/servers/${server.id}`, { method: "DELETE", timeoutMs: 90_000 });
  } catch (err) {
    // If the node is gone for good the record can still be removed with ?force=1 later;
    // for now an unreachable node blocks deletion so files are never orphaned silently.
    if (!(err instanceof WingsError && err.status === 404)) throw err;
  }

  await prisma.server.delete({ where: { id: server.id } });
  return NextResponse.json({ ok: true });
});
