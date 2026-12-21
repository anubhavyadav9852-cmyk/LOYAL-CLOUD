type StatCardProps = {
  title: string;
  value: string;
  description?: string;
};

export default function StatCard({
  title,
  value,
  description,
}: StatCardProps) {
  return (
    <div
      className="card"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        transition: "0.2s ease",
      }}
    >
      <span
        style={{
          color: "#b5c7e8",
          fontSize: "14px",
          fontWeight: 500,
        }}
      >
        {title}
      </span>

      <h2
        style={{
          fontSize: "32px",
          fontWeight: 800,
          color: "#ffffff",
        }}
      >
        {value}
      </h2>

      {description && (
        <p
          style={{
            color: "#7f9bc6",
            fontSize: "14px",
            lineHeight: 1.5,
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
}
