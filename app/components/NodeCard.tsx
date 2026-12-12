type NodeStatus = "Online" | "Offline" | "Maintenance";

type NodeCardProps = {
  name: string;
  location: string;
  status: NodeStatus;
  cpu: number;
  memory: number;
  disk: number;
  servers: number;
};

export default function NodeCard({
  name,
  location,
  status,
  cpu,
  memory,
  disk,
  servers,
}: NodeCardProps) {
  const statusColor = {
    Online: "#22c55e",
    Offline: "#ef4444",
    Maintenance: "#f59e0b",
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
          alignItems: "flex-start",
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
            {location}
          </p>
        </div>

        <span
          style={{
            background: `${statusColor}20`,
            color: statusColor,
            border: `1px solid ${statusColor}`,
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {status}
        </span>
      </div>

      <UsageRow label="CPU" value={cpu} color="#2d8cff" />
      <UsageRow label="Memory"value={
