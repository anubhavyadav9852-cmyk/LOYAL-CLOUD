"use client";

type ServerControlsProps = {
  status: "Running" | "Stopped" | "Starting";
};

export default function ServerControls({
  status,
}: ServerControlsProps) {
  const running = status === "Running";
  const starting = status === "Starting";

  return (
    <div
      className="card"
      style={{
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div>
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          Server Controls
        </h2>

        <p
          style={{
            color: "#9eb8dd",
          }}
        >
          Manage your Minecraft server instantly.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 14,
        }}
      >
        <button
          className="primary-btn"
          disabled={running || starting}
        >
          ▶ Start
        </button>

        <button
          className="secondary-btn"
          disabled={!running}
        >
          ■ Stop
        </button>

        <button
          className="secondary-btn"
          disabled={!running}
        >
          ↻ Restart
        </button>

        <button
          className="secondary-btn"
          disabled={!running}
        >
          ⚡ Kill
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
          gap: 16,
        }}
      >
        <InfoCard
          title="Status"
          value={status}
          color={
            running
              ? "#22c55e"
              : starting
              ? "#f59e0b"
              : "#ef4444"
          }
        />

        <InfoCard
          title="Node"
          value="Node-01"
        />

        <InfoCard
          title="Uptime"
          value="3 Days 12 Hours"
        />

        <InfoCard
          title="Players"
          value="24 / 100"
        />
      </div>
    </div>
  );
}

function InfoCard({
  title,
  value,
  color = "#ffffff",
}: {
  title: string;
  value: string;
  color?: string;
}) {
  return (
    <div
      style={{
        background: "#16253f",
        border: "1px solid #29446f",
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div
        style={{
          color: "#9eb8dd",
          fontSize: 13,
          marginBottom: 6,
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontWeight: 700,
          fontSize: 18,
          color,
        }}
      >
        {value}
      </div>
    </div>
  );
}
