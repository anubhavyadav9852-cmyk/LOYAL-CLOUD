"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <header
      style={{
        width: "100%",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        backdropFilter: "blur(16px)",
        background: "rgba(8,17,31,0.85)",
        borderBottom: "1px solid #29446f",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: "72px",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background:
                "linear-gradient(135deg,#2d8cff 0%,#58a7ff 100%)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: "18px",
              boxShadow: "0 0 20px rgba(45,140,255,.35)",
            }}
          >
            L
          </div>

          <div>
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 700,
              }}
            >
              LoyalLP Cloud
            </h2>

            <p
              style={{
                fontSize: "12px",
                color: "#b5c7e8",
              }}
            >
              Minecraft Hosting Panel
            </p>
          </div>
        </Link>

        <nav
          style={{
            display: "flex",
            gap: "28px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Link href="/">Home</Link>
          <Link href="/servers">Servers</Link>
          <Link href="/nodes">Nodes</Link>
          <Link href="/backups">Backups</Link>
          <Link href="/settings">Settings</Link>

          <button className="primary-btn">Login</button>
        </nav>
      </div>
    </header>
  );
}
