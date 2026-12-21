import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ApiError, readJson, requireUser, route } from "../../../lib/api";
import { prisma } from "../../../lib/db";
import { nextFreePort, toSummary } from "../../../lib/servers";
import { createServerSchema } from "../../../lib/validators";
import { wingsJson } from "../../../lib/wings";

export const GET = route(async () => {
  const user = await requireUser();

  const servers = await prisma.server.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    include: { node: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ servers: await Promise.all(servers.map(toSummary)) });
});

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  const input = createServerSchema.parse(await readJson(request));

  const node = await prisma.node.findUnique({
    where: { id: input.nodeId },
    include: { servers: { select: { memory: true } } },
  });
  if (!node) throw new ApiError(404, "Node not found.");

  const allocated = node.servers.reduce((sum, s) => sum + s.memory, 0);
  if (allocated + input.memory > node.memory) {
    throw new ApiError(
      409,
      `Not enough memory on ${node.name}: ${node.memory - allocated} MB left.`,
    );
  }

  // Only admins can create a server for somebody else.
  let ownerId = user.id;
  if (input.ownerUsername && input.ownerUsername !== user.name) {
    if (user.role !== "ADMIN") throw new ApiError(403, "Only administrators can assign owners.");
    const owner = await prisma.user.findUnique({ where: { username: input.ownerUsername } });
    if (!owner) throw new ApiError(404, "Owner username not found.");
    ownerId = owner.id;
  }

  // Reserve a port; retry if another request grabbed it at the same time.
  let server;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      server = await prisma.server.create({
        data: {
          name: input.name,
          type: input.type,
          version: input.version,
          memory: input.memory,
          cpu: input.cpu,
          port: await nextFreePort(node.id),
          nodeId: node.id,
          ownerId,
        },
      });
      break;
    } catch (err) {
      const conflict = err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
      if (!conflict) throw err;
    }
  }
  if (!server) throw new ApiError(503, "Could not reserve a port. Please try again.");

  try {
    await wingsJson(node, `/api/servers/${server.id}`, {
      method: "POST",
      json: {
        type: server.type,
        version: server.version,
        memory: server.memory,
        cpu: server.cpu,
        port: server.port,
      },
      timeoutMs: 120_000, // the first server may need to pull the Docker image
    });
  } catch (err) {
    await prisma.server.delete({ where: { id: server.id } });
    throw err;
  }

  return NextResponse.json({ server: { id: server.id } }, { status: 201 });
});
