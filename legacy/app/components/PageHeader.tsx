type PageHeaderProps = {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
};

export default function PageHeader({
  title,
  subtitle,
  action,
}: PageHeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "20px",
        flexWrap: "wrap",
        marginBottom: "28px",
      }}
    >
      <div>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: 800,
            color: "#ffffff",
            marginBottom: "8px",
          }}
        >
          {title}
        </h1>

        <p
          style={{
            color: "#9eb8dd",
            fontSize: "15px",
            lineHeight: 1.6,
            maxWidth: "650px",
          }}
        >
          {subtitle}
        </p>
      </div>

      {action && (
        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
          }}
        >
          {action}
        </div>
      )}
    </div>
  );
}
