import { NextResponse } from "next/server";
import type { ModrinthHit } from "@loyallp/types";
import { ApiError, readJson, requireServer, route } from "../../../../../lib/api";
import { wingsJson } from "../../../../../lib/wings";

type Ctx = { params: Promise<{ id: string }> };

const API = "https://api.modrinth.com/v2";
const HEADERS = { "User-Agent": "LoyalLP-Cloud/0.3 (minecraft hosting panel)" };

/** Plugin loaders on Modrinth for each server type. Mod loaders (Fabric/Forge) are not supported yet. */
const LOADERS: Record<string, string[]> = {
  PAPER: ["paper", "spigot", "bukkit"],
  PURPUR: ["purpur", "paper", "spigot", "bukkit"],
  VELOCITY: ["velocity"],
  BUNGEECORD: ["bungeecord"],
};

function loadersFor(type: string): string[] {
  const loaders = LOADERS[type];
  if (!loaders) {
    throw new ApiError(400, "The plugin manager supports Paper, Purpur, Velocity and BungeeCord servers.");
  }
  return loaders;
}

async function modrinth<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: HEADERS,
    signal: AbortSignal.timeout(10_000),
    next: { revalidate: 60 },
  }).catch(() => null);

  if (!res || !res.ok) throw new ApiError(502, "Could not reach Modrinth. Try again later.");
  return (await res.json()) as T;
}

export const GET = route(async (request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);
  const loaders = loadersFor(server.type);

  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60);

  const facets: string[][] = [
    ["project_type:mod"],
    loaders.map((l) => `categories:${l}`),
  ];
  if (server.version !== "LATEST" && /^\d+(\.\d+){1,2}$/.test(server.version)) {
    facets.push([`versions:${server.version}`]);
  }

  const data = await modrinth<{
    hits: {
      project_id: string;
      title: string;
      description: string;
      downloads: number;
      author: string;
      icon_url: string | null;
    }[];
  }>(
    `/search?query=${encodeURIComponent(query)}&limit=20&index=downloads&facets=${encodeURIComponent(
      JSON.stringify(facets),
    )}`,
  );

  const hits: ModrinthHit[] = data.hits.map((h) => ({
    projectId: h.project_id,
    title: h.title,
    description: h.description,
    downloads: h.downloads,
    author: h.author,
    iconUrl: h.icon_url,
  }));

  return NextResponse.json({ hits });
});

/** Installs the newest compatible version of a Modrinth project into the server's plugins folder. */
export const POST = route(async (request: Request, { params }: Ctx) => {
  const { server } = await requireServer((await params).id);
  const loaders = loadersFor(server.type);

  const body = (await readJson(request)) as { projectId?: unknown };
  const projectId = typeof body.projectId === "string" ? body.projectId : "";
  if (!/^[A-Za-z0-9]{8}$/.test(projectId)) throw new ApiError(400, "Invalid project.");

  let url = `/project/${projectId}/version?loaders=${encodeURIComponent(JSON.stringify(loaders))}`;
  if (server.version !== "LATEST" && /^\d+(\.\d+){1,2}$/.test(server.version)) {
    url += `&game_versions=${encodeURIComponent(JSON.stringify([server.version]))}`;
  }

  const versions = await modrinth<
    { files: { url: string; filename: string; primary: boolean }[] }[]
  >(url);

  const file = versions[0]?.files.find((f) => f.primary) ?? versions[0]?.files[0];
  if (!file) throw new ApiError(404, "No compatible version found for this server.");

  const result = await wingsJson(server.node, `/api/servers/${server.id}/plugins`, {
    method: "POST",
    json: { url: file.url, filename: file.filename },
    timeoutMs: 180_000,
  });

  return NextResponse.json(result, { status: 201 });
});
