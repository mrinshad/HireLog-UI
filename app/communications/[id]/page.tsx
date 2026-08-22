import { notFound } from "next/navigation";
import { getAllCommunications, getApplications, getRoles, getCompanies } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink, Mail, MessageSquare, Send } from "lucide-react";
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
    <div className="max-w-3xl mx-auto space-y-6">
      <Breadcrumbs
        items={[
          { label: "Communications", href: "/communications" },
          { label: comm.subject || "Message Details" },
        ]}
      />

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        {/* Header */}
        <div className="space-y-3 pb-5 border-b border-border/60">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={comm.direction === "Sent" ? "default" : "secondary"}>
              {comm.direction}
            </Badge>
            <Badge variant="outline">{comm.type}</Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(comm.communication_date).toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {comm.subject || `${comm.direction} ${comm.type}`}
          </h1>

          {/* Related Application Info */}
          {app && (
            <div className="flex items-center justify-between p-3.5 rounded-lg bg-muted/30 border border-border/50 text-xs">
              <div className="space-y-0.5">
                <span className="text-muted-foreground block">Linked Application</span>
                <span className="font-semibold text-foreground text-sm">
                  {company?.name || "Company"} — {role?.title || "Role"}
                </span>
              </div>
              <Link
                href={`/applications/${app.id}`}
                className={cn(buttonVariants({ variant: "outline", size: "xs" }), "text-xs gap-1")}
              >
                View Application <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Interaction Content
          </h2>
          {comm.content ? (
            <div className="whitespace-pre-wrap text-sm leading-relaxed p-4 rounded-lg bg-muted/20 border border-border/40 text-foreground">
              {comm.content}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic p-4">No content body was recorded for this interaction.</p>
          )}
        </div>

        <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <span>Logged on {new Date(comm.created_at).toLocaleString()}</span>
          <Link
            href="/communications"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Back to Log
          </Link>
        </div>
      </div>
    </div>
  );
}
