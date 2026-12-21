import Navbar from "./components/Navbar";

function Status({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span style={{ color: "#b5c7e8" }}>{title}</span>

      <span
        style={{
          color,
          fontWeight: 700,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div
      className="card"
      style={{
        padding: "24px",
      }}
    >
      <p
        style={{
          color: "#b5c7e8",
          marginBottom: "10px",
        }}
      >
        {title}
      </p>

      <h2
        style={{
          fontSize: "32px",
          fontWeight: 800,
        }}
      >
        {value}
      </h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="container">
        <section
          className="card"
          style={{
            padding: "48px 32px",
            marginTop: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <p
                style={{
                  color: "#2d8cff",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "2px",
                  marginBottom: "10px",
                }}
              >
                LoyalLP Cloud
              </p>

              <h1
                style={{
                  fontSize: "clamp(2rem,5vw,3.8rem)",
                  fontWeight: 800,
                  lineHeight: 1.1,
                }}
              >
                Professional Minecraft
                <br />
                Hosting Panel
              </
