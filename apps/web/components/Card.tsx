import { cn } from "@loyallp/ui";
import type { HTMLAttributes, ReactNode } from "react";

type CardProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export default function Card({ children, className, ...rest }: CardProps) {
  return (
    <div className={cn("glass p-6", className)} {...rest}>
      {children}
    </div>
  );
}
