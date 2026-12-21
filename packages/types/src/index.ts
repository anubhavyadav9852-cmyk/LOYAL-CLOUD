export type ServerStatus = "running" | "starting" | "stopped";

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
  cpu: ResourceStat;
  ram: ResourceStat;
  storage: ResourceStat;
  status: "online" | "degraded" | "offline";
};
