export const SERVER_TYPES = [
  "PAPER",
  "PURPUR",
  "FABRIC",
  "FORGE",
  "VANILLA",
  "VELOCITY",
  "BUNGEECORD",
] as const;

export type ServerType = (typeof SERVER_TYPES)[number];

export const POWER_ACTIONS = ["start", "stop", "restart", "kill"] as const;
export type PowerAction = (typeof POWER_ACTIONS)[number];

export type PowerState = "running" | "starting" | "stopping" | "offline" | "missing";

export type ServerMeta = {
  id: string;
  type: ServerType;
  version: string;
  /** MB */
  memory: number;
  /** percent of one core, 0 = unlimited */
  cpu: number;
  port: number;
};

export function isProxy(type: ServerType): boolean {
  return type === "VELOCITY" || type === "BUNGEECORD";
}
