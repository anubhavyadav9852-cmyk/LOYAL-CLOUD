"use client";

import type { ModrinthHit, PluginFile, ServerType } from "@loyallp/types";
import { Download, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "../Button";
import { api, errorMessage, formatBytes } from "../../lib/client";

const SUPPORTED: ServerType[] = ["PAPER", "PURPUR", "VELOCITY", "BUNGEECORD"];

export default function PluginsTab({ serverId, type }: { serverId: string; type: ServerType }) {
  const base = `/api/servers/${serverId}`;
  const [installed, setInstalled] = useState<PluginFile[]>([]);
  const [hits, setHits] = useState<ModrinthHit[]>([]);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadInstalled = useCallback(async () => {
    try {
      setInstalled((await api<{ plugins: PluginFile[] }>(`${base}/wings/plugins`)).plugins);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [base]);

  const search = useCallback(
    async (q: string) => {
      setSearching(true);
      try {
        setHits((await api<{ hits: ModrinthHit[] }>(`${base}/modrinth?q=${encodeURIComponent(q)}`)).hits);
        setError("");
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setSearching(false);
      }
    },
    [base],
  );

  useEffect(() => {
    if (!SUPPORTED.includes(type)) return;
    void loadInstalled();
    void search("");
  }, [type, loadInstalled, search]);

  if (!SUPPORTED.includes(type)) {
    return (
      <p className="text-sm text-muted">
        The plugin manager supports Paper, Purpur, Velocity and BungeeCord servers. Mod installation for {type.toLowerCase()} servers is not available yet; use the Files tab to upload mods.
      </p>
    );
  }

  async function onInstall(hit: ModrinthHit) {
    setBusyId(hit.projectId);
    setError("");
    setNotice("");
    try {
      const res = await api<{ plugin: { name: string } }>(`${base}/modrinth`, {
        method: "POST",
        json: { projectId: hit.projectId },
      });
      setNotice(`Installed ${res.plugin.name}. Restart the server to load it.`);
      await loadInstalled();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function onRemove(name: string) {
    if (!confirm(`Remove ${name}?`)) return;
    try {
      await api(`${base}/wings/plugins`, { method: "DELETE", json: { name } });
      await loadInstalled();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      {notice && <p className="text-sm font-medium text-success">{notice}</p>}

      <section className="space-y-2">
        <h3 className="font-semibold">Installed ({installed.length})</h3>
        {installed.length === 0 ? (
          <p className="text-sm text-muted">No plugins installed.</p>
        ) : (
          <div className="glass divide-y divide-border/60 overflow-hidden p-0">
            {installed.map((p) => (
              <div key={p.name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="truncate">{p.name}</span>
                <span className="flex items-center gap-4">
                  <span className="text-xs text-muted">{formatBytes(p.size)}</span>
                  <button type="button" aria-label={`Remove ${p.name}`} className="text-danger" onClick={() => onRemove(p.name)}>
                    <Trash2 size={15} />
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold">Find plugins on Modrinth</h3>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void search(query);
          }}
          className="flex gap-2"
        >
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search plugins..." className="field" />
          <Button type="submit" disabled={searching}>{searching ? "..." : "Search"}</Button>
        </form>

        <div className="grid gap-3 md:grid-cols-2">
          {hits.map((hit) => (
            <div key={hit.projectId} className="glass flex gap-3 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {hit.iconUrl ? <img src={hit.iconUrl} alt="" className="h-12 w-12 rounded-lg" /> : <div className="h-12 w-12 rounded-lg bg-primary-soft" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{hit.title}</p>
                <p className="line-clamp-2 text-xs text-muted">{hit.description}</p>
                <p className="mt-1 text-xs text-muted">by {hit.author} · {hit.downloads.toLocaleString()} downloads</p>
              </div>
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => onInstall(hit)}
                aria-label={`Install ${hit.title}`}
                className="self-center rounded-xl bg-primary p-2.5 text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {busyId === hit.projectId ? "..." : <Download size={16} />}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
