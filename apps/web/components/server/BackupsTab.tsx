"use client";

import type { BackupInfo } from "@loyallp/types";
import { useCallback, useEffect, useState } from "react";
import Button from "../Button";
import { api, errorMessage, formatBytes } from "../../lib/client";

export default function BackupsTab({ serverId }: { serverId: string }) {
  const base = `/api/servers/${serverId}/wings/backups`;
  const [backups, setBackups] = useState<BackupInfo[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      setBackups((await api<{ backups: BackupInfo[] }>(base)).backups);
    } catch (err) {
      setBackups([]);
      setError(errorMessage(err));
    }
  }, [base]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(label: string, action: () => Promise<unknown>, done: string) {
    setBusy(label);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(done);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Backups are compressed copies of the whole server folder.</p>
        <Button disabled={busy !== ""} onClick={() => run("create", () => api(base, { method: "POST" }), "Backup created.")}>
          {busy === "create" ? "Creating..." : "Create backup"}
        </Button>
      </div>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      {notice && <p className="text-sm font-medium text-success">{notice}</p>}

      {backups === null ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : backups.length === 0 ? (
        <p className="text-sm text-muted">No backups yet.</p>
      ) : (
        <div className="glass divide-y divide-border/60 overflow-hidden p-0">
          {backups.map((b) => (
            <div key={b.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div>
                <p className="font-medium">{new Date(b.createdAt).toLocaleString()}</p>
                <p className="text-xs text-muted">{b.name} · {formatBytes(b.size)}</p>
              </div>
              <div className="flex gap-4 text-sm font-medium">
                <button
                  type="button"
                  disabled={busy !== ""}
                  className="text-primary hover:underline disabled:opacity-50"
                  onClick={() => {
                    if (confirm("Restore this backup? Current server files will be replaced. The server must be stopped.")) {
                      void run(
                        b.name,
                        () => api(`${base}/restore`, { method: "POST", json: { name: b.name } }),
                        "Backup restored.",
                      );
                    }
                  }}
                >
                  {busy === b.name ? "Restoring..." : "Restore"}
                </button>
                <button
                  type="button"
                  disabled={busy !== ""}
                  className="text-danger hover:underline disabled:opacity-50"
                  onClick={() => {
                    if (confirm("Delete this backup?")) {
                      void run(b.name, () => api(base, { method: "DELETE", json: { name: b.name } }), "Backup deleted.");
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
