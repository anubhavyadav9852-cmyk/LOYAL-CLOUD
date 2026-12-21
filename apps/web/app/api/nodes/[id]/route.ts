import { NextResponse } from "next/server";
import { ApiError, requireAdmin, route } from "../../../../lib/api";
import { prisma } from "../../../../lib/db";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_request: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;

  const node = await prisma.node.findUnique({ where: { id } });
  if (!node) throw new ApiError(404, "Node not found.");

  return NextResponse.json({
    node: {
      id: node.id,
      name: node.name,
      fqdn: node.fqdn,
      port: node.port,
      scheme: node.scheme,
      memory: node.memory,
      token: node.token,
    },
  });
});

export const DELETE = route(async (_request: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;

  const count = await prisma.server.count({ where: { nodeId: id } });
  if (count > 0) {
    throw new ApiError(409, "This node still has servers. Delete them first.");
  }

  await prisma.node.delete({ where: { id } }).catch(() => {
    throw new ApiError(404, "Node not found.");
  });

  return NextResponse.json({ ok: true });
});
