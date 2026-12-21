"use client";

type ConsoleProps = {
  serverName: string;
  status: "Running" | "Stopped" | "Starting";
  logs?: string[];
};

export default function Console({
  serverName,
  status,
  logs = [
    "[Server] Starting Minecraft Server...",
    "[Server] Loading Paper 1.21.11...",
    "[INFO] Preparing level...",
    "[INFO] Done (2.814s)! Type help for commands.",
  ],
}: ConsoleProps) {
  const statusColor =
    status === "Running"
      ? "#22c55e"
      : status === "Starting"
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div
      className="card"
      style={{
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid #29446f",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {serverName} Console
          </h3>

          <p
            style={{
              color: "#9eb8dd",
              marginTop: 4,
            }}
          >
            Live server console
          </p>
        </div>

        <span
          style={{
            color: statusColor,
            fontWeight: 700,
          }}
        >
          ● {status}
        </span>
      </div>

      <div
        style={{
          background: "#050b15",
          padding: "18px",
          height: "380px",
          overflowY: "auto",
          fontFamily: "monospace",
          fontSize: "14px",
          lineHeight: 1.
