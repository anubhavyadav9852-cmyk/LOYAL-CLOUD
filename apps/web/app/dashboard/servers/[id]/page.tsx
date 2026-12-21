"use client";

import type { PowerAction, ServerStats, ServerSummary } from "@loyallp/types";
import { cn } from "@loyallp/ui";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import Button from "../../../../components/Button";
import Card from "../../../../components/Card";
import StatusBadge from "../../../../components/StatusBadge";
import BackupsTab from "../../../../components/server/BackupsTab";
import ConsoleTab from "../../../../components/server/ConsoleTab";
import FilesTab from "../../../../components/server/FilesTab";
import PluginsTab from "../../../../components/server/PluginsTab";
import SettingsTab from "../../../../components/server/SettingsTab";
import { api, errorMessage, formatBytes, formatUptime } from "../../../../lib/client";

const TABS = ["Console", "Files", "Plugins", "Backups", "Settings"] as const;
type Tab = (typeof TABS)[number];

export default function ServerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [server, setServer] = useState<ServerSummary | null>(null);
  const [stats, setStats] = useState<ServerStats | null>(null);
  const [tab, setTab] = useState<Tab>("Console");
  const [error, setError] = useState("");
  const [powerBusy, setPowerBusy] = useState(false);

  const loadServer = useCallback(async () => {
    try {
      setServer((await api<{ server: ServerSummary }>(`/api/servers/${id}`)).server);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await api<ServerStats>(`/api/servers/${id}/wings/stats`));
    } catch {
      setStats(null);
    }
  }, [id]);

  useEffect(() => {
    void loadServer();
    void loadStats();
    const t = setInterval(loadStats, 3_000);
    return () => clearInterval(t);
  }, [loadServer, loadStats]);

  async function power(action: PowerAction) {
    if (action === "kill" && !confirm("Force-kill the server? Unsaved progress may be lost.")) return;
    setPowerBusy(true);
    setError("");
    try {
      await api(`/api/servers/${id}/wings/power`, { method: "POST", json: { action } });
      await loadStats();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPowerBusy(false);
    }
  }

  if (!server) {
    return error ? (
      <div className="space-y-3">
        <p role="alert" className="text-danger">{error}</p>
        <Link href="/dashboard/servers" className="text-primary underline">Back to servers</Link>
      </div>
    ) : (
      <p className="text-sm text-muted">Loading...</p>
    );
  }

  const state = stats?.state ?? server.state;
  const running = state === "running" || state === "starting";
  const memoryPercent = stats && stats.memoryLimit > 0 ? (stats.memoryUsed / stats.memoryLimit) * 100 : 0;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/servers" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft size={14} /> Servers
      </Link>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{server.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {server.type.charAt(0) + server.type.slice(1).toLowerCase()} · {server.version} · {server.nodeName}
            </p>
            <p className="mt-2 inline-block rounded-lg bg-bg/60 px-3 py-1.5 font-mono text-xs">{server.address}</p>
          </div>
          <StatusBadge state={state} />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button disabled={powerBusy || running} onClick={() => power("start")}>Start</Button>
          <Button variant="secondary" disabled={powerBusy || state !== "running"} onClick={() => power("restart")}>Restart</Button>
          <Button variant="secondary" disabled={powerBusy || state !== "running"} onClick={() => power("stop")}>Stop</Button>
          <Button variant="ghost" disabled={powerBusy || !running} onClick={() => power("kill")}>Kill</Button>
        </div>

        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-bg/50 p-3">
            <p className="text-xs text-muted">CPU</p>
            <p className="text-lg font-bold">{stats ? `${stats.cpu}%` : "-"}</p>
          </div>
          <div className="rounded-xl bg-bg/50 p-3">
            <p className="text-xs text-muted">Memory</p>
            <p className="text-lg font-bold">
              {stats ? `${formatBytes(stats.memoryUsed)} / ${formatBytes(stats.memoryLimit)}` : "-"}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/50">
              <div className="h-full bg-primary" style={{ width: `${Math.min(100, memoryPercent)}%` }} />
            </div>
          </div>
          <div className="rounded-xl bg-bg/50 p-3">
            <p className="text-xs text-muted">Uptime</p>
            <p className="text-lg font-bold">{stats ? formatUptime(stats.uptimeSeconds) : "-"}</p>
          </div>
        </div>
      </Card>

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition",
              tab === t ? "border-primary text-fg" : "border-transparent text-muted hover:text-fg",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div>
        {tab === "Console" && <ConsoleTab serverId={id} />}
        {tab === "Files" && <FilesTab serverId={id} />}
        {tab === "Plugins" && <PluginsTab serverId={id} type={server.type} />}
        {tab === "Backups" && <BackupsTab serverId={id} />}
        {tab === "Settings" && <SettingsTab server={{ ...server, state }} onSaved={loadServer} />}
      </div>
    </div>
  );
}
