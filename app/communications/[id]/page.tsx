import { notFound } from "next/navigation";
import { getAllCommunications, getApplications, getRoles, getCompanies } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { buttonVariants, Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, Mail, MessageSquare, Send, User } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CommunicationDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const commId = resolvedParams.id;

  const [allComms, applications, roles, companies] = await Promise.all([
    getAllCommunications(),
    getApplications(),
    getRoles(),
    getCompanies(),
  ]);

  const comm = allComms.find((c) => c.id === commId);
  if (!comm) return notFound();

  const app = applications.find((a) => a.id === comm.application_id);
  const role = app ? roles.find((r) => r.id === app.role_id) : null;
  const company = role ? companies.find((c) => c.id === role.company_id) : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6 w-full">
      <Breadcrumbs
        items={[
          { label: "Communications", href: "/communications" },
          { label: comm.subject || `${comm.direction} ${comm.type}` },
        ]}
      />

      {/* Top-Level Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge variant={comm.direction === "Sent" ? "default" : "secondary"} className="text-xs font-medium">
              {comm.direction}
            </Badge>
            <Badge variant="outline" className="text-xs font-medium">
              {comm.type}
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(comm.communication_date).toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {comm.subject || `${comm.direction} ${comm.type}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            Logged interaction record for recruiter correspondence and interview scheduling.
          </p>
        </div>

        <Link
          href="/communications"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0 gap-1.5")}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Log
        </Link>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        {/* Linked Application Info Card */}
        {app && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-muted/30 border border-border/50">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Linked Application
              </span>
              <span className="font-semibold text-foreground text-sm block">
                {company?.name || "Company"} — {role?.title || "Role"}
              </span>
              {app.contact_person && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <User className="h-3.5 w-3.5" /> {app.contact_person}
                </span>
              )}
            </div>
            <Link
              href={`/applications/${app.id}`}
              className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "text-xs gap-1 shrink-0")}
            >
              View Application <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Content Body */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Interaction Notes & Body
          </h2>
          {comm.content ? (
            <div className="whitespace-pre-wrap text-sm leading-relaxed p-4 rounded-lg bg-muted/20 border border-border/40 text-foreground">
              {comm.content}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic p-4 rounded-lg bg-muted/10 border border-border/30">
              No content body was recorded for this interaction.
            </p>
          )}
        </div>

        {/* Footer Metadata */}
        <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <span>Record ID: <span className="font-mono text-[11px]">{comm.id.slice(0, 8)}</span></span>
          <span>Logged {new Date(comm.created_at).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
