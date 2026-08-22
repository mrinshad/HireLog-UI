"use client";

import { Application, Role, Company } from "@/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDebounce } from "@/lib/use-debounce";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterCombobox } from "@/components/ui/filter-combobox";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Filter,
  Inbox,
  Search,
  User,
  X,
} from "lucide-react";

interface ApplicationTableProps {
  applications: Application[];
  roles: Role[];
  companies: Company[];
  total: number;
  offset: number;
  pageSize: number;
}

const STATUSES = [
  "Interested",
  "Planned",
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
  "Ghosted",
  "Withdrawn",
];

export function ApplicationTable({
  applications,
  roles,
  companies,
  total,
  offset,
  pageSize,
}: ApplicationTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const initialSearch = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const lastSyncedSearchRef = useRef(initialSearch);

  const updateParams = useCallback(
    (updates: Record<string, string>, resetOffset = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        const trimmed = typeof v === "string" ? v.trim() : v;
        if (trimmed) params.set(k, trimmed);
        else params.delete(k);
      });
      if (resetOffset) params.set("offset", "0");
      router.replace(`/applications?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Sync from URL only if URL changed externally (e.g. back/forward navigation)
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    if (urlSearch !== lastSyncedSearchRef.current) {
      lastSyncedSearchRef.current = urlSearch;
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  // Dispatch debounced search
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    const currentUrlSearch = (searchParams.get("search") || "").trim();
    if (trimmed !== currentUrlSearch) {
      lastSyncedSearchRef.current = trimmed;
      updateParams({ search: trimmed });
    }
  }, [debouncedSearch, searchParams, updateParams]);

  const clearFilters = () => {
    updateParams({
      status: "",
      role_id: "",
      reply_received: "",
      updated_from: "",
      updated_to: "",
    });
  };

  const clearAll = () => {
    lastSyncedSearchRef.current = "";
    setSearchQuery("");
    router.replace("/applications", { scroll: false });
  };

  const getJobDetails = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    const company = role ? companies.find((c) => c.id === role.company_id) : null;
    return {
      roleTitle: role?.title || "Unknown Role",
      companyName: company?.name || "Unknown Company",
      companyId: company?.id,
      roleId: role?.id,
    };
  };

  const roleOptions = roles.map((r) => {
    const c = companies.find((c) => c.id === r.company_id);
    return { value: r.id, label: `${c?.name || "?"} — ${r.title}` };
  });

  const currentSearch = searchParams.get("search") || "";
  const currentStatus = searchParams.get("status") || "";
  const currentRoleId = searchParams.get("role_id") || "";
  const currentReply = searchParams.get("reply_received") || "";
  const currentUpdatedFrom = searchParams.get("updated_from") || "";
  const currentUpdatedTo = searchParams.get("updated_to") || "";

  // Filter badge only counts drawer filters
  const activeFiltersCount = [
    currentStatus,
    currentRoleId,
    currentReply,
    currentUpdatedFrom,
    currentUpdatedTo,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* ── Standardized Toolbar ── */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Bar with Inline Clear Button */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              name="search"
              placeholder="Search company, role title, notes, contacts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-8 h-9 text-sm bg-background border-border/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  lastSyncedSearchRef.current = "";
                  setSearchQuery("");
                  updateParams({ search: "" });
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter toggle button */}
          <Button
            type="button"
            variant={showAdvancedFilters || activeFiltersCount > 0 ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="h-9 text-xs font-medium gap-1.5 shrink-0"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="ml-1 rounded-full bg-primary px-1.5 py-0.2 text-[10px] font-semibold text-primary-foreground">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          {/* Clear Filters button (only when drawer filters are active) */}
          {activeFiltersCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-9 text-xs text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="h-3.5 w-3.5 mr-1" /> Clear Filters
            </Button>
          )}
        </div>

        {/* Consolidated Filters Drawer */}
        {showAdvancedFilters && (
          <div className="pt-3.5 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">Target Role</Label>
              <FilterCombobox
                options={roleOptions}
                value={currentRoleId}
                onValueChange={(v) => updateParams({ role_id: v })}
                placeholder="All tracked roles"
                searchPlaceholder="Search roles…"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Pipeline Stage</Label>
              <Select
                value={currentStatus || "all"}
                onValueChange={(v) => updateParams({ status: v === "all" || !v ? "" : v })}
              >
                <SelectTrigger className="h-9 text-xs sm:text-sm bg-background border-input">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs sm:text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Company Reply</Label>
              <Select
                value={currentReply || "all"}
                onValueChange={(v) => updateParams({ reply_received: v === "all" || !v ? "" : v })}
              >
                <SelectTrigger className="h-9 text-xs sm:text-sm bg-background border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Status</SelectItem>
                  <SelectItem value="true">Reply Received (Yes)</SelectItem>
                  <SelectItem value="false">Awaiting Reply (No)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">Updated Date Range</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  className="h-9 text-xs bg-background border-input"
                  value={currentUpdatedFrom}
                  onChange={(e) => updateParams({ updated_from: e.target.value })}
                  placeholder="From"
                />
                <Input
                  type="date"
                  className="h-9 text-xs bg-background border-input"
                  value={currentUpdatedTo}
                  onChange={(e) => updateParams({ updated_to: e.target.value })}
                  placeholder="To"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Applications Container (Desktop Table + Mobile Cards) ── */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        {/* Empty State */}
        {applications.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
              <Inbox className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                {activeFiltersCount > 0 || currentSearch
                  ? "No matching applications"
                  : "No applications tracked yet"}
              </p>
              <p className="text-xs text-muted-foreground text-center">
                {activeFiltersCount > 0 || currentSearch
                  ? "Try adjusting or clearing your search filters to find what you're looking for."
                  : "Track your first job application to monitor interviews, notes, and communications."}
              </p>
              {activeFiltersCount > 0 || currentSearch ? (
                <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                  Clear All Filters & Search
                </Button>
              ) : (
                <Link
                  href="/applications/new"
                  className={cn(buttonVariants({ variant: "default", size: "sm" }), "mt-2 text-xs")}
                >
                  Track Application
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* ── DESKTOP TABLE VIEW (Visible on md+ screens) ── */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border/60 bg-muted/20">
                    <TableHead className="w-[44px] text-xs font-semibold text-muted-foreground pl-4 text-center">#</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Company</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Role</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Applied Date
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Contact
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Reply
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-4">
                      Last Updated
                    </TableHead>
                    <TableHead className="w-[44px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app, index) => {
                    const { roleTitle, companyName } = getJobDetails(app.role_id);
                    const rowNumber = offset + index + 1;

                    return (
                      <TableRow
                        key={app.id}
                        className="hover:bg-muted/40 transition-colors border-border/50 group"
                      >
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
                          <Link
                            href={`/applications/${app.id}`}
                            className="hover:text-foreground transition-colors inline-block max-w-[200px] truncate"
                          >
                            {roleTitle}
                          </Link>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <StatusBadge status={app.status} size="sm" />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground py-3.5 tabular-nums">
                          {app.applied_date ? new Date(app.applied_date).toLocaleDateString() : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground py-3.5">
                          {app.contact_person ? (
                            <span className="inline-flex items-center gap-1 max-w-[130px] truncate">
                              <User className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                              {app.contact_person}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="py-3.5">
                          {app.reply_received ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" />
                              Yes
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">No</span>
                          )}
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

            {/* ── MOBILE RESPONSIVE CARD VIEW (Visible on <md screens) ── */}
            <div className="md:hidden divide-y divide-border/50">
              {applications.map((app, index) => {
                const { roleTitle, companyName } = getJobDetails(app.role_id);
                const rowNumber = offset + index + 1;

                return (
                  <div
                    key={app.id}
                    className="p-4 space-y-3 transition-colors hover:bg-muted/20"
                  >
                    {/* Header Row: Number + Company + Status Badge */}
                    <div className="flex items-start justify-between gap-3">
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

                    {/* Role Title Link */}
                    <div>
                      <Link
                        href={`/applications/${app.id}`}
                        className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors block truncate"
                      >
                        {roleTitle}
                      </Link>
                    </div>

                    {/* Metadata Strip */}
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-[11px] text-muted-foreground pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-muted-foreground/70" />
                        {app.applied_date
                          ? `Applied ${new Date(app.applied_date).toLocaleDateString()}`
                          : "Date not recorded"}
                      </span>

                      {app.contact_person && (
                        <span className="inline-flex items-center gap-1 max-w-[140px] truncate">
                          <User className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                          {app.contact_person}
                        </span>
                      )}

                      {app.reply_received && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="h-3 w-3" />
                          Replied
                        </span>
                      )}
                    </div>

                    {/* Bottom Action Row */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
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

        {/* Pagination Section */}
        {total > 0 && (
          <div className="border-t border-border/60 p-3 bg-muted/10">
            <Pagination
              offset={offset}
              pageSize={pageSize}
              total={total}
              onPaginationChange={(newOffset, newPageSize) =>
                updateParams(
                  { offset: String(newOffset), pageSize: String(newPageSize) },
                  false
                )
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}