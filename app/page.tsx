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
  Inbox,
  BarChart3,
  Calendar,
  Plus,
  ArrowUpRight,
  Layers,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, getStatusProgressColor } from "@/components/ui/status-badge";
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
            Job Search Pipeline
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Track your applications, interview rounds, and follow-ups in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/roles/new"
            className={buttonVariants({ variant: "outline", size: "sm", className: "h-9" })}
          >
            <Briefcase className="h-4 w-4 mr-1.5 text-muted-foreground" />
            Add Role
          </Link>
          <Link
            href="/companies/new"
            className={buttonVariants({ variant: "outline", size: "sm", className: "h-9" })}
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

      {/* ── Quick Navigation Hub ── */}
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
      </div>

      {/* ── Metric Summary Cards ── */}
      <Suspense fallback={<StatsSkeleton />}>
        <StatsSection />
      </Suspense>

      {/* ── Visual Pipeline Funnel ── */}
      <Suspense fallback={<PipelineFunnelSkeleton />}>
        <PipelineFunnelSection />
      </Suspense>

      {/* ── Main Two-Column Workflow Workspace ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ── Left Column: Primary Workflows (2 spans) ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Actionable Follow-up List */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  Active Follow-ups
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Applications currently between Applied and Offer stages.
                </p>
              </div>
              <Link
                href="/applications/follow-up"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Suspense fallback={<RecentApplicationsSkeleton />}>
              <FollowUpApplicationsSection />
            </Suspense>
          </div>

          {/* Recent Activity / Applications */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  Recent Application Activity
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Latest updates across all your job records.
                </p>
              </div>
              <Link
                href="/applications"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
              >
                Full list
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Suspense fallback={<RecentApplicationsSkeleton />}>
              <RecentApplicationsSection />
            </Suspense>
          </div>
        </div>

        {/* ── Right Column: Pipeline Status & Communications (1 span) ── */}
        <div className="space-y-8">
          
          {/* Pipeline Distribution */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                Pipeline Breakdown
              </h2>
            </div>
            <Suspense fallback={<PipelineSkeleton />}>
              <PipelineSection />
            </Suspense>
          </div>

          {/* Recent Communications */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Recent Communications
              </h2>
              <Link
                href="/communications"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
              >
                All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Suspense fallback={<RecentCommunicationsSkeleton />}>
              <RecentCommunicationsSection />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Stats Section                                                              */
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
      description: "Applications in pipeline",
      badgeText: "Pipeline total",
      href: "/applications",
    },
    {
      title: "In Interview",
      value: safeNumber(statsData?.in_interview).toLocaleString(),
      icon: Target,
      description: "Active interview rounds",
      badgeText: "Active",
      highlight: true,
      href: "/applications?status=Interview",
    },
    {
      title: "Offers Received",
      value: safeNumber(statsData?.offers).toLocaleString(),
      icon: CheckCircle2,
      description: "Successful offers",
      badgeText: "Success",
      href: "/applications?status=Offer",
    },
    {
      title: "Response Rate",
      value: safeRate(statsData?.response_rate),
      icon: Mail,
      description: "Beyond applied stage",
      badgeText: "Conversion",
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
              stat.highlight && "bg-gradient-to-br from-card via-card to-primary/5"
            )}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                {stat.title}
              </span>
              <div className="rounded-md bg-secondary/80 p-2 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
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
/* Pipeline Funnel Visualizer                                                  */
/* -------------------------------------------------------------------------- */

const CORE_STAGES = [
  { status: "Applied", label: "Applied", color: "bg-blue-500" },
  { status: "Screening", label: "Screening", color: "bg-purple-500" },
  { status: "Interview", label: "Interview", color: "bg-amber-500" },
  { status: "Offer", label: "Offer", color: "bg-emerald-500" },
];

async function PipelineFunnelSection() {
  const [pipelineData, statsData] = await Promise.all([
    getPipelineCounts(),
    getDashboardStats(),
  ]);

  const total = statsData?.total_applications || 0;
  const countMap = new Map(pipelineData.map((p) => [p.status.toLowerCase(), p.count]));

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card p-5 space-y-4")}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Pipeline Progression Funnel</h2>
          <p className="text-xs text-muted-foreground">Direct flow of active candidates across search stages</p>
        </div>
        <Link
          href="/applications"
          className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
        >
          View pipeline <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CORE_STAGES.map((stage, idx) => {
          const count = countMap.get(stage.status.toLowerCase()) || 0;
          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <Link
              key={stage.status}
              href={`/applications?status=${stage.status}`}
              className="group relative rounded-lg border border-border/50 bg-secondary/30 p-3.5 hover:bg-secondary/70 hover:border-primary/30 transition-all"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-medium group-hover:text-foreground transition-colors flex items-center gap-1.5">
                  <span className={cn("w-2 h-2 rounded-full", stage.color)} />
                  {stage.label}
                </span>
                <span className="text-[11px] text-muted-foreground/80">{percentage}%</span>
              </div>
              <div className="text-xl font-bold text-foreground tabular-nums">{count}</div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", stage.color)}
                  style={{ width: `${Math.max(percentage, count > 0 ? 8 : 0)}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function PipelineFunnelSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-border/40 p-3 space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-8" />
            <Skeleton className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Follow Up Applications                                                     */
/* -------------------------------------------------------------------------- */

async function FollowUpApplicationsSection() {
  const [result, roles, companies] = await Promise.all([
    getApplicationsPaginated({
      offset: 0,
      pageSize: 5,
      status: "Applied,Screening,Interview,Offer",
    }),
    getRoles(),
    getCompanies(),
  ]);

  const followUpApplications = result.data;

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card overflow-hidden")}>
      {followUpApplications.length === 0 ? (
        <div className="py-10 text-center">
          <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
            <CheckCircle2 className="h-6 w-6 text-emerald-500/80" />
            <p className="text-xs font-medium text-foreground">All caught up!</p>
            <p className="text-[11px]">No applications currently pending follow-up.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden sm:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/60">
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Company</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Role</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9 text-right">
                    Last Updated
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9 w-[40px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followUpApplications.map((app) => {
                  const role = roles.find((r) => r.id === app.role_id);
                  const company = role ? companies.find((c) => c.id === role.company_id) : null;

                  return (
                    <TableRow key={app.id} className="hover:bg-muted/40 transition-colors border-border/50">
                      <TableCell className="font-medium text-sm text-foreground py-3">
                        <Link
                          href={`/applications/${app.id}`}
                          className="hover:text-primary transition-colors inline-block max-w-[160px] truncate"
                        >
                          {company?.name || "Unknown company"}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground py-3">
                        <span className="inline-block max-w-[180px] truncate">{role?.title || "Unknown role"}</span>
                      </TableCell>
                      <TableCell className="py-3">
                        <StatusBadge status={app.status} size="sm" />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground text-right py-3 tabular-nums">
                        {new Date(app.updated_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="py-3 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon-xs" }),
                            "text-muted-foreground hover:text-foreground"
                          )}
                          title="View details"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="sm:hidden divide-y divide-border/50">
            {followUpApplications.map((app) => {
              const role = roles.find((r) => r.id === app.role_id);
              const company = role ? companies.find((c) => c.id === role.company_id) : null;

              return (
                <div key={app.id} className="p-3.5 space-y-2 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/applications/${app.id}`}
                      className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                    >
                      {company?.name || "Unknown company"}
                    </Link>
                    <StatusBadge status={app.status} size="sm" className="shrink-0" />
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {role?.title || "Unknown role"}
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[11px] text-muted-foreground">
                    <span>Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                    <Link
                      href={`/applications/${app.id}`}
                      className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                    >
                      Details <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Recent Applications                                                        */
/* -------------------------------------------------------------------------- */

async function RecentApplicationsSection() {
  const [applications, roles, companies] = await Promise.all([
    getApplications(),
    getRoles(),
    getCompanies(),
  ]);

  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card overflow-hidden")}>
      {recentApplications.length === 0 ? (
        <div className="py-12 text-center">
          <div className="flex flex-col items-center justify-center gap-2">
            <Inbox className="h-7 w-7 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">No applications tracked yet</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Start by recording your first job application.
            </p>
            <Link
              href="/applications/new"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2 text-xs")}
            >
              Track Application
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden sm:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/60">
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Company</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Role</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9">Applied</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9 text-right">
                    Updated
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground h-9 w-[40px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentApplications.map((app) => {
                  const role = roles.find((r) => r.id === app.role_id);
                  const company = role ? companies.find((c) => c.id === role.company_id) : null;

                  return (
                    <TableRow key={app.id} className="hover:bg-muted/40 transition-colors border-border/50">
                      <TableCell className="font-medium text-sm text-foreground py-3">
                        <Link
                          href={`/applications/${app.id}`}
                          className="hover:text-primary transition-colors inline-block max-w-[160px] truncate"
                        >
                          {company?.name || "Unknown company"}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground py-3">
                        <span className="inline-block max-w-[180px] truncate">{role?.title || "Unknown role"}</span>
                      </TableCell>
                      <TableCell className="py-3">
                        <StatusBadge status={app.status} size="sm" />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground py-3 tabular-nums">
                        {app.applied_date ? new Date(app.applied_date).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground text-right py-3 tabular-nums">
                        {new Date(app.updated_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="py-3 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon-xs" }),
                            "text-muted-foreground hover:text-foreground"
                          )}
                          title="View details"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="sm:hidden divide-y divide-border/50">
            {recentApplications.map((app) => {
              const role = roles.find((r) => r.id === app.role_id);
              const company = role ? companies.find((c) => c.id === role.company_id) : null;

              return (
                <div key={app.id} className="p-3.5 space-y-2 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/applications/${app.id}`}
                      className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                    >
                      {company?.name || "Unknown company"}
                    </Link>
                    <StatusBadge status={app.status} size="sm" className="shrink-0" />
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {role?.title || "Unknown role"}
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[11px] text-muted-foreground">
                    <span>
                      {app.applied_date ? `Applied ${new Date(app.applied_date).toLocaleDateString()}` : "No date"}
                    </span>
                    <Link
                      href={`/applications/${app.id}`}
                      className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                    >
                      Details <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function RecentApplicationsSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead><Skeleton className="h-3 w-16" /></TableHead>
            <TableHead><Skeleton className="h-3 w-20" /></TableHead>
            <TableHead><Skeleton className="h-3 w-16" /></TableHead>
            <TableHead className="text-right"><Skeleton className="h-3 w-12 ml-auto" /></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 4 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-28" /></TableCell>
              <TableCell><Skeleton className="h-4 w-36" /></TableCell>
              <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
              <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pipeline Section                                                           */
/* -------------------------------------------------------------------------- */

async function PipelineSection() {
  const [pipelineData, statsData] = await Promise.all([
    getPipelineCounts(),
    getDashboardStats(),
  ]);

  const totalAppsCount = statsData?.total_applications || 1;

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card p-5 space-y-4")}>
      {pipelineData.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 py-6 text-center text-muted-foreground">
          <BarChart3 className="h-6 w-6 opacity-40" />
          <p className="text-xs font-medium text-foreground">No pipeline activity yet</p>
          <p className="text-[11px]">Applications will populate this breakdown.</p>
        </div>
      ) : (
        pipelineData.map((item, i) => {
          const percentage = Math.min(100, Math.round((item.count / totalAppsCount) * 100));
          return (
            <Link
              key={item.status}
              href={`/applications?status=${item.status}`}
              className="group block space-y-1.5 hover:opacity-90 transition-opacity"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
                  <span className={cn("w-2 h-2 rounded-full", getStatusProgressColor(item.status))} />
                  {item.status}
                </span>
                <span className="text-muted-foreground tabular-nums text-[11px]">
                  {item.count} <span className="text-muted-foreground/60">({percentage}%)</span>
                </span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", getStatusProgressColor(item.status))}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
}

function PipelineSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-10" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Recent Communications                                                      */
/* -------------------------------------------------------------------------- */

async function RecentCommunicationsSection() {
  const result = await getCommunicationsPaginated({ offset: 0, pageSize: 4 });
  const communications = result.data;

  return (
    <div className={cn(enter, "rounded-xl border border-border/70 bg-card overflow-hidden divide-y divide-border/50")}>
      {communications.length === 0 ? (
        <div className="p-6 text-center text-xs text-muted-foreground">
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