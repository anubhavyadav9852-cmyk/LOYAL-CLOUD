type ServerStatus = "Running" | "Stopped" | "Starting" | "Offline";

type ServerCardProps = {
  name: string;
  type: string;
  version: string;
  players: string;
  ram: string;
  cpu: string;
  status: ServerStatus;
};

export default function ServerCard({
  name,
  type,
  version,
  players,
  ram,
  cpu,
  status,
}: ServerCardProps) {
  const statusColor = {
    Running: "#22c55e",
    Starting: "#f59e0b",
    Stopped: "#ef4444",
    Offline: "#64748b",
  }[status];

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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {name}
          </h2>

          <p
            style={{
              color: "#9eb8dd",
              marginTop: 4,
            }}
          >
            {type} • {version}
          </p>
        </div>

        <span
          style={{
            background: `${statusColor}20`,
            color: statusColor,
            border: `1px solid ${statusColor}`,
            borderRadius: 999,
            padding: "6px 14px",
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          {status}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))",
          gap: 16,
        }}
      >
        <Info label="Players" value={players} />
        <Info label="RAM" value={ram} />
        <Info label="CPU" value={cpu} />
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <button className="primary-btn">
          Open Console
        </button>

        <button className="secondary-btn">
          Manage
        </button>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p
        style={{
          color
