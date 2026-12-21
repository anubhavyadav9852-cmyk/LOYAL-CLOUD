import { Activity, Cpu, HardDrive, MemoryStick, Server } from "lucide-react";
import type { DashboardSummary } from "@loyallp/types";
import Card from "../../components/Card";

// Mock data (UI only). Real data arrives with the backend in Phase 2.
const summary: DashboardSummary = {
  totalServers: 12,
  cpu: { label: "CPU Usage", value: 34, detail: "34% of 8 vCPU" },
  ram: { label: "RAM Usage", value: 61, detail: "19.5 GB of 32 GB" },
  storage: { label: "Storage", value: 47, detail: "235 GB of 500 GB" },
  status: "online",
};

function Meter({ value }: { value: number }) {
  return (
    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border/50">
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
      {children}
    </span>
  );
}

export default function DashboardPage() {
  const online = summary.status === "online";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Overview of your LoyalLP Cloud infrastructure.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Total Servers</p>
            <IconBadge>
              <Server size={18} />
            </IconBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold">{summary.totalServers}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{summary.cpu.label}</p>
            <IconBadge>
              <Cpu size={18} />
            </IconBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold">{summary.cpu.value}%</p>
          <p className="mt-1 text-xs text-muted">{summary.cpu.detail}</p>
          <Meter value={summary.cpu.value} />
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{summary.ram.label}</p>
            <IconBadge>
              <MemoryStick size={18} />
            </IconBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold">{summary.ram.value}%</p>
          <p className="mt-1 text-xs text-muted">{summary.ram.detail}</p>
          <Meter value={summary.ram.value} />
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{summary.storage.label}</p>
            <IconBadge>
              <HardDrive size={18} />
            </IconBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold">{summary.storage.value}%</p>
          <p className="mt-1 text-xs text-muted">{summary.storage.detail}</p>
          <Meter value={summary.storage.value} />
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Status</p>
            <IconBadge>
              <Activity size={18} />
            </IconBadge>
          </div>
          <p
            className={`mt-3 text-3xl font-extrabold ${
              online ? "text-success" : "text-danger"
            }`}
          >
            {online ? "Online" : "Offline"}
          </p>
          <p className="mt-1 text-xs text-muted">All systems operational</p>
        </Card>
      </div>
    </div>
  );
}
