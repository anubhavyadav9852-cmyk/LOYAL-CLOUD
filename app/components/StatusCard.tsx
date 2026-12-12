type StatusCardProps = {
  title: string;
  value: string;
  color?: string;
};

export default function StatusCard({
  title,
  value,
  color = "#22c55e",
}: StatusCardProps) {
  return (
    <div
      className="card"
      style={{
        padding: "18px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <div>
        <p
          style={{
            color: "#b5c7e8",
            fontSize: "14px",
            marginBottom: "6px",
          }}
        >
          {title}
        </p>

        <h3
          style={{
            color: "#ffffff",
            fontSize: "18px",
            fontWeight: 700,
          }}
        >
          {value}
        </h3>
      </div>

      <div
        style={{
          width: "12px",
          height: "12px",
          borderRadius: "999px",
          background: color,
          boxShadow: `0 0 12px ${color}`,
          flexShrink: 0,
        }}
      />
    </div>
  );
}
