"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { name: "Dashboard", href: "/" },
  { name: "Servers", href: "/servers" },
  { name: "Nodes", href: "/nodes" },
  { name: "Schedules", href: "/schedules" },
  { name: "Backups", href: "/backups" },
  { name: "Files", href: "/files" },
  { name: "Databases", href: "/databases" },
  { name: "Users", href: "/users" },
  { name: "Activity", href: "/activity" },
  { name: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="card"
      style={{
        width: 270,
        minHeight: "100vh",
        borderRadius: 0,
        borderTop: 0,
        borderBottom: 0,
        borderLeft: 0,
        padding: 24,
        position: "sticky",
        top: 0,
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <h2
          style={{
            color: "#2d8cff",
            fontWeight: 800,
            fontSize: 24,
          }}
        >
          LoyalLP
        </h2>

        <p
          style={{
            color: "#b5c7e8",
            marginTop: 4,
            fontSize: 14,
          }}
        >
          Cloud Panel
        </p>
      </div>

      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {menu.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                background: active ? "#2d8cff" : "transparent",
                color: "#fff",
                fontWeight: active ? 700 : 500,
                border: active
                  ? "none"
                  : "1px solid transparent",
                transition: ".2s",
              }}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
