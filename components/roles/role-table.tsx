"use client";

import { Role, Company } from "@/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { FilterCombobox } from "@/components/ui/filter-combobox";
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Filter,
  Globe,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleTableProps {
  roles: Role[];
  companies: Company[];
  total: number;
  offset: number;
  pageSize: number;
}

export function RoleTable({ roles, companies, total, offset, pageSize }: RoleTableProps) {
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
      router.replace(`/roles?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Sync from URL only if URL changed externally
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
      company_id: "",
      source: "",
      created_from: "",
      created_to: "",
    });
  };

  const clearAll = () => {
    lastSyncedSearchRef.current = "";
    setSearchQuery("");
    router.replace("/roles", { scroll: false });
  };

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId);

  const companyOptions = useMemo(() => {
    return companies.map((c) => ({ value: c.id, label: c.name }));
  }, [companies]);

  const sourceOptions = useMemo(() => {
    const sources = new Set<string>();
    roles.forEach((r) => {
      if (r.source) sources.add(r.source);
    });
    return Array.from(sources)
      .sort()
      .map((s) => ({ value: s, label: s }));
  }, [roles]);

  const currentSearch = searchParams.get("search") || "";
  const currentCompanyId = searchParams.get("company_id") || "";
  const currentSource = searchParams.get("source") || "";
  const currentCreatedFrom = searchParams.get("created_from") || "";
  const currentCreatedTo = searchParams.get("created_to") || "";

  // Badge only counts drawer filters
  const activeFiltersCount = [
    currentCompanyId,
    currentSource,
    currentCreatedFrom,
    currentCreatedTo,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* ── Toolbar & Filter Bar ── */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Bar with Inline Clear Button */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              name="search"
              placeholder="Search title, company name, location, source…"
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
          <div className="pt-3.5 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-in fade-in duration-150">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">Filter by Company</Label>
              <FilterCombobox
                options={companyOptions}
                value={currentCompanyId}
                onValueChange={(v) => updateParams({ company_id: v })}
                placeholder="All companies"
                searchPlaceholder="Search companies…"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Posting Source</Label>
              <FilterCombobox
                options={sourceOptions}
                value={currentSource}
                onValueChange={(v) => updateParams({ source: v })}
                placeholder="All sources"
                searchPlaceholder="Search sources…"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Date Added Range</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  className="h-9 text-xs bg-background border-input"
                  value={currentCreatedFrom}
                  onChange={(e) => updateParams({ created_from: e.target.value })}
                  placeholder="From"
                />
                <Input
                  type="date"
                  className="h-9 text-xs bg-background border-input"
                  value={currentCreatedTo}
                  onChange={(e) => updateParams({ created_to: e.target.value })}
                  placeholder="To"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Table Container ── */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        {roles.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
              <Briefcase className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                {activeFiltersCount > 0 || currentSearch
                  ? "No matching job roles"
                  : "No job roles saved yet"}
              </p>
              <p className="text-xs text-muted-foreground text-center">
                {activeFiltersCount > 0 || currentSearch
                  ? "Try clearing your filters or search keywords to find saved roles."
                  : "Save target job postings from LinkedIn, job boards, or company careers pages."}
              </p>
              {activeFiltersCount > 0 || currentSearch ? (
                <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                  Clear All Filters & Search
                </Button>
              ) : (
                <Link
                  href="/roles/new"
                  className={cn(buttonVariants({ variant: "default", size: "sm" }), "mt-2 text-xs")}
                >
                  Save New Role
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
                    <TableHead className="text-xs font-semibold text-muted-foreground">Role Title</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Company</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Location</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">Source</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">Posting Link</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-4">Saved Date</TableHead>
                    <TableHead className="w-[120px] text-right pr-4">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role, index) => {
                    const company = getCompany(role.company_id);
                    const rowNumber = offset + index + 1;

                    return (
                      <TableRow
                        key={role.id}
                        className="hover:bg-muted/40 transition-colors border-border/50 group"
                      >
                        <TableCell className="text-xs text-muted-foreground/70 pl-4 py-3.5 text-center font-mono tabular-nums">
                          {rowNumber}
                        </TableCell>
                        <TableCell className="font-semibold text-sm text-foreground py-3.5">
                          <Link
                            href={`/roles/${role.id}/edit`}
                            className="hover:text-primary transition-colors inline-block max-w-[200px] truncate"
                          >
                            {role.title}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground py-3.5">
                          {company ? (
                            <Link
                              href={`/companies/${company.id}`}
                              className="font-medium text-foreground hover:text-primary transition-colors inline-block max-w-[160px] truncate"
                            >
                              {company.name}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground py-3.5">
                          {role.location ? (
                            <span className="inline-flex items-center gap-1 max-w-[140px] truncate">
                              <MapPin className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              {role.location}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden sm:table-cell py-3.5">
                          {role.source || "—"}
                        </TableCell>
                        <TableCell className="text-xs hidden md:table-cell py-3.5">
                          {role.job_url ? (
                            <a
                              href={role.job_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                            >
                              <Globe className="h-3 w-3" />
                              Listing <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground text-right pr-4 py-3.5 tabular-nums">
                          {new Date(role.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="py-3.5 pr-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/roles/${role.id}/edit`}
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "xs" }),
                                "text-xs h-7 px-2"
                              )}
                            >
                              Edit
                            </Link>
                            <Link
                              href={`/applications/new?role_id=${role.id}`}
                              className={cn(
                                buttonVariants({ variant: "outline", size: "xs" }),
                                "text-xs h-7 px-2 font-medium"
                              )}
                            >
                              Track
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* ── MOBILE RESPONSIVE CARD VIEW (Visible on <md screens) ── */}
            <div className="md:hidden divide-y divide-border/50">
              {roles.map((role, index) => {
                const company = getCompany(role.company_id);
                const rowNumber = offset + index + 1;

                return (
                  <div
                    key={role.id}
                    className="p-4 space-y-3 transition-colors hover:bg-muted/20"
                  >
                    {/* Top Row: Number + Title + External Link */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-mono text-muted-foreground/70 font-semibold tabular-nums">
                          #{rowNumber}
                        </span>
                        <Link
                          href={`/roles/${role.id}/edit`}
                          className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                        >
                          {role.title}
                        </Link>
                      </div>

                      {role.job_url && (
                        <a
                          href={role.job_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary hover:underline inline-flex items-center gap-1 shrink-0 font-medium"
                        >
                          <Globe className="h-3 w-3" />
                          Listing <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>

                    {/* Company and Location */}
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-muted-foreground">
                      {company && (
                        <Link
                          href={`/companies/${company.id}`}
                          className="font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1"
                        >
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground/70" />
                          {company.name}
                        </Link>
                      )}

                      {role.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                          {role.location}
                        </span>
                      )}

                      {role.source && (
                        <span className="text-[11px] text-muted-foreground/80">via {role.source}</span>
                      )}
                    </div>

                    {/* Footer Row: Saved Date + Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                      <span>Saved {new Date(role.created_at).toLocaleDateString()}</span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/roles/${role.id}/edit`}
                          className="text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/applications/new?role_id=${role.id}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Track Application →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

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