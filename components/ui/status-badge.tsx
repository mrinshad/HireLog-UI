import * as React from "react";
import { cn } from "@/lib/utils";

export type ApplicationStatus =
  | "Interested"
  | "Planned"
  | "Applied"
  | "Screening"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Ghosted"
  | "Withdrawn"
  | string;

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: ApplicationStatus;
  size?: "sm" | "default" | "lg";
  withDot?: boolean;
}

const statusConfig: Record<
  string,
  {
    bg: string;
    text: string;
    border: string;
    dot: string;
    label?: string;
  }
> = {
  applied: {
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-500/20 dark:border-blue-500/30",
    dot: "bg-blue-500",
  },
  screening: {
    bg: "bg-purple-500/10 dark:bg-purple-500/15",
    text: "text-purple-700 dark:text-purple-300",
    border: "border-purple-500/20 dark:border-purple-500/30",
    dot: "bg-purple-500",
  },
  interview: {
    bg: "bg-amber-500/10 dark:bg-amber-500/15",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-500/20 dark:border-amber-500/30",
    dot: "bg-amber-500 animate-pulse",
  },
  offer: {
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-500/20 dark:border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  rejected: {
    bg: "bg-rose-500/10 dark:bg-rose-500/15",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-500/20 dark:border-rose-500/30",
    dot: "bg-rose-500",
  },
  interested: {
    bg: "bg-slate-500/10 dark:bg-slate-500/15",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-500/20 dark:border-slate-500/30",
    dot: "bg-slate-400",
  },
  planned: {
    bg: "bg-cyan-500/10 dark:bg-cyan-500/15",
    text: "text-cyan-700 dark:text-cyan-300",
    border: "border-cyan-500/20 dark:border-cyan-500/30",
    dot: "bg-cyan-500",
  },
  ghosted: {
    bg: "bg-zinc-500/10 dark:bg-zinc-500/15",
    text: "text-zinc-600 dark:text-zinc-400",
    border: "border-zinc-500/20 dark:border-zinc-500/30",
    dot: "bg-zinc-400",
  },
  withdrawn: {
    bg: "bg-neutral-500/10 dark:bg-neutral-500/15",
    text: "text-neutral-600 dark:text-neutral-400",
    border: "border-neutral-500/20 dark:border-neutral-500/30",
    dot: "bg-neutral-400",
  },
};

const defaultConfig = {
  bg: "bg-secondary",
  text: "text-secondary-foreground",
  border: "border-border",
  dot: "bg-muted-foreground",
};

export function StatusBadge({
  status,
  size = "default",
  withDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const normalized = (status || "").toLowerCase().trim();
  const config = statusConfig[normalized] || defaultConfig;

  const sizeClasses = {
    sm: "text-[11px] px-2 py-0.5 gap-1.5",
    default: "text-xs px-2.5 py-1 gap-1.5 font-medium",
    lg: "text-sm px-3.5 py-1.5 gap-2 font-medium",
  }[size];

  const dotSize = {
    sm: "w-1.5 h-1.5",
    default: "w-1.5 h-1.5",
    lg: "w-2 h-2",
  }[size];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border transition-colors select-none font-medium whitespace-nowrap",
        config.bg,
        config.text,
        config.border,
        sizeClasses,
        className
      )}
      {...props}
    >
      {withDot && (
        <span
          className={cn("rounded-full shrink-0", dotSize, config.dot)}
          aria-hidden="true"
        />
      )}
      <span>{status || "Unknown"}</span>
    </span>
  );
}

export function getStatusDotColor(status: string): string {
  const normalized = (status || "").toLowerCase().trim();
  return statusConfig[normalized]?.dot || "bg-muted-foreground";
}

export function getStatusProgressColor(status: string): string {
  switch ((status || "").toLowerCase()) {
    case "offer":
      return "bg-emerald-500";
    case "interview":
      return "bg-amber-500";
    case "screening":
      return "bg-purple-500";
    case "applied":
      return "bg-blue-500";
    case "planned":
      return "bg-cyan-500";
    case "interested":
      return "bg-slate-400";
    case "rejected":
      return "bg-rose-500";
    case "ghosted":
    case "withdrawn":
      return "bg-zinc-400";
    default:
      return "bg-primary";
  }
}
