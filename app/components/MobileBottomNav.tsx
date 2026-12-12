"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    name: "Home",
    href: "/",
  },
  {
    name: "Servers",
    href: "/servers",
  },
  {
    name: "Nodes",
    href: "/nodes",
  },
  {
    name: "Files",
    href: "/files",
  },
  {
    name: "Account",
    href: "/account",
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="llp-mobile-nav">
        {items.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`llp-mobile-item ${active ? "active" : ""}`}
            >
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <style jsx>{`
        .llp-mobile-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 68px;
          background: rgba(11, 22, 40, 0.97);
          backdrop-filter: blur(18px);
          border-top: 1px solid #29446f;
          display: flex;
          justify-content: space-around;
          align-items: center;
          z-index: 999;
        }

        .llp-mobile-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #9eb8dd;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s;
          width: 100%;
          height: 100%;
        }

        .llp-mobile-item.active {
          color: #2d8cff;
        }

        @media (min-width: 1024px) {
          .llp-mobile-nav {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
