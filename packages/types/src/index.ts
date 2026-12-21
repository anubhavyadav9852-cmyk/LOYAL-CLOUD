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

export type ServerStatus = "running" | "starting" | "stopped";

export type PowerAction = "start" | "stop" | "restart" | "kill";

/** Live state reported by Wings. "unknown" means the node could not be reached. */
export type PowerState =
  | "running"
  | "starting"
  | "stopping"
  | "offline"
  | "missing"
  | "unknown";

export type User = {
  id: string;
  username: string;
  email: string;
};

export type ResourceStat = {
  label: string;
  /** Percentage 0-100 */
  value: number;
  detail: string;
};

export type DashboardSummary = {
  totalServers: number;
  nodesOnline: number;
  nodesTotal: number;
  /** null when no live data is available (for example no nodes yet) */
  cpu: ResourceStat | null;
  ram: ResourceStat | null;
  storage: ResourceStat | null;
  status: "online" | "degraded" | "offline" | "no-nodes";
};

export type NodeSummary = {
  id: string;
  name: string;
  fqdn: string;
  port: number;
  scheme: "http" | "https";
  memory: number;
  allocatedMemory: number;
  serverCount: number;
  online: boolean;
};

export type ServerSummary = {
  id: string;
  name: string;
  type: ServerType;
  version: string;
  memory: number;
  cpu: number;
  port: number;
  nodeName: string;
  address: string;
  state: PowerState;
};

export type ServerStats = {
  state: PowerState;
  cpu: number;
  memoryUsed: number;
  memoryLimit: number;
  uptimeSeconds: number;
};

export type FileEntry = {
  name: string;
  type: "file" | "dir";
  size: number;
  modified: string;
};

export type BackupInfo = {
  name: string;
  size: number;
  createdAt: string;
};

export type PluginFile = {
  name: string;
  size: number;
};

export type ModrinthHit = {
  projectId: string;
  title: string;
  description: string;
  downloads: number;
  author: string;
  iconUrl: string | null;
};
