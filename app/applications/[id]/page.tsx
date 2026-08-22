import { notFound } from "next/navigation";
import {
  getApplication,
  getRoles,
  getCompanies,
  getStatusHistory,
  getCommunications,
} from "@/lib/api";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { UpdateStatusForm } from "@/components/applications/update-status-form";
import { CommunicationSection } from "@/components/applications/communication-section";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

const PIPELINE_ORDER = ["Interested", "Planned", "Applied", "Screening", "Interview", "Offer"];

export default async function ApplicationDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const appId = resolvedParams.id;

  const [application, roles, companies, history, communications] =
    await Promise.all([
      getApplication(appId),
      getRoles(),
      getCompanies(),
      getStatusHistory(appId),
      getCommunications(appId),
    ]);

  if (!application) return notFound();

  const role = roles.find((r) => r.id === application.role_id);
  const company = role
    ? companies.find((c) => c.id === role.company_id)
    : null;

  const currentStageIdx = PIPELINE_ORDER.indexOf(application.status);
  const isTerminal = ["Rejected", "Ghosted", "Withdrawn"].includes(application.status);

  return (
    <div className="space-y-8 w-full">
      {/* ── Breadcrumb & Header ── */}
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: "Applications", href: "/applications" },
            { label: role?.title || "Application" },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-border/60">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {role?.title || "Unknown Role"}
              </h1>
              <StatusBadge status={application.status} size="default" />
            </div>

            <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
              {company && (
                <Link
                  href={`/companies/${company.id}`}
                  className="font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  {company.name}
                </Link>
              )}
              {role?.location && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {role.location}
                  </span>
                </>
              )}
              {role?.job_url && (
                <>
                  <span>•</span>
                  <a
                    href={role.job_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Job Listing <ExternalLink className="h-3 w-3" />
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {company && (
              <Link
                href={`/companies/${company.id}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View Company
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── Pipeline Progression Bar ── */}
      <div className="rounded-xl border border-border/70 bg-card p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <span>Search Funnel Stage</span>
          {isTerminal && (
            <span className="text-destructive font-medium uppercase">{application.status}</span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {PIPELINE_ORDER.map((stage, idx) => {
            const isCompleted = currentStageIdx > idx && !isTerminal;
            const isCurrent = application.status.toLowerCase() === stage.toLowerCase();

            return (
              <div
                key={stage}
                className={cn(
                  "flex flex-col gap-1 p-2.5 rounded-lg border text-center transition-all",
                  isCurrent
                    ? "border-primary bg-primary/10 text-primary font-semibold shadow-xs"
                    : isCompleted
                    ? "border-border/60 bg-secondary/60 text-muted-foreground"
                    : "border-border/40 bg-muted/20 text-muted-foreground/60"
                )}
              >
                <span className="text-[10px] font-mono uppercase tracking-wider">
                  Step 0{idx + 1}
                </span>
                <span className="text-xs truncate">{stage}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Main Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ── Left 2 Columns: Details, Status Advancement, Communications ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Key Details Card */}
          <div className="rounded-xl border border-border/70 bg-card p-6 space-y-6 shadow-2xs">
            <h2 className="text-base font-semibold text-foreground tracking-tight">
              Application Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <span className="text-xs font-medium text-muted-foreground block">Applied On</span>
                  <span className="font-medium text-foreground">
                    {application.applied_date
                      ? new Date(application.applied_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "Not recorded"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <span className="text-xs font-medium text-muted-foreground block">Response Status</span>
                  <span className="font-medium text-foreground">
                    {application.reply_received ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Reply Received
                        {application.last_reply_date &&
                          ` (${new Date(application.last_reply_date).toLocaleDateString()})`}
                      </span>
                    ) : (
                      "Awaiting Reply"
                    )}
                  </span>
                </div>
              </div>

              {application.contact_person && (
                <div className="flex items-start gap-2.5">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Contact Person</span>
                    <span className="font-medium text-foreground">{application.contact_person}</span>
                  </div>
                </div>
              )}

              {application.contact_info && (
                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Contact Info</span>
                    <span className="font-medium text-foreground">{application.contact_info}</span>
                  </div>
                </div>
              )}

              {role?.source && (
                <div className="flex items-start gap-2.5">
                  <Briefcase className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Role Source</span>
                    <span className="font-medium text-foreground">{role.source}</span>
                  </div>
                </div>
              )}
            </div>

            {application.notes && (
              <>
                <Separator className="border-border/60" />
                <div className="space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-muted-foreground block">Candidate Notes</span>
                  <p className="whitespace-pre-wrap rounded-lg bg-muted/40 p-3.5 text-sm text-foreground border border-border/50">
                    {application.notes}
                  </p>
                </div>
              </>
            )}

            {/* Advance Status Form */}
            <UpdateStatusForm
              applicationId={application.id}
              currentStatus={application.status}
            />
          </div>

          {/* Communications Section */}
          <CommunicationSection
            applicationId={application.id}
            communications={communications}
          />
        </div>

        {/* ── Right 1 Column: Timeline & History ── */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4 shadow-2xs sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                Status Timeline
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {history.length} event{history.length !== 1 ? "s" : ""}
              </span>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No status transitions recorded yet.
              </p>
            ) : (
              <div className="relative pl-5 border-l-2 border-border space-y-6 my-2">
                {history.map((record, idx) => {
                  const isLatest = idx === 0;
                  return (
                    <div key={record.id} className="relative">
                      {/* Node circle */}
                      <span
                        className={cn(
                          "absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-card",
                          isLatest ? "bg-primary ring-2 ring-primary/20" : "bg-muted-foreground/50"
                        )}
                      />
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={record.status} size="sm" />
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {new Date(record.changed_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        {record.notes && (
                          <p className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-md border border-border/40 mt-1">
                            {record.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}