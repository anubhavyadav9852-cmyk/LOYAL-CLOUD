import { ReactNode } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <>
      <Navbar />

      <div
        style={{
          display: "flex",
          minHeight: "calc(100vh - 72px)",
        }}
      >
        <div
          style={{
            display: "none",
          }}
          className="desktop-sidebar"
        >
          <Sidebar />
        </div>

        <main
          style={{
            flex: 1,
            padding: "24px",
            width: "100%",
          }}
        >
          {children}
        </main>
      </div>

      <style jsx>{`
        @media (min-width: 1024px) {
          .desktop-sidebar {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
}
