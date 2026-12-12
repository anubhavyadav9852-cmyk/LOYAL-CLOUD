"use client";

type ServerStatsProps = {
  cpu: number;
  memory: number;
  disk: number;
  networkIn: string;
  networkOut: string;
};

export default function ServerStats({
  cpu,
  memory,
  disk,
  networkIn,
  networkOut,
}: ServerStatsProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
        gap: 20,
      }}
    >
      <ProgressCard
        title="CPU Usage"
        value={cpu}
        color="#2d8cff"
      />

      <ProgressCard
        title="Memory Usage"
        value={memory}
        color="#22c55e"
      />

      <ProgressCard
        title="Disk Usage"
        value={disk}
        color="#f59e0b"
      />

      <div
        className="card"
        style={{
          padding: 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: 20,
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            Network
          </h3>

          <StatRow
            label="Incoming"
            value={networkIn}
          />

          <StatRow
            label="Outgoing"
            value={networkOut}
          />
        </div>
      </div>
    </div>
  );
}

function ProgressCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <div
      className="card"
      style={{
        padding: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <span
          style={{
            color: "#b5c7e8",
          }}
        >
          {title}
        </span>

        <strong>{value}%</strong>
      </div>

      <div
        style={{
          height: 10,
          borderRadius
