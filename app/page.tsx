import Link from "next/link";
import { Suspense } from "react";
import {
  Briefcase,
  Building2,
  TrendingUp,
  Mail,
  CheckCircle2,
  ArrowRight,
  Target,
  Plus,
  ArrowUpRight,
  Sparkles,
  Lightbulb,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  getDashboardStats,
  getPipelineCounts,
  getApplications,
  getApplicationsPaginated,
  getRoles,
  getCompanies,
  getCommunicationsPaginated,
} from "@/lib/api";
import { PipelineChart } from "@/components/dashboard/pipeline-chart";
import { StatusDonutChart } from "@/components/dashboard/status-donut-chart";
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs";

const enter = "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-backwards";

export default function DashboardPage() {
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6 w-full">
      {/* ── Page Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>{currentDate}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Job Search Command Center
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Track candidate velocity, interview conversions, and recruiter communications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/roles/new"
            className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 font-medium" })}
          >
            <Briefcase className="h-4 w-4 mr-1.5 text-muted-foreground" />
            Add Role
          </Link>
          <Link
            href="/companies/new"
            className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 font-medium" })}
          >
            <Building2 className="h-4 w-4 mr-1.5 text-muted-foreground" />
            Add Company
          </Link>
          <Link
            href="/applications/new"
            className={buttonVariants({ variant: "default", size: "sm", className: "h-9 font-medium shadow-xs" })}
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Track Application
          </Link>
        </div>
      </div>

      {/* ── Bento Row 1: Executive KPI Metrics Strip ── */}
      <Suspense fallback={<StatsSkeleton />}>
        <StatsSection />
      </Suspense>

      {/* ── Bento Grid: Unified 3-Column Layout ── */}
      <Suspense fallback={<BentoGridSkeleton />}>
        <BentoGridSection />
      </Suspense>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Bento Row 1: KPI Stats Strip                                               */
/* -------------------------------------------------------------------------- */

async function StatsSection() {
  const statsData = await getDashboardStats();

  const safeNumber = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : 0);
  const safeRate = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? `${n}%` : "0%");

  const stats = [
    {
      title: "Total Tracked",
      value: safeNumber(statsData?.total_applications).toLocaleString(),
      icon: Briefcase,
      description: "Active search pipeline",
      href: "/applications",
    },
    {
      title: "In Interview",
      value: safeNumber(statsData?.in_interview).toLocaleString(),
      icon: Target,
      description: "Active interview rounds",
      highlight: true,
      href: "/applications?status=Interview",
    },
    {
      title: "Offers Received",
      value: safeNumber(statsData?.offers).toLocaleString(),
      icon: CheckCircle2,
      description: "Successful offers earned",
      href: "/applications?status=Offer",
    },
    {
      title: "Response Rate",
      value: safeRate(statsData?.response_rate),
      icon: Mail,
      description: "Recruiter reply conversion",
      href: "/applications?reply_received=true",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <Link
            key={stat.title}
            href={stat.href}
            className={cn(
              enter,
              "group block rounded-xl border border-border/70 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-xs hover:-translate-y-0.5",
              stat.highlight && "bg-gradient-to-br from-card via-card to-primary/5 border-primary/30"
            )}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                {stat.title}
              </span>
              <div className="rounded-lg bg-secondary/80 p-2 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground tabular-nums">
                {stat.value}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                View <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
          </Link>
        );
      })}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border/60 bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-7 rounded-md" />
          </div>
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Unified Bento Grid Section (Zero-gap 3-Column Layout)                     */
/* -------------------------------------------------------------------------- */

async function BentoGridSection() {
  const [pipelineData, statsData, followUpRes, allApps, companies, roles, commsRes] =
    await Promise.all([
      getPipelineCounts(),
      getDashboardStats(),
      getApplicationsPaginated({
        offset: 0,
        pageSize: 10,
        status: "Applied,Screening,Interview,Offer",
      }),
      getApplications(),
      getCompanies(),
      getRoles(),
      getCommunicationsPaginated({ offset: 0, pageSize: 4 }),
    ]);

  const total = statsData?.total_applications || 0;
  const recentApps = [...allApps]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 10);
  const communications = commsRes.data;

  return (
    <div className={cn(enter, "grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch")}>
      
      {/* ── Bento Tile 1: Pipeline Funnel & Conversion Velocity (Span 2) ── */}
      <div className="lg:col-span-2">
        <PipelineChart pipelineData={pipelineData} totalApplications={total} />
      </div>

      {/* ── Bento Tile 2: Status Distribution Donut (Span 1) ── */}
      <div className="lg:col-span-1">
        <StatusDonutChart pipelineData={pipelineData} totalApplications={total} />
      </div>

      {/* ── Bento Tile 3: Tabbed Action Workspace (Span 2) ── */}
      <div className="lg:col-span-2">
        <DashboardTabs
          followUpApplications={followUpRes.data}
          recentApplications={recentApps}
          companies={companies}
          roles={roles}
        />
      </div>

      {/* ── Bento Tile 4: Recent Communications Activity & Strategy Tip (Span 1) ── */}
      <div className="lg:col-span-1 flex flex-col justify-between gap-4">
        {/* Communications Stream Card */}
        <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between p-4 pb-3 border-b border-border/60">
              <h2 className="text-sm font-semibold text-foreground tracking-tight flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Recent Communications
              </h2>
              <Link
                href="/communications"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground h-6 px-1.5")}
              >
                All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="divide-y divide-border/50">
              {communications.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  No communications logged yet.
                </div>
              ) : (
                communications.map((comm) => (
                  <Link
                    key={comm.id}
                    href={`/communications/${comm.id}`}
                    className="block p-3.5 hover:bg-muted/40 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-xs text-foreground group-hover:text-primary transition-colors truncate">
                        {comm.subject || comm.type}
                      </span>
                      <Badge
                        variant={comm.direction === "Sent" ? "default" : "secondary"}
                        className="text-[10px] px-1.5 py-0 h-4 shrink-0 font-normal"
                      >
                        {comm.direction}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                      <span className="tabular-nums">
                        {new Date(comm.communication_date).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>{comm.type}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Actionable Strategy Tip Card */}
        <div className="rounded-xl border border-border/60 bg-gradient-to-br from-primary/5 via-card to-card p-4 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Search Velocity Tip</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Applications with prompt follow-ups within 5 business days convert to interview rounds at significantly higher rates.
          </p>
          <div className="pt-0.5">
            <Link
              href="/applications/follow-up"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Review follow-up queue <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
}

function BentoGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 rounded-xl border border-border/60 bg-card p-6 space-y-4">
        <Skeleton className="h-5 w-48" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-border/60 bg-card p-6 space-y-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-40 w-40 rounded-full mx-auto" />
      </div>
      <div className="lg:col-span-2 rounded-xl border border-border/60 bg-card p-5 space-y-4">
        <div className="flex gap-2">
          <Skeleton className="h-8 w-32 rounded-lg" />
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-border/60 bg-card p-4 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    </div>
  );
}