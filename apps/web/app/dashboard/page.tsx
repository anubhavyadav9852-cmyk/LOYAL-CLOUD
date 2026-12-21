import { Activity, Cpu, HardDrive, MemoryStick, Server } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { auth } from "../../auth";
import Card from "../../components/Card";
import { formatBytes } from "../../lib/client";
import { prisma } from "../../lib/db";
import { nodeStatus } from "../../lib/servers";

export const dynamic = "force-dynamic";

function Meter({ value }: { value: number }) {
  return (
    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border/50">
      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

function IconBadge({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
      {children}
    </span>
  );
}

function Stat({
  title,
  icon,
  value,
  detail,
  meter,
}: {
  title: string;
  icon: ReactNode;
  value: string;
  detail?: string;
  meter?: number;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{title}</p>
        <IconBadge>{icon}</IconBadge>
      </div>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
      {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
      {meter !== undefined && <Meter value={meter} />}
    </Card>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  const user = session!.user;
  const isAdmin = user.role === "ADMIN";

  const [nodes, serverCount] = await Promise.all([
    prisma.node.findMany(),
    prisma.server.count({ where: isAdmin ? {} : { ownerId: user.id } }),
  ]);

  const statuses = await Promise.all(nodes.map(nodeStatus));
  const live = statuses.filter((s) => s !== null);

  // Resource totals describe the nodes themselves, so they are shown to admins only.
  const total = (key: "memoryTotal" | "memoryUsed" | "diskTotal" | "diskUsed") =>
    live.reduce((sum, s) => sum + s[key], 0);
  const memTotal = total("memoryTotal");
  const diskTotal = total("diskTotal");
  const cpu = live.length ? Math.round(live.reduce((s, n) => s + n.cpuPercent, 0) / live.length) : 0;

  let statusText = "No nodes";
  let statusColor = "text-muted";
  let statusDetail = isAdmin ? "Add a node to get started" : "Ask an administrator to add a node";
  if (nodes.length > 0) {
    if (live.length === nodes.length) {
      statusText = "Online";
      statusColor = "text-success";
      statusDetail = "All nodes reachable";
    } else if (live.length === 0) {
      statusText = "Offline";
      statusColor = "text-danger";
      statusDetail = "No node is reachable";
    } else {
      statusText = "Degraded";
      statusColor = "text-warning";
      statusDetail = `${live.length} of ${nodes.length} nodes reachable`;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Overview of your LoyalLP Cloud infrastructure.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat title="Total Servers" icon={<Server size={18} />} value={String(serverCount)} />

        {isAdmin && live.length > 0 ? (
          <>
            <Stat title="CPU Usage" icon={<Cpu size={18} />} value={`${cpu}%`} detail="Average node load" meter={cpu} />
            <Stat
              title="RAM Usage"
              icon={<MemoryStick size={18} />}
              value={`${Math.round((total("memoryUsed") / memTotal) * 100)}%`}
              detail={`${formatBytes(total("memoryUsed"))} of ${formatBytes(memTotal)}`}
              meter={(total("memoryUsed") / memTotal) * 100}
            />
            <Stat
              title="Storage"
              icon={<HardDrive size={18} />}
              value={`${diskTotal ? Math.round((total("diskUsed") / diskTotal) * 100) : 0}%`}
              detail={`${formatBytes(total("diskUsed"))} of ${formatBytes(diskTotal)}`}
              meter={diskTotal ? (total("diskUsed") / diskTotal) * 100 : 0}
            />
          </>
        ) : (
          <>
            <Stat title="CPU Usage" icon={<Cpu size={18} />} value="-" detail={isAdmin ? "No live node" : "Admins only"} />
            <Stat title="RAM Usage" icon={<MemoryStick size={18} />} value="-" detail={isAdmin ? "No live node" : "Admins only"} />
            <Stat title="Storage" icon={<HardDrive size={18} />} value="-" detail={isAdmin ? "No live node" : "Admins only"} />
          </>
        )}

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Status</p>
            <IconBadge>
              <Activity size={18} />
            </IconBadge>
          </div>
          <p className={`mt-3 text-3xl font-extrabold ${statusColor}`}>{statusText}</p>
          <p className="mt-1 text-xs text-muted">{statusDetail}</p>
        </Card>
      </div>

      {nodes.length === 0 && isAdmin && (
        <Card className="text-center">
          <p className="font-semibold">Set up your first node</p>
          <p className="mt-1 text-sm text-muted">A node is a machine that runs the Wings daemon and hosts your servers.</p>
          <Link
            href="/dashboard/nodes"
            className="mt-4 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Add node
          </Link>
        </Card>
      )}
    </div>
  );
}
