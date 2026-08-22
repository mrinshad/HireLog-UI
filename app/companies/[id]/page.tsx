import { notFound } from "next/navigation";
import {
  getCompany,
  getRoles,
  getApplications,
} from "@/lib/api";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Plus,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CompanyDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const company = await getCompany(resolvedParams.id);

  if (!company) return notFound();

  const [allRoles, allApplications] = await Promise.all([
    getRoles(company.id),
    getApplications(),
  ]);

  // Roles for this company
  const companyRoles = allRoles.filter((r) => r.company_id === company.id);
  const companyRoleIds = new Set(companyRoles.map((r) => r.id));

  // Applications for this company's roles
  const companyApplications = allApplications.filter((a) =>
    companyRoleIds.has(a.role_id)
  );

  const getRoleTitle = (roleId: string) =>
    companyRoles.find((r) => r.id === roleId)?.title || "Unknown Role";

  return (
    <div className="space-y-8 w-full">
      {/* ── Breadcrumb & Header ── */}
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: "Companies", href: "/companies" },
            { label: company.name },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-border/60">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <Building2 className="h-6 w-6 text-primary" />
              {company.name}
            </h1>
            {company.location && (
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {company.location}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={`/roles/new?company_id=${company.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Role
            </Link>
            <Link
              href={`/companies/${company.id}/edit`}
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Edit Company
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2-Column Details & Related Workspace ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ── Left 2 Columns: Company Details & Applications ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Details Overview */}
          <div className="rounded-xl border border-border/70 bg-card p-6 space-y-6 shadow-2xs">
            <h2 className="text-base font-semibold text-foreground tracking-tight">
              Company Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              {company.website && (
                <div className="flex items-start gap-2.5">
                  <Globe className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Main Website</span>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                    >
                      {company.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}

              {company.career_page_url && (
                <div className="flex items-start gap-2.5">
                  <Briefcase className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Careers Page</span>
                    <a
                      href={company.career_page_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                    >
                      View Careers <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}

              {company.recruiter_name && (
                <div className="flex items-start gap-2.5">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Primary Recruiter</span>
                    <span className="font-medium text-foreground">{company.recruiter_name}</span>
                  </div>
                </div>
              )}

              {company.hr_email && (
                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">Recruiting / HR Email</span>
                    <a
                      href={`mailto:${company.hr_email}`}
                      className="text-primary hover:underline font-medium"
                    >
                      {company.hr_email}
                    </a>
                  </div>
                </div>
              )}

              {company.other_emails && (
                <div className="sm:col-span-2 text-sm">
                  <span className="text-xs font-medium text-muted-foreground block">Additional Email Contacts</span>
                  <span className="text-foreground">{company.other_emails}</span>
                </div>
              )}

              {company.contact_page_url && (
                <div>
                  <span className="text-xs font-medium text-muted-foreground block">Contact Page</span>
                  <a
                    href={company.contact_page_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1 text-sm font-medium"
                  >
                    Contact Portal <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>

            {company.notes && (
              <>
                <Separator className="border-border/60" />
                <div className="space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-muted-foreground block">Company Notes</span>
                  <p className="whitespace-pre-wrap rounded-lg bg-muted/40 p-3.5 text-sm text-foreground border border-border/50">
                    {company.notes}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Applications for this company */}
          <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs space-y-0">
            <div className="p-5 border-b border-border/60 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground tracking-tight">
                  Tracked Applications
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {companyApplications.length} application{companyApplications.length !== 1 ? "s" : ""} for {company.name}
                </p>
              </div>
              <Link
                href="/applications/new"
                className={buttonVariants({ variant: "outline", size: "xs", className: "text-xs h-7" })}
              >
                <Plus className="h-3 w-3 mr-1" />
                Track Application
              </Link>
            </div>

            {companyApplications.length === 0 ? (
              <div className="p-10 text-center text-xs text-muted-foreground">
                No applications tracked for this company yet.
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border/60 bg-muted/20">
                        <TableHead className="text-xs font-semibold text-muted-foreground pl-5">Role</TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground">Applied</TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground text-right">Updated</TableHead>
                        <TableHead className="w-[44px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {companyApplications.map((app) => (
                        <TableRow key={app.id} className="hover:bg-muted/40 transition-colors border-border/50 group">
                          <TableCell className="font-semibold text-sm text-foreground py-3.5 pl-5">
                            <Link href={`/applications/${app.id}`} className="hover:text-primary transition-colors">
                              {getRoleTitle(app.role_id)}
                            </Link>
                          </TableCell>
                          <TableCell className="py-3.5">
                            <StatusBadge status={app.status} size="sm" />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-3.5 tabular-nums">
                            {app.applied_date ? new Date(app.applied_date).toLocaleDateString() : "—"}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground text-right py-3.5 tabular-nums">
                            {new Date(app.updated_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="py-3.5 pr-3 text-right">
                            <Link
                              href={`/applications/${app.id}`}
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "icon-xs" }),
                                "text-muted-foreground hover:text-foreground opacity-60 group-hover:opacity-100 transition-opacity"
                              )}
                              title="View details"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Card View */}
                <div className="sm:hidden divide-y divide-border/50">
                  {companyApplications.map((app) => (
                    <div key={app.id} className="p-4 space-y-2.5 hover:bg-muted/20 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/applications/${app.id}`}
                          className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                        >
                          {getRoleTitle(app.role_id)}
                        </Link>
                        <StatusBadge status={app.status} size="sm" className="shrink-0" />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          {app.applied_date ? `Applied ${new Date(app.applied_date).toLocaleDateString()}` : "No applied date"}
                        </span>
                        <span>Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                      </div>
                      <div className="pt-1.5 border-t border-border/40 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                        >
                          View Application <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Right 1 Column: Roles for this company ── */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4 shadow-2xs sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                Saved Roles
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {companyRoles.length} role{companyRoles.length !== 1 ? "s" : ""}
              </span>
            </div>

            {companyRoles.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No roles saved for this company yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {companyRoles.map((role) => (
                  <div
                    key={role.id}
                    className="p-3 rounded-lg border border-border/60 bg-muted/20 text-xs space-y-1.5 hover:border-border transition-colors"
                  >
                    <div className="font-semibold text-sm text-foreground">{role.title}</div>
                    {role.location && (
                      <div className="text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {role.location}
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      {role.job_url ? (
                        <a
                          href={role.job_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                        >
                          Listing <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ) : (
                        <span className="text-muted-foreground/60">No URL</span>
                      )}
                      {role.source && (
                        <span className="text-muted-foreground">via {role.source}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
