import Docker from "dockerode";
import fs from "node:fs/promises";
import { HttpError } from "./errors.js";
import { chownPath, deleteMeta, serverDir } from "./storage.js";
import { isProxy, type PowerAction, type PowerState, type ServerMeta, type ServerType } from "./types.js";

export const docker = new Docker();

export const containerName = (id: string) => `loyallp-${id}`;

const MINECRAFT_IMAGE = "itzg/minecraft-server:latest";
const PROXY_IMAGE = "itzg/mc-proxy:latest";

/** Extra memory for the JVM itself on top of the heap (MB). */
const MEMORY_OVERHEAD_MB = 512;

/** Servers that are currently being stopped or restarted in the background. */
const stopping = new Set<string>();

export function imageFor(type: ServerType): string {
  return isProxy(type) ? PROXY_IMAGE : MINECRAFT_IMAGE;
}

function containerPort(type: ServerType): number {
  return isProxy(type) ? 25577 : 25565;
}

export function buildEnv(meta: ServerMeta): string[] {
  const env = [`TYPE=${meta.type}`, `MEMORY=${meta.memory}M`];

  if (isProxy(meta.type)) {
    if (meta.version !== "LATEST") {
      env.push(
        meta.type === "VELOCITY"
          ? `VELOCITY_VERSION=${meta.version}`
          : `BUNGEE_VERSION=${meta.version}`,
      );
    }
  } else {
    env.push("EULA=TRUE");
    if (meta.version !== "LATEST") env.push(`VERSION=${meta.version}`);
  }

  return env;
}

function statusCode(err: unknown): number | undefined {
  return (err as { statusCode?: number }).statusCode;
}

async function inspect(id: string) {
  try {
    return await docker.getContainer(containerName(id)).inspect();
  } catch (err) {
    if (statusCode(err) === 404) return null;
    throw err;
  }
}

export async function ensureImage(image: string): Promise<void> {
  try {
    await docker.getImage(image).inspect();
    return;
  } catch {
    // Not present locally: pull it.
  }

  await new Promise<void>((resolve, reject) => {
    docker.pull(image, (err: Error | null, stream: NodeJS.ReadableStream) => {
      if (err) return reject(err);
      docker.modem.followProgress(stream, (done: Error | null) =>
        done ? reject(done) : resolve(),
      );
    });
  });
}

/** Pre-pulls the images in the background so creating the first server is fast. */
export function prefetchImages(): void {
  for (const image of [MINECRAFT_IMAGE, PROXY_IMAGE]) {
    ensureImage(image).then(
      () => console.log(`[wings] image ready: ${image}`),
      (err) => console.warn(`[wings] could not pull ${image}:`, (err as Error).message),
    );
  }
}

export async function getState(id: string): Promise<PowerState> {
  if (stopping.has(id)) return "stopping";

  const info = await inspect(id);
  if (!info) return "missing";
  if (info.State.Restarting) return "starting";
  return info.State.Running ? "running" : "offline";
}

/** Removes any old container and creates a fresh (stopped) one from the settings. */
export async function recreateContainer(meta: ServerMeta): Promise<void> {
  const image = imageFor(meta.type);
  await ensureImage(image);

  const dir = serverDir(meta.id);
  await fs.mkdir(dir, { recursive: true });
  await chownPath(dir);

  await removeContainer(meta.id);

  const port = containerPort(meta.type);

  await docker.createContainer({
    name: containerName(meta.id),
    Image: image,
    Env: buildEnv(meta),
    Tty: true,
    OpenStdin: true,
    ExposedPorts: { [`${port}/tcp`]: {} },
    Labels: { "loyallp.server": meta.id },
    HostConfig: {
      Binds: [`${dir}:/data`],
      PortBindings: { [`${port}/tcp`]: [{ HostPort: String(meta.port) }] },
      Memory: (meta.memory + MEMORY_OVERHEAD_MB) * 1024 * 1024,
      NanoCpus: meta.cpu > 0 ? Math.round((meta.cpu / 100) * 1e9) : 0,
      RestartPolicy: { Name: "no" },
    },
  });
}

export async function removeContainer(id: string): Promise<void> {
  try {
    await docker.getContainer(containerName(id)).remove({ force: true });
  } catch (err) {
    if (statusCode(err) !== 404) throw err;
  }
}

export async function removeServer(id: string): Promise<void> {
  await removeContainer(id);
  await fs.rm(serverDir(id), { recursive: true, force: true });
  await fs.rm(`${serverDir(id)}.restoring`, { recursive: true, force: true });
  await deleteMeta(id);
}

async function stopGracefully(id: string): Promise<void> {
  try {
    await docker.getContainer(containerName(id)).stop({ t: 60 });
  } catch (err) {
    if (statusCode(err) !== 304) throw err; // 304: already stopped
  }
}

export async function power(id: string, action: PowerAction): Promise<void> {
  const container = docker.getContainer(containerName(id));

  if ((await inspect(id)) === null) {
    throw new HttpError(404, "Server container not found. Save the settings again to reinstall it.");
  }

  try {
    switch (action) {
      case "start":
        await container.start();
        break;
      case "kill":
        await container.kill();
        break;
      case "stop":
      case "restart": {
        // Stopping can take up to a minute, so it runs in the background.
        stopping.add(id);
        void (async () => {
          try {
            await stopGracefully(id);
            if (action === "restart") await container.start();
          } catch (err) {
            console.warn(`[wings] ${action} failed for ${id}:`, (err as Error).message);
          } finally {
            stopping.delete(id);
          }
        })();
        break;
      }
    }
  } catch (err) {
    const code = statusCode(err);
    if (code === 304) return; // already in that state
    if (code === 409) throw new HttpError(409, "The server is not in a state that allows this action.");
    throw err;
  }
}

type RawStats = {
  cpu_stats: {
    cpu_usage: { total_usage: number };
    system_cpu_usage?: number;
    online_cpus?: number;
  };
  precpu_stats: {
    cpu_usage: { total_usage: number };
    system_cpu_usage?: number;
  };
  memory_stats: {
    usage?: number;
    limit?: number;
    stats?: { inactive_file?: number; cache?: number };
  };
};

export async function getStats(id: string) {
  const info = await inspect(id);
  const state = await getState(id);

  if (!info || !info.State.Running) {
    return {
      state,
      cpu: 0,
      memoryUsed: 0,
      memoryLimit: info?.HostConfig.Memory ?? 0,
      uptimeSeconds: 0,
    };
  }

  const raw = (await docker.getContainer(containerName(id)).stats({
    stream: false,
  })) as unknown as RawStats;

  const cpuDelta =
    raw.cpu_stats.cpu_usage.total_usage - raw.precpu_stats.cpu_usage.total_usage;
  const systemDelta =
    (raw.cpu_stats.system_cpu_usage ?? 0) - (raw.precpu_stats.system_cpu_usage ?? 0);
  const cpu =
    systemDelta > 0 && cpuDelta > 0
      ? (cpuDelta / systemDelta) * (raw.cpu_stats.online_cpus ?? 1) * 100
      : 0;

  const cache = raw.memory_stats.stats?.inactive_file ?? raw.memory_stats.stats?.cache ?? 0;
  const memoryUsed = Math.max(0, (raw.memory_stats.usage ?? 0) - cache);

  const started = Date.parse(info.State.StartedAt);
  const uptimeSeconds = Number.isFinite(started)
    ? Math.max(0, Math.floor((Date.now() - started) / 1000))
    : 0;

  return {
    state,
    cpu: Math.round(cpu * 10) / 10,
    memoryUsed,
    memoryLimit: raw.memory_stats.limit ?? info.HostConfig.Memory ?? 0,
    uptimeSeconds,
  };
}
