import path from "node:path";

export const config = {
  host: process.env.WINGS_HOST ?? "0.0.0.0",
  port: Number(process.env.WINGS_PORT ?? 8080),
  /** Shared secret with the panel. Set the same value as the node token. */
  token: process.env.WINGS_TOKEN ?? "",
  dataDir: path.resolve(process.env.WINGS_DATA_DIR ?? "/var/lib/loyallp"),
  maxBackups: Number(process.env.WINGS_MAX_BACKUPS ?? 10),
  /** Owner of server files (the Minecraft images run as 1000:1000). */
  uid: Number(process.env.WINGS_SERVER_UID ?? 1000),
  gid: Number(process.env.WINGS_SERVER_GID ?? 1000),
};

export function assertConfig(): void {
  if (config.token.length < 32) {
    throw new Error(
      "WINGS_TOKEN is missing or too short (min 32 characters). Copy it from the node page in the panel.",
    );
  }
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error("WINGS_PORT must be a valid port number.");
  }
}
