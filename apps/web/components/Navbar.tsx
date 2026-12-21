"use client";

import { Bell, Menu } from "lucide-react";
import { useSession } from "next-auth/react";
import ThemeToggle from "./ThemeToggle";

type NavbarProps = {
  onMenuClick: () => void;
};

/** Dashboard topbar: menu button (mobile), notifications, theme switch, user avatar. */
export default function Navbar({ onMenuClick }: NavbarProps) {
  const { data: session } = useSession();
  const name = session?.user?.name;

  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center justify-between rounded-none border-x-0 border-t-0 px-4 sm:px-6">
      <button
        type="button"
        aria-label="Open menu"
        onClick={onMenuClick}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/60 lg:hidden"
      >
        <Menu size={18} />
      </button>

      <div className="hidden text-sm text-muted lg:block">
        {name ? `Welcome back, ${name} 👋` : "Welcome back 👋"}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/60 transition hover:border-primary"
        >
          <Bell size={18} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        <ThemeToggle />

        <div
          title={name ?? undefined}
          aria-label="User avatar"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white"
        >
          {name ? name.charAt(0).toUpperCase() : "L"}
        </div>
      </div>
    </header>
  );
}
