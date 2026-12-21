import type { PowerState } from "@loyallp/types";
import { cn } from "@loyallp/ui";

const styles: Record<PowerState, { label: string; dot: string; text: string }> = {
  running: { label: "Running", dot: "bg-success", text: "text-success" },
  starting: { label: "Starting", dot: "bg-warning", text: "text-warning" },
  stopping: { label: "Stopping", dot: "bg-warning", text: "text-warning" },
  offline: { label: "Offline", dot: "bg-muted", text: "text-muted" },
  missing: { label: "Not installed", dot: "bg-danger", text: "text-danger" },
  unknown: { label: "Node unreachable", dot: "bg-danger", text: "text-danger" },
};

export default function StatusBadge({ state }: { state: PowerState }) {
  const s = styles[state];
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", s.text)}>
      <span className={cn("h-2 w-2 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
