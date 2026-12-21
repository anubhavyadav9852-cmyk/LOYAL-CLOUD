"use client";

import { SERVER_TYPES, type ServerSummary } from "@loyallp/types";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "../Button";
import { api, errorMessage } from "../../lib/client";

export default function SettingsTab({
  server,
  onSaved,
}: {
  server: ServerSummary;
  onSaved: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const stopped = server.state === "offline" || server.state === "missing";

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/api/servers/${server.id}`, {
        method: "PATCH",
        json: {
          name: form.get("name"),
          type: form.get("type"),
          version: (form.get("version") as string) || "LATEST",
          memory: Number(form.get("memoryGb")) * 1024,
          cpu: Number(form.get("cpu") || 0),
        },
      });
      setNotice("Settings saved.");
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!confirm(`Delete "${server.name}" and all of its files and backups? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api(`/api/servers/${server.id}`, { method: "DELETE" });
      router.push("/dashboard/servers");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSave} className="grid gap-4 sm:grid-cols-2">
        {!stopped && (
          <p className="text-sm text-warning sm:col-span-2">Stop the server before changing its settings.</p>
        )}
        <label className="space-y-1.5 text-sm font-medium">
          Name
          <input name="name" defaultValue={server.name} required minLength={3} maxLength={40} className="field" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          Type
          <select name="type" defaultValue={server.type} className="field">
            {SERVER_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          Version
          <input name="version" defaultValue={server.version === "LATEST" ? "" : server.version} placeholder="latest" className="field" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          Memory (GB)
          <input name="memoryGb" type="number" min={0.5} step={0.5} defaultValue={server.memory / 1024} required className="field" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          CPU limit % (0 = unlimited)
          <input name="cpu" type="number" min={0} max={6400} defaultValue={server.cpu} className="field" />
        </label>
        <div className="flex items-end">
          <Button type="submit" disabled={busy || !stopped}>{busy ? "Saving..." : "Save changes"}</Button>
        </div>
        <div className="sm:col-span-2">
          {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
          {notice && <p className="text-sm font-medium text-success">{notice}</p>}
        </div>
      </form>

      <section className="space-y-3 rounded-2xl border border-danger/50 p-5">
        <h3 className="font-semibold text-danger">Danger zone</h3>
        <p className="text-sm text-muted">Deleting a server removes its files and backups from the node.</p>
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="rounded-xl bg-danger px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Delete server
        </button>
      </section>
    </div>
  );
}
