import { NextResponse } from "next/server";
import { requireServer, route } from "../../../../../lib/api";
import { signJwt } from "../../../../../lib/jwt";
import { nodeWsUrl } from "../../../../../lib/wings";

type Ctx = { params: Promise<{ id: string }> };

/** Returns a 5 minute WebSocket URL; the browser connects straight to the node. */
export const GET = route(async (_request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);

  const token = signJwt({ sid: server.id, scope: "console" }, server.node.token, 300);

  return NextResponse.json({
    url: `${nodeWsUrl(server.node)}/ws/console?token=${token}`,
  });
});
