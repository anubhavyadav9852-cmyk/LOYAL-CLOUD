import Link from "next/link";
import { cn } from "@loyallp/ui";

type LogoProps = {
  size?: "sm" | "lg";
  href?: string;
  className?: string;
};

export default function Logo({ size = "sm", href = "/", className }: LogoProps) {
  const big = size === "lg";

  return (
    <Link href={href} className={cn("inline-flex items-center gap-3", className)}>
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className={big ? "h-14 w-14" : "h-9 w-9"}
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <path
          d="M18 40a10 10 0 0 1 2-19.8A14 14 0 0 1 47 24a8.5 8.5 0 0 1-1 17H18z"
          fill="#fff"
        />
      </svg>
      <span className="leading-tight">
        <span className={cn("block font-extrabold text-primary", big ? "text-3xl" : "text-lg")}>
          LoyalLP
        </span>
        <span className={cn("block text-muted", big ? "text-sm" : "text-xs")}>Cloud</span>
      </span>
    </Link>
  );
}
