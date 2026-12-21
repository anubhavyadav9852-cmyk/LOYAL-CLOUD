"use client";

import type { FileEntry } from "@loyallp/types";
import { ChevronRight, File as FileIcon, Folder, FolderPlus, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import Button from "../Button";
import { api, errorMessage, formatBytes } from "../../lib/client";

const join = (dir: string, name: string) => (dir ? `${dir}/${name}` : name);

export default function FilesTab({ serverId }: { serverId: string }) {
  const base = `/api/servers/${serverId}/wings`;
  const [dir, setDir] = useState("");
  const [files, setFiles] = useState<FileEntry[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ path: string; content: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ files: FileEntry[] }>(`${base}/files?path=${encodeURIComponent(dir)}`);
      setFiles(data.files);
      setError("");
    } catch (err) {
      setFiles([]);
      setError(errorMessage(err));
    }
  }, [base, dir]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function open(entry: FileEntry) {
    if (entry.type === "dir") {
      setDir(join(dir, entry.name));
      return;
    }
    const path = join(dir, entry.name);
    try {
      const { content } = await api<{ content: string }>(`${base}/files/content?path=${encodeURIComponent(path)}`);
      setEditing({ path, content });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const crumbs = dir ? dir.split("/") : [];

  if (editing) {
    return (
      <div className="space-y-3">
        <p className="font-mono text-sm text-muted">{editing.path}</p>
        <textarea
          value={editing.content}
          onChange={(e) => setEditing({ ...editing, content: e.target.value })}
          spellCheck={false}
          className="field h-[420px] font-mono text-xs"
        />
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <div className="flex gap-2">
          <Button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await api(`${base}/files/content?path=${encodeURIComponent(editing.path)}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/octet-stream" },
                  body: editing.content,
                });
                setEditing(null);
              })
            }
          >
            Save
          </Button>
          <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <button type="button" onClick={() => setDir("")} className="font-medium text-primary hover:underline">
            /
          </button>
          {crumbs.map((part, i) => (
            <span key={i} className="flex items-center gap-1">
              <ChevronRight size={14} className="text-muted" />
              <button
                type="button"
                onClick={() => setDir(crumbs.slice(0, i + 1).join("/"))}
                className="font-medium text-primary hover:underline"
              >
                {part}
              </button>
            </span>
          ))}
        </nav>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => {
              const name = prompt("Folder name");
              if (name) void run(() => api(`${base}/files/mkdir`, { method: "POST", json: { path: join(dir, name) } }));
            }}
          >
            <FolderPlus size={16} /> New folder
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => uploadRef.current?.click()}>
            <Upload size={16} /> Upload
          </Button>
          <input
            ref={uploadRef}
            type="file"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              void run(() =>
                api(`${base}/files/content?path=${encodeURIComponent(join(dir, file.name))}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/octet-stream" },
                  body: file,
                }),
              );
            }}
          />
        </div>
      </div>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

      <div className="glass divide-y divide-border/60 overflow-hidden p-0">
        {files === null && <p className="p-4 text-sm text-muted">Loading...</p>}
        {files?.length === 0 && !error && <p className="p-4 text-sm text-muted">This folder is empty.</p>}
        {files?.map((f) => (
          <div key={f.name} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-primary-soft">
            <button type="button" onClick={() => open(f)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              {f.type === "dir" ? <Folder size={16} className="text-primary" /> : <FileIcon size={16} className="text-muted" />}
              <span className="truncate">{f.name}</span>
            </button>
            <span className="hidden w-20 text-right text-xs text-muted sm:block">
              {f.type === "file" ? formatBytes(f.size) : ""}
            </span>
            <button
              type="button"
              className="text-xs text-muted hover:text-fg"
              onClick={() => {
                const to = prompt("New name or path", join(dir, f.name));
                if (to && to !== join(dir, f.name)) {
                  void run(() => api(`${base}/files/rename`, { method: "POST", json: { from: join(dir, f.name), to } }));
                }
              }}
            >
              Rename
            </button>
            <button
              type="button"
              aria-label={`Delete ${f.name}`}
              className="text-danger"
              onClick={() => {
                if (confirm(`Delete "${f.name}"? This cannot be undone.`)) {
                  void run(() => api(`${base}/files/delete`, { method: "POST", json: { path: join(dir, f.name) } }));
                }
              }}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
