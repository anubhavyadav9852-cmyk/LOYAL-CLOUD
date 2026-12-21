"use client";

import { SERVER_TYPES, type NodeSummary, type ServerSummary } from "@loyallp/types";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "../../../components/Button";
import Card from "../../../components/Card";
import StatusBadge from "../../../components/StatusBadge";
import { api, errorMessage } from "../../../lib/client";

export default function ServersPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [servers, setServers] = useState<ServerSummary[] | null>(null);
  const [nodes, setNodes] = useState<NodeSummary[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, n] = await Promise.all([
        api<{ servers: ServerSummary[] }>("/api/servers"),
        api<{ nodes: NodeSummary[] }>("/api/nodes"),
      ]);
      setServers(s.servers);
      setNodes(n.nodes);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(load, 8_000);
    return () => clearInterval(t);
  }, [load]);

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await api<{ server: { id: string } }>("/api/servers", {
        method: "POST",
        json: {
          name: form.get("name"),
          type: form.get("type"),
          version: (form.get("version") as string) || "LATEST",
          memory: Number(form.get("memoryGb")) * 1024,
          cpu: Number(form.get("cpu") || 0),
          nodeId: form.get("nodeId"),
          ownerUsername: isAdmin ? ((form.get("owner") as string) || undefined) : undefined,
        },
      });
      router.push(`/dashboard/servers/${res.server.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Servers</h1>
          <p className="mt-1 text-sm text-muted">Manage your Minecraft servers.</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} disabled={nodes.length === 0}>
          <Plus size={16} /> Create server
        </Button>
      </div>

      {nodes.length === 0 && servers !== null && (
        <p className="text-sm text-warning">
          There are no nodes yet. {isAdmin ? <Link href="/dashboard/nodes" className="underline">Add a node</Link> : "Ask an administrator to add one"} before creating servers.
        </p>
      )}

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

      {showForm && (
        <Card>
          <form onSubmit={onCreate} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
              Server name
              <input name="name" required minLength={3} maxLength={40} placeholder="Survival" className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Node
              <select name="nodeId" required className="field">
                {nodes.map((n) => (
                  <option key={n.id} value={n.id} disabled={!n.online}>
                    {n.name} ({n.memory - n.allocatedMemory} MB free){n.online ? "" : " - offline"}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Type
              <select name="type" defaultValue="PAPER" className="field">
                {SERVER_TYPES.map((t) => (
                  <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Version (blank = latest)
              <input name="version" placeholder="1.21.4" pattern="[A-Za-z0-9._-]{1,32}" className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Memory (GB)
              <input name="memoryGb" type="number" required min={0.5} step={0.5} defaultValue={2} className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              CPU limit % (0 = unlimited)
              <input name="cpu" type="number" min={0} max={6400} defaultValue={0} className="field" />
            </label>
            {isAdmin && (
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Owner username (blank = you)
                <input name="owner" maxLength={20} className="field" />
              </label>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={busy}>{busy ? "Creating... (first time can take a minute)" : "Create"}</Button>
            </div>
          </form>
        </Card>
      )}

      {servers === null ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : servers.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">You have no servers yet.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {servers.map((s) => (
            <Link key={s.id} href={`/dashboard/servers/${s.id}`}>
              <Card className="space-y-3 transition hover:border-primary">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-lg font-bold">{s.name}</p>
                  <StatusBadge state={s.state} />
                </div>
                <p className="text-sm text-muted">
                  {s.type.charAt(0) + s.type.slice(1).toLowerCase()} · {s.version}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span>{s.memory} MB</span>
                  <span>{s.cpu > 0 ? `${s.cpu}% CPU` : "Unlimited CPU"}</span>
                  <span>{s.nodeName}</span>
                </div>
                <p className="rounded-lg bg-bg/60 px-3 py-2 font-mono text-xs">{s.address}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
