"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Button from "../Button";
import { api, errorMessage } from "../../lib/client";

const MAX_LINES = 1000;
// Strips terminal colour/cursor escape sequences from Minecraft output.
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;

export default function ConsoleTab({ serverId }: { serverId: string }) {
  const [lines, setLines] = useState<string[]>([]);
  const [status, setStatus] = useState<"connecting" | "connected" | "closed">("connecting");
  const [error, setError] = useState("");
  const [command, setCommand] = useState("");
  const [attempt, setAttempt] = useState(0);

  const socketRef = useRef<WebSocket | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const partialRef = useRef("");

  const append = useCallback((text: string) => {
    const joined = partialRef.current + text.replace(ANSI, "").replace(/\r/g, "");
    const parts = joined.split("\n");
    partialRef.current = parts.pop() ?? "";
    if (parts.length === 0) return;
    setLines((prev) => [...prev, ...parts].slice(-MAX_LINES));
  }, []);

  useEffect(() => {
    let cancelled = false;
    let ws: WebSocket | null = null;

    setStatus("connecting");
    setError("");
    setLines([]);
    partialRef.current = "";

    (async () => {
      try {
        const { url } = await api<{ url: string }>(`/api/servers/${serverId}/console`);
        if (cancelled) return;

        ws = new WebSocket(url);
        socketRef.current = ws;

        ws.onopen = () => setStatus("connected");
        ws.onclose = () => !cancelled && setStatus("closed");
        ws.onerror = () =>
          !cancelled &&
          setError(
            "Could not connect to the node. If this panel uses https, the node must use https (wss) too.",
          );
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as { type: string; data: string };
            if (msg.type === "log") append(msg.data);
            else if (msg.type === "error") setError(msg.data);
          } catch {
            // ignore malformed frames
          }
        };
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err));
          setStatus("closed");
        }
      }
    })();

    return () => {
      cancelled = true;
      ws?.close();
    };
  }, [serverId, attempt, append]);

  useEffect(() => {
    const box = boxRef.current;
    if (box && stickRef.current) box.scrollTop = box.scrollHeight;
  }, [lines]);

  function onScroll() {
    const box = boxRef.current;
    if (!box) return;
    stickRef.current = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  }

  function onSend(e: FormEvent) {
    e.preventDefault();
    const text = command.trim();
    const ws = socketRef.current;
    if (!text || !ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "command", data: text }));
    setCommand("");
  }

  return (
    <div className="space-y-3">
      <div
        ref={boxRef}
        onScroll={onScroll}
        className="h-[420px] overflow-y-auto rounded-xl border border-border bg-black/80 p-4 font-mono text-xs leading-relaxed text-green-200"
      >
        {lines.length === 0 && (
          <p className="text-muted">
            {status === "connecting" ? "Connecting..." : "No output yet. Start the server to see its console."}
          </p>
        )}
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap break-all">{line}</div>
        ))}
      </div>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

      <form onSubmit={onSend} className="flex gap-2">
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          disabled={status !== "connected"}
          placeholder={status === "connected" ? "Type a command, e.g. say hello" : "Not connected"}
          maxLength={1000}
          className="field font-mono"
          autoComplete="off"
        />
        <Button type="submit" disabled={status !== "connected"}>Send</Button>
        {status === "closed" && (
          <Button type="button" variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
            Reconnect
          </Button>
        )}
      </form>
    </div>
  );
}
