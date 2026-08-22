"use client";

import { useState } from "react";
import { PipelineCount } from "@/lib/api";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { PieChart, ArrowUpRight } from "lucide-react";

interface StatusDonutChartProps {
  pipelineData: PipelineCount[];
  totalApplications: number;
}

const CATEGORY_COLORS: Record<string, { stroke: string; fill: string; text: string }> = {
  Interview: { stroke: "#f59e0b", fill: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  Offer: { stroke: "#10b981", fill: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  Screening: { stroke: "#a855f7", fill: "bg-purple-500", text: "text-purple-600 dark:text-purple-400" },
  Applied: { stroke: "#3b82f6", fill: "bg-blue-500", text: "text-blue-600 dark:text-blue-400" },
  Interested: { stroke: "#64748b", fill: "bg-slate-500", text: "text-slate-600 dark:text-slate-400" },
  Planned: { stroke: "#6366f1", fill: "bg-indigo-500", text: "text-indigo-600 dark:text-indigo-400" },
  Rejected: { stroke: "#ef4444", fill: "bg-red-500", text: "text-red-600 dark:text-red-400" },
  Ghosted: { stroke: "#94a3b8", fill: "bg-slate-400", text: "text-slate-500" },
  Withdrawn: { stroke: "#6b7280", fill: "bg-gray-500", text: "text-gray-500" },
};

export function StatusDonutChart({ pipelineData, totalApplications }: StatusDonutChartProps) {
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const total = totalApplications || 0;
  const filteredData = pipelineData.filter((item) => item.count > 0);

  // SVG Donut calculation parameters
  const size = 160;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;
  const segments = filteredData.map((item) => {
    const percentage = total > 0 ? item.count / total : 0;
    const strokeDasharray = `${percentage * circumference} ${circumference}`;
    const strokeDashoffset = -currentOffset;
    currentOffset += percentage * circumference;
    const colors = CATEGORY_COLORS[item.status] || {
      stroke: "#64748b",
      fill: "bg-slate-500",
      text: "text-slate-500",
    };

    return {
      status: item.status,
      count: item.count,
      percentage: Math.round(percentage * 100),
      strokeDasharray,
      strokeDashoffset,
      color: colors.stroke,
      fill: colors.fill,
      textColor: colors.text,
    };
  });

  return (
    <div className="h-full flex flex-col justify-between rounded-xl border border-border/70 bg-card p-5 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
            <PieChart className="h-4 w-4 text-muted-foreground" />
            Status Distribution
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Share of active vs completed applications
          </p>
        </div>
      </div>

      {total === 0 ? (
        <div className="py-10 text-center text-xs text-muted-foreground">
          No application records to chart yet.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Donut graphic */}
          <div className="relative flex items-center justify-center py-2">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="transform -rotate-90"
            >
              {/* Background ring */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-muted/30"
              />

              {/* Segments */}
              {segments.map((seg) => (
                <circle
                  key={seg.status}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={hoveredStatus === seg.status ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  className="transition-all duration-300 cursor-pointer"
                  onMouseEnter={() => setHoveredStatus(seg.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                />
              ))}
            </svg>

            {/* Center Summary Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {hoveredStatus
                  ? segments.find((s) => s.status === hoveredStatus)?.count || total
                  : total}
              </span>
              <span className="text-[10px] text-muted-foreground uppercase font-medium tracking-wider">
                {hoveredStatus || "Total Apps"}
              </span>
            </div>
          </div>

          {/* Interactive Legend List */}
          <div className="space-y-1.5 pt-1">
            {segments.slice(0, 5).map((seg) => (
              <Link
                key={seg.status}
                href={`/applications?status=${seg.status}`}
                className={cn(
                  "flex items-center justify-between p-2 rounded-lg text-xs transition-all duration-150 group",
                  hoveredStatus === seg.status ? "bg-muted/60" : "hover:bg-muted/30"
                )}
                onMouseEnter={() => setHoveredStatus(seg.status)}
                onMouseLeave={() => setHoveredStatus(null)}
              >
                <div className="flex items-center gap-2">
                  <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", seg.fill)} />
                  <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                    {seg.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground text-[11px] tabular-nums">
                  <span>{seg.count}</span>
                  <span className="text-muted-foreground/60">({seg.percentage}%)</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
