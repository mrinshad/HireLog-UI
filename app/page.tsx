import Link from "next/link";
import { Suspense } from "react";
import {
  Briefcase,
  Building2,
  TrendingUp,
  Mail,
  Clock,
  CheckCircle2,
  ArrowRight,
  Target,
  Plus,
  ArrowUpRight,
  Sparkles,
  Zap,
  Layers,
  Calendar,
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
    <div className="space-y-8 w-full">
      {/* ── Page Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-border/60">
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

      {/* ── Quick Hub Navigation Chips ── */}
      <div className={cn(enter, "flex flex-wrap items-center gap-2 text-xs")}>
        <Link
          href="/applications"
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "h-8 px-3 text-xs font-medium gap-1.5"
          )}
        >
          <TrendingUp className="h-3.5 w-3.5 text-primary" />
          Master Tracker
        </Link>
        <Link
          href="/applications/follow-up"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-8 px-3 text-xs font-medium gap-1.5 hover:bg-muted/60"
          )}
        >
          <Clock className="h-3.5 w-3.5 text-amber-500" />
          Follow-up Needed
        </Link>
        <Link
          href="/roles"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-8 px-3 text-xs font-medium gap-1.5 hover:bg-muted/60"
          )}
        >
          <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
          Saved Roles
        </Link>
        <Link
          href="/companies"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-8 px-3 text-xs font-medium gap-1.5 hover:bg-muted/60"
          )}
        >
          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
          Companies
        </Link>
        <Link
          href="/communications"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-8 px-3 text-xs font-medium gap-1.5 hover:bg-muted/60"
          )}
        >
          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          Communications Log
        </Link>
      </div>

      {/* ── Tier 1: Executive KPI Metrics Strip ── */}
      <Suspense fallback={<StatsSkeleton />}>
        <StatsSection />
      </Suspense>

      {/* ── Tier 2: Visual Intelligence & Charts ── */}
      <Suspense fallback={<ChartsSkeleton />}>
        <AnalyticsSection />
      </Suspense>

      {/* ── Tier 3: Organized Action Workspace ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Tabbed Action Workspace */}
        <div className="lg:col-span-2 space-y-4">
          <Suspense fallback={<TabsSkeleton />}>
            <ActionHubSection />
          </Suspense>
        </div>

        {/* Right 1 Column: Communications Activity Stream & Search Insights */}
        <div className="space-y-6">
          {/* Communications stream */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Recent Communications
              </h2>
              <Link
                href="/communications"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
              >
                All records <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Suspense fallback={<RecentCommunicationsSkeleton />}>
              <RecentCommunicationsSection />
            </Suspense>
          </div>

          {/* Actionable Strategy Tip Card */}
          <div className="rounded-xl border border-border/60 bg-gradient-to-br from-primary/5 via-card to-card p-5 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <Lightbulb className="h-4 w-4" />
              <span>Search Velocity Tip</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Applications with prompt follow-ups within 5 business days after screening convert to interview rounds at significantly higher rates.
            </p>
            <div className="pt-1">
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
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tier 1: KPI Stats Strip                                                     */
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
/* Tier 2: Analytics & Interactive Charts Section                              */
/* -------------------------------------------------------------------------- */

async function AnalyticsSection() {
  const [pipelineData, statsData] = await Promise.all([
    getPipelineCounts(),
    getDashboardStats(),
  ]);

  const total = statsData?.total_applications || 0;

  return (
    <div className={cn(enter, "grid grid-cols-1 lg:grid-cols-3 gap-6")}>
      <div className="lg:col-span-2">
        <PipelineChart pipelineData={pipelineData} totalApplications={total} />
      </div>
      <div>
        <StatusDonutChart pipelineData={pipelineData} totalApplications={total} />
      </div>
    </div>
  );
}

function ChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tier 3: Action Hub Section (Tabbed Workspace)                               */
/* -------------------------------------------------------------------------- */

async function ActionHubSection() {
  const [followUpRes, allApps, companies, roles] = await Promise.all([
    getApplicationsPaginated({
      offset: 0,
      pageSize: 10,
      status: "Applied,Screening,Interview,Offer",
    }),
    getApplications(),
    getCompanies(),
    getRoles(),
  ]);

  const recentApps = [...allApps]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 10);

  return (
    <div className={enter}>
      <DashboardTabs
        followUpApplications={followUpRes.data}
        recentApplications={recentApps}
        companies={companies}
        roles={roles}
      />
    </div>
  );
}

function TabsSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
      <div className="flex gap-2">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-8 w-32 rounded-lg" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Recent Communications Stream                                               */
/* -------------------------------------------------------------------------- */

async function RecentCommunicationsSection() {
  const result = await getCommunicationsPaginated({ offset: 0, pageSize: 4 });
  const communications = result.data;

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card overflow-hidden divide-y divide-border/50")}>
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
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(comm.communication_date).toLocaleDateString()}
              </span>
              <span>•</span>
              <span>{comm.type}</span>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

function RecentCommunicationsSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4 space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
  );
}