import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { auth } from "../auth";
import { prisma } from "./db";
import { WingsError } from "./wings";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Wraps a route handler and turns thrown errors into JSON responses. */
export function route<A extends unknown[]>(
  fn: (...args: A) => Promise<Response>,
): (...args: A) => Promise<Response> {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof ZodError) {
        return NextResponse.json(
          { error: err.issues[0]?.message ?? "Invalid input." },
          { status: 400 },
        );
      }
      if (err instanceof WingsError) {
        // Pass through client-side problems (409 running, 404 ...), report the rest as bad gateway.
        const status = [400, 404, 409, 413].includes(err.status) ? err.status : 502;
        return NextResponse.json({ error: err.message }, { status });
      }
      console.error(err);
      return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
    }
  };
}

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new ApiError(401, "You are not logged in.");
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new ApiError(403, "Administrator access required.");
  return user;
}

/** Loads a server (with its node) if the current user owns it or is an admin. */
export async function requireServer(id: string) {
  const user = await requireUser();
  const server = await prisma.server.findUnique({
    where: { id },
    include: { node: true },
  });

  if (!server || (server.ownerId !== user.id && user.role !== "ADMIN")) {
    throw new ApiError(404, "Server not found.");
  }

  return { user, server };
}

export async function readJson(request: Request): Promise<unknown> {
  const body = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") {
    throw new ApiError(400, "Invalid request body.");
  }
  return body;
}
