"use client";

import type { NodeSummary } from "@loyallp/types";
import { Plus, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "../../../components/Button";
import Card from "../../../components/Card";
import { api, errorMessage } from "../../../lib/client";

type Created = { id: string; name: string; token: string };

export default function NodesPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [nodes, setNodes] = useState<NodeSummary[] | null>(null);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setNodes((await api<{ nodes: NodeSummary[] }>("/api/nodes")).nodes);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(load, 10_000);
    return () => clearInterval(t);
  }, [load]);

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await api<{ node: Created }>("/api/nodes", {
        method: "POST",
        json: {
          name: form.get("name"),
          fqdn: form.get("fqdn"),
          port: form.get("port"),
          scheme: form.get("scheme"),
          memory: Number(form.get("memoryGb")) * 1024,
        },
      });
      setCreated(res.node);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(node: NodeSummary) {
    if (!confirm(`Delete node "${node.name}"?`)) return;
    try {
      await api(`/api/nodes/${node.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Nodes</h1>
          <p className="mt-1 text-sm text-muted">Machines running the Wings daemon.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus size={16} /> Add node
          </Button>
        )}
      </div>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

      {created && (
        <Card className="space-y-3 border-primary">
          <p className="font-semibold">Node &quot;{created.name}&quot; created. Install Wings on the machine:</p>
          <pre className="overflow-x-auto rounded-xl bg-bg/70 p-4 text-xs">{`# on the node machine (needs Docker), inside a checkout of this repository
WINGS_TOKEN=${created.token} \\
docker compose -f docker-compose.wings.yml up -d --build`}</pre>
          <p className="text-xs text-muted">
            Keep this token secret. Admins can view it again later from the node&apos;s details. Open the node&apos;s port in your firewall.
          </p>
          <Button variant="secondary" onClick={() => setCreated(null)}>Done</Button>
        </Card>
      )}

      {showForm && isAdmin && (
        <Card>
          <form onSubmit={onCreate} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
              Name
              <input name="name" required minLength={3} placeholder="node-1" className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Domain or IP address
              <input name="fqdn" required placeholder="node1.example.com" className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Wings port
              <input name="port" type="number" defaultValue={8080} min={1} max={65535} className="field" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Scheme
              <select name="scheme" defaultValue="http" className="field">
                <option value="http">http</option>
                <option value="https">https</option>
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Memory to allocate (GB)
              <input name="memoryGb" type="number" required min={1} step={1} defaultValue={8} className="field" />
            </label>
            <div className="flex items-end">
              <Button type="submit" disabled={busy}>{busy ? "Creating..." : "Create node"}</Button>
            </div>
          </form>
        </Card>
      )}

      {nodes === null ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : nodes.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">
          No nodes yet.{isAdmin ? " Click “Add node” to create one." : " Ask an administrator to add one."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {nodes.map((node) => (
            <Card key={node.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold">{node.name}</p>
                  <p className="text-xs text-muted">{node.scheme}://{node.fqdn}:{node.port}</p>
                </div>
                <span className={`text-sm font-medium ${node.online ? "text-success" : "text-danger"}`}>
                  ● {node.online ? "Online" : "Offline"}
                </span>
              </div>
              <div className="text-sm text-muted">
                <p>Servers: <span className="text-fg">{node.serverCount}</span></p>
                <p>
                  Memory: <span className="text-fg">{node.allocatedMemory} MB</span> / {node.memory} MB
                </p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-border/50">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, (node.allocatedMemory / node.memory) * 100)}%` }}
                />
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onDelete(node)}
                  className="flex items-center gap-2 text-sm font-medium text-danger hover:underline"
                >
                  <Trash2 size={14} /> Delete
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
