export default function HomePage() {
  return (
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
                fontSize: "clamp(2rem, 5vw, 3.8rem)",
                fontWeight: 800,
                lineHeight: 1.1,
              }}
            >
              Professional Minecraft
              <br />
              Hosting Panel
            </h1>

            <p
              style={{
                color: "#b5c7e8",
                maxWidth: "700px",
                marginTop: "18px",
                lineHeight: 1.7,
                fontSize: "1.05rem",
              }}
            >
              Deploy Paper, Purpur, Velocity, BungeeCord, Forge, Fabric and
              Vanilla servers with a modern blue-themed control panel built for
              speed, security and simplicity.
            </p>

            <div
              style={{
                display: "flex",
                gap: "14px",
                marginTop: "28px",
                flexWrap: "wrap",
              }}
            >
              <button className="primary-btn">Create Server</button>
              <button className="secondary-btn">View Nodes</button>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: "24px",
              width: "320px",
              minHeight: "220px",
            }}
          >
            <h3
              style={{
                marginBottom: "20px",
              }}
