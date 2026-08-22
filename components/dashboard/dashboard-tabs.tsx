"use client";

import { useState } from "react";
import { Application, Company, Role } from "@/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  MapPin,
  Plus,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardTabsProps {
  followUpApplications: Application[];
  recentApplications: Application[];
  companies: Company[];
  roles: Role[];
}

export function DashboardTabs({
  followUpApplications,
  recentApplications,
  companies,
  roles,
}: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<"followup" | "recent" | "companies">("followup");

  const getJobDetails = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    const company = role ? companies.find((c) => c.id === role.company_id) : null;
    return {
      roleTitle: role?.title || "Unknown Role",
      companyName: company?.name || "Unknown Company",
      companyId: company?.id,
    };
  };

  const getCompanyRoleCount = (companyId: string) => {
    return roles.filter((r) => r.company_id === companyId).length;
  };

  return (
    <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
      {/* Tab Navigation Header */}
      <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-border/60 bg-muted/15 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 p-1 bg-secondary/60 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab("followup")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer",
              activeTab === "followup"
                ? "bg-card text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Follow-up Queue</span>
            {followUpApplications.length > 0 && (
              <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-1.5 py-0.2 text-[10px] font-semibold tabular-nums">
                {followUpApplications.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("recent")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer",
              activeTab === "recent"
                ? "bg-card text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>Recent Activity</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("companies")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer",
              activeTab === "companies"
                ? "bg-card text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Target Employers</span>
          </button>
        </div>

        {/* Action Link based on Tab */}
        <div>
          {activeTab === "followup" && (
            <Link
              href="/applications/follow-up"
              className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
            >
              Full queue <ArrowRight className="h-3 w-3" />
            </Link>
          )}
          {activeTab === "recent" && (
            <Link
              href="/applications"
              className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
            >
              Master tracker <ArrowRight className="h-3 w-3" />
            </Link>
          )}
          {activeTab === "companies" && (
            <Link
              href="/companies"
              className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs gap-1 text-muted-foreground hover:text-foreground")}
            >
              All companies <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Tab 1: Follow-up Queue */}
      {activeTab === "followup" && (
        <div>
          {followUpApplications.length === 0 ? (
            <div className="py-12 text-center">
              <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
                <CheckCircle2 className="h-6 w-6 text-emerald-500/80" />
                <p className="text-xs font-semibold text-foreground">Follow-up queue is clear!</p>
                <p className="text-[11px] text-muted-foreground">
                  No active applications currently pending responses or interview steps.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border/50 bg-muted/10">
                      <TableHead className="w-[44px] text-xs font-semibold text-muted-foreground h-9 pl-4 text-center">#</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Company</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Role</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Status</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9 text-right pr-4">Updated</TableHead>
                      <TableHead className="w-[44px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {followUpApplications.slice(0, 6).map((app, index) => {
                      const { roleTitle, companyName } = getJobDetails(app.role_id);
                      const rowNumber = index + 1;

                      return (
                        <TableRow key={app.id} className="hover:bg-muted/40 transition-colors border-border/50 group">
                          <TableCell className="text-xs text-muted-foreground/70 pl-4 py-3.5 text-center font-mono tabular-nums">
                            {rowNumber}
                          </TableCell>
                          <TableCell className="font-semibold text-sm text-foreground py-3.5">
                            <Link
                              href={`/applications/${app.id}`}
                              className="hover:text-primary transition-colors inline-block max-w-[160px] truncate"
                            >
                              {companyName}
                            </Link>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground py-3.5">
                            <span className="inline-block max-w-[200px] truncate">{roleTitle}</span>
                          </TableCell>
                          <TableCell className="py-3.5">
                            <StatusBadge status={app.status} size="sm" />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground text-right pr-4 py-3.5 tabular-nums">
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
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="sm:hidden divide-y divide-border/50">
                {followUpApplications.slice(0, 6).map((app, index) => {
                  const { roleTitle, companyName } = getJobDetails(app.role_id);
                  const rowNumber = index + 1;

                  return (
                    <div key={app.id} className="p-4 space-y-2.5 hover:bg-muted/20 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[11px] font-mono text-muted-foreground/70 font-semibold tabular-nums">
                            #{rowNumber}
                          </span>
                          <Link
                            href={`/applications/${app.id}`}
                            className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                          >
                            {companyName}
                          </Link>
                        </div>
                        <StatusBadge status={app.status} size="sm" className="shrink-0" />
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{roleTitle}</div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-border/40 text-[11px] text-muted-foreground">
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
      )}

      {/* Tab 2: Recent Applications */}
      {activeTab === "recent" && (
        <div>
          {recentApplications.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-xs text-muted-foreground">No recent applications recorded.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border/50 bg-muted/10">
                      <TableHead className="w-[44px] text-xs font-semibold text-muted-foreground h-9 pl-4 text-center">#</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Company</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Role</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Status</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Applied Date</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9 text-right pr-4">Updated</TableHead>
                      <TableHead className="w-[44px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentApplications.slice(0, 6).map((app, index) => {
                      const { roleTitle, companyName } = getJobDetails(app.role_id);
                      const rowNumber = index + 1;

                      return (
                        <TableRow key={app.id} className="hover:bg-muted/40 transition-colors border-border/50 group">
                          <TableCell className="text-xs text-muted-foreground/70 pl-4 py-3.5 text-center font-mono tabular-nums">
                            {rowNumber}
                          </TableCell>
                          <TableCell className="font-semibold text-sm text-foreground py-3.5">
                            <Link
                              href={`/applications/${app.id}`}
                              className="hover:text-primary transition-colors inline-block max-w-[160px] truncate"
                            >
                              {companyName}
                            </Link>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground py-3.5">
                            <span className="inline-block max-w-[180px] truncate">{roleTitle}</span>
                          </TableCell>
                          <TableCell className="py-3.5">
                            <StatusBadge status={app.status} size="sm" />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-3.5 tabular-nums">
                            {app.applied_date ? new Date(app.applied_date).toLocaleDateString() : "—"}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground text-right pr-4 py-3.5 tabular-nums">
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
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="sm:hidden divide-y divide-border/50">
                {recentApplications.slice(0, 6).map((app, index) => {
                  const { roleTitle, companyName } = getJobDetails(app.role_id);
                  const rowNumber = index + 1;

                  return (
                    <div key={app.id} className="p-4 space-y-2.5 hover:bg-muted/20 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[11px] font-mono text-muted-foreground/70 font-semibold tabular-nums">
                            #{rowNumber}
                          </span>
                          <Link
                            href={`/applications/${app.id}`}
                            className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                          >
                            {companyName}
                          </Link>
                        </div>
                        <StatusBadge status={app.status} size="sm" className="shrink-0" />
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{roleTitle}</div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-border/40 text-[11px] text-muted-foreground">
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
      )}

      {/* Tab 3: Target Employers */}
      {activeTab === "companies" && (
        <div>
          {companies.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-xs text-muted-foreground">No companies tracked yet.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border/50 bg-muted/10">
                      <TableHead className="w-[44px] text-xs font-semibold text-muted-foreground h-9 pl-4 text-center">#</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Company</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Location</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Saved Roles</TableHead>
                      <TableHead className="text-xs font-semibold text-muted-foreground h-9">Recruiter</TableHead>
                      <TableHead className="w-[44px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companies.slice(0, 6).map((c, index) => {
                      const roleCount = getCompanyRoleCount(c.id);
                      const rowNumber = index + 1;

                      return (
                        <TableRow key={c.id} className="hover:bg-muted/40 transition-colors border-border/50 group">
                          <TableCell className="text-xs text-muted-foreground/70 pl-4 py-3.5 text-center font-mono tabular-nums">
                            {rowNumber}
                          </TableCell>
                          <TableCell className="font-semibold text-sm text-foreground py-3.5">
                            <Link href={`/companies/${c.id}`} className="hover:text-primary transition-colors">
                              {c.name}
                            </Link>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-3.5">
                            {c.location || "—"}
                          </TableCell>
                          <TableCell className="text-xs font-medium text-foreground py-3.5 tabular-nums">
                            {roleCount} role{roleCount !== 1 ? "s" : ""}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-3.5">
                            {c.recruiter_name || "—"}
                          </TableCell>
                          <TableCell className="py-3.5 pr-3 text-right">
                            <Link
                              href={`/companies/${c.id}`}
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
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="sm:hidden divide-y divide-border/50">
                {companies.slice(0, 6).map((c, index) => {
                  const roleCount = getCompanyRoleCount(c.id);
                  const rowNumber = index + 1;

                  return (
                    <div key={c.id} className="p-4 space-y-2 hover:bg-muted/20 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[11px] font-mono text-muted-foreground/70 font-semibold tabular-nums">
                            #{rowNumber}
                          </span>
                          <Link
                            href={`/companies/${c.id}`}
                            className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                          >
                            {c.name}
                          </Link>
                        </div>
                        <span className="text-[11px] text-muted-foreground font-medium">
                          {roleCount} role{roleCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                      {c.location && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {c.location}
                        </div>
                      )}
                      <div className="pt-1.5 border-t border-border/40 text-right">
                        <Link
                          href={`/companies/${c.id}`}
                          className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                        >
                          Company Page <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
