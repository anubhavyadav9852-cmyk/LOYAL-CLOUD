import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { ApiError, readJson, requireAdmin, requireUser, route } from "../../../lib/api";
import { prisma } from "../../../lib/db";
import { nodeSummary } from "../../../lib/servers";
import { createNodeSchema } from "../../../lib/validators";

// Any logged-in user may list nodes (needed to create servers); only admins manage them.
export const GET = route(async () => {
  await requireUser();

  const nodes = await prisma.node.findMany({
    include: { servers: { select: { memory: true } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ nodes: await Promise.all(nodes.map(nodeSummary)) });
});

export const POST = route(async (request: Request) => {
  await requireAdmin();
  const input = createNodeSchema.parse(await readJson(request));

  if (await prisma.node.findUnique({ where: { name: input.name } })) {
    throw new ApiError(409, "A node with this name already exists.");
  }

  const node = await prisma.node.create({
    data: { ...input, token: randomBytes(32).toString("base64url") },
  });

  // The token is returned here and on the node detail page so it can be copied to the Wings config.
  return NextResponse.json({ node: { id: node.id, name: node.name, token: node.token } }, { status: 201 });
});
