"use client";

import { PipelineCount } from "@/lib/api";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight, CheckCircle2, TrendingUp, Users, Target, Award, Sparkles } from "lucide-react";

interface PipelineChartProps {
  pipelineData: PipelineCount[];
  totalApplications: number;
}

const STAGE_CONFIG: Record<
  string,
  { label: string; color: string; bgLight: string; icon: typeof TrendingUp }
> = {
  interested: {
    label: "Interested",
    color: "bg-slate-400 dark:bg-slate-500",
    bgLight: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
    icon: Sparkles,
  },
  planned: {
    label: "Planned",
    color: "bg-indigo-400 dark:bg-indigo-500",
    bgLight: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    icon: Sparkles,
  },
  applied: {
    label: "Applied",
    color: "bg-blue-500",
    bgLight: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    icon: Users,
  },
  screening: {
    label: "Screening",
    color: "bg-purple-500",
    bgLight: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    icon: TrendingUp,
  },
  interview: {
    label: "Interview",
    color: "bg-amber-500",
    bgLight: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    icon: Target,
  },
  offer: {
    label: "Offer",
    color: "bg-emerald-500",
    bgLight: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    icon: Award,
  },
};

const KEY_FUNNEL_STAGES = ["applied", "screening", "interview", "offer"];

export function PipelineChart({ pipelineData, totalApplications }: PipelineChartProps) {
  const countMap = new Map<string, number>();
  pipelineData.forEach((p) => {
    countMap.set(p.status.toLowerCase(), p.count);
  });

  const total = totalApplications || 1;
  const appliedCount = countMap.get("applied") || 0;
  const screeningCount = countMap.get("screening") || 0;
  const interviewCount = countMap.get("interview") || 0;
  const offerCount = countMap.get("offer") || 0;

  // Conversion rates relative to previous funnel steps
  const screeningConversion = appliedCount > 0 ? Math.round((screeningCount / appliedCount) * 100) : 0;
  const interviewConversion = screeningCount > 0 ? Math.round((interviewCount / screeningCount) * 100) : 0;
  const offerConversion = interviewCount > 0 ? Math.round((offerCount / interviewCount) * 100) : 0;

  return (
    <div className="h-full flex flex-col justify-between rounded-xl border border-border/70 bg-card p-5 sm:p-6 shadow-2xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-border/50">
        <div>
          <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Pipeline Funnel & Conversion Velocity
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stage-by-stage candidate throughput and conversion drop-offs
          </p>
        </div>
        <Link
          href="/applications"
          className="text-xs font-medium text-primary hover:underline flex items-center gap-1 shrink-0"
        >
          View full tracker <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Funnel Stage Metric Boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {KEY_FUNNEL_STAGES.map((stageKey) => {
          const config = STAGE_CONFIG[stageKey];
          const count = countMap.get(stageKey) || 0;
          const sharePercentage = Math.round((count / total) * 100);
          const Icon = config.icon;

          return (
            <Link
              key={stageKey}
              href={`/applications?status=${config.label}`}
              className="group relative rounded-xl border border-border/60 bg-muted/20 p-4 transition-all duration-200 hover:border-primary/40 hover:bg-muted/40"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span className="font-medium text-foreground flex items-center gap-1.5">
                  <span className={cn("h-2 w-2 rounded-full", config.color)} />
                  {config.label}
                </span>
                <span className="text-[11px] tabular-nums font-medium text-muted-foreground">
                  {sharePercentage}%
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                  {count}
                </span>
                <div className={cn("p-1.5 rounded-lg", config.bgLight)}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", config.color)}
                  style={{ width: `${Math.max(sharePercentage, count > 0 ? 8 : 0)}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Conversion Flow Rates Indicator */}
      <div className="rounded-lg border border-border/50 bg-secondary/30 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground font-medium text-[11px] uppercase tracking-wider">
          Funnel Conversions:
        </span>
        <div className="flex items-center gap-1 sm:gap-2 text-foreground font-medium">
          <span className="text-muted-foreground">Applied → Screen:</span>
          <span className="text-primary font-semibold tabular-nums">{screeningConversion}%</span>
        </div>
        <span className="text-border hidden sm:inline">•</span>
        <div className="flex items-center gap-1 sm:gap-2 text-foreground font-medium">
          <span className="text-muted-foreground">Screen → Interview:</span>
          <span className="text-purple-600 dark:text-purple-400 font-semibold tabular-nums">{interviewConversion}%</span>
        </div>
        <span className="text-border hidden sm:inline">•</span>
        <div className="flex items-center gap-1 sm:gap-2 text-foreground font-medium">
          <span className="text-muted-foreground">Interview → Offer:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">{offerConversion}%</span>
        </div>
      </div>
    </div>
  );
}
