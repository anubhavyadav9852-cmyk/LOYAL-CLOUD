"use client";

import {
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Server,
  Settings,
  Network,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@loyallp/ui";
import Logo from "./Logo";

const menu = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Servers", href: "/dashboard/servers", icon: Server },
  { name: "Files", href: "/dashboard/files", icon: FolderOpen },
  { name: "Nodes", href: "/dashboard/nodes", icon: Network },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        className={cn(
          "glass fixed inset-y-0 left-0 z-40 flex w-72 flex-col rounded-none border-y-0 border-l-0 p-6 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-8 flex items-center justify-between">
          <Logo href="/dashboard" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:text-fg lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          {menu.map(({ name, href, icon: Icon }) => {
            const active =
              href === "/dashboard" ? pathname === href : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                  active
                    ? "bg-primary text-white shadow-lg shadow-primary/30"
                    : "text-muted hover:bg-primary-soft hover:text-fg",
                )}
              >
                <Icon size={18} />
                {name}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-danger transition hover:bg-danger/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>
    </>
  );
}
