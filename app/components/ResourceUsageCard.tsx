type ResourceUsageCardProps = {
  title: string;
  value: number;
  unit?: string;
  color?: string;
};

export default function ResourceUsageCard({
  title,
  value,
  unit = "%",
  color = "#2d8cff",
}: ResourceUsageCardProps) {
  const percentage = Math.max(0, Math.min(value, 100));

  return (
    <div
      className="card"
      style={{
        padding: "22px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: "#b5c7e8",
            fontWeight: 500,
          }}
        >
          {title}
        </span>

        <span
          style={{
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "18px",
          }}
        >
          {percentage}
          {unit}
        </span>
      </div>

      <div
        style={{
          width: "100%",
          height: "10px",
          background: "#16253f",
          borderRadius: "999px",
          overflow: "hidden",
          border: "1px solid #29446f",
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            background: color,
            borderRadius: "999px",
            transition: "width .3s ease",
          }}
        />
      </div>

      <span
        style={{
          color: "#9eb8dd",
          fontSize: "13px",
        }}
      >
        Live resource monitoring
      </span>
    </div>
  );
}
