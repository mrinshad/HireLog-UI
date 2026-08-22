"use client";

import { Company } from "@/types";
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
import { buttonVariants, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ExternalLink,
  Filter,
  Globe,
  Mail,
  MapPin,
  Search,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CompanyTableProps {
  companies: Company[];
  total: number;
  offset: number;
  pageSize: number;
}

export function CompanyTable({ companies, total, offset, pageSize }: CompanyTableProps) {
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
      router.replace(`/companies?${params.toString()}`, { scroll: false });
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
    updateParams({ created_from: "", created_to: "" });
  };

  const clearAll = () => {
    lastSyncedSearchRef.current = "";
    setSearchQuery("");
    router.replace("/companies", { scroll: false });
  };

  const currentSearch = searchParams.get("search") || "";
  const currentCreatedFrom = searchParams.get("created_from") || "";
  const currentCreatedTo = searchParams.get("created_to") || "";

  // Badge only counts drawer filters
  const activeFiltersCount = [
    currentCreatedFrom,
    currentCreatedTo,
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
              placeholder="Search company name, location, recruiter, or notes…"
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
          <div className="pt-3.5 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Added From Date</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background border-input"
                value={currentCreatedFrom}
                onChange={(e) => updateParams({ created_from: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Added To Date</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background border-input"
                value={currentCreatedTo}
                onChange={(e) => updateParams({ created_to: e.target.value })}
              />
            </div>
          </div>
        )}
      </div>

      {/* Container (Desktop Table + Mobile Cards) */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        {companies.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
              <Building2 className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                {activeFiltersCount > 0 || currentSearch
                  ? "No companies match your filters"
                  : "No companies added yet"}
              </p>
              <p className="text-xs text-muted-foreground text-center">
                {activeFiltersCount > 0 || currentSearch
                  ? "Try clearing your filters or search keywords to see all companies."
                  : "Save your target employers to organize applications and track contacts."}
              </p>
              {activeFiltersCount > 0 || currentSearch ? (
                <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                  Clear All Filters & Search
                </Button>
              ) : (
                <Link
                  href="/companies/new"
                  className={cn(buttonVariants({ variant: "default", size: "sm" }), "mt-2 text-xs")}
                >
                  Add Company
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
                    <TableHead className="text-xs font-semibold text-muted-foreground">Name</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Location</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">Recruiter</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">HR Email</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden lg:table-cell">Website</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-4">Added Date</TableHead>
                    <TableHead className="w-[44px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {companies.map((company, index) => {
                    const rowNumber = offset + index + 1;

                    return (
                      <TableRow
                        key={company.id}
                        className="hover:bg-muted/40 transition-colors border-border/50 group"
                      >
                        <TableCell className="text-xs text-muted-foreground/70 pl-4 py-3.5 text-center font-mono tabular-nums">
                          {rowNumber}
                        </TableCell>
                        <TableCell className="font-semibold text-sm text-foreground py-3.5">
                          <Link
                            href={`/companies/${company.id}`}
                            className="hover:text-primary transition-colors inline-block max-w-[180px] truncate"
                          >
                            {company.name}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground py-3.5">
                          {company.location ? (
                            <span className="inline-flex items-center gap-1 max-w-[160px] truncate">
                              <MapPin className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              {company.location}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden sm:table-cell py-3.5">
                          {company.recruiter_name ? (
                            <span className="inline-flex items-center gap-1 max-w-[140px] truncate">
                              <User className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              {company.recruiter_name}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden md:table-cell py-3.5">
                          {company.hr_email ? (
                            <a
                              href={`mailto:${company.hr_email}`}
                              className="hover:text-primary transition-colors max-w-[160px] truncate inline-block"
                            >
                              {company.hr_email}
                            </a>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-xs hidden lg:table-cell py-3.5">
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                              <Globe className="h-3 w-3" />
                              Website <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground text-right pr-4 py-3.5 tabular-nums">
                          {new Date(company.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="py-3.5 pr-3 text-right">
                          <Link
                            href={`/companies/${company.id}`}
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
              {companies.map((company, index) => {
                const rowNumber = offset + index + 1;

                return (
                    <div
                      key={company.id}
                      className="p-4 space-y-3 transition-colors hover:bg-muted/20"
                    >
                      {/* Top Row: Number + Name + Website */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[11px] font-mono text-muted-foreground/70 font-semibold tabular-nums">
                            #{rowNumber}
                          </span>
                          <Link
                            href={`/companies/${company.id}`}
                            className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                          >
                            {company.name}
                          </Link>
                        </div>

                        {company.website && (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-primary hover:underline inline-flex items-center gap-1 shrink-0 font-medium"
                          >
                            <Globe className="h-3 w-3" />
                            Site <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>

                      {/* Metadata Strip */}
                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-[11px] text-muted-foreground pt-0.5">
                        {company.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                            {company.location}
                          </span>
                        )}

                        {company.recruiter_name && (
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                            {company.recruiter_name}
                          </span>
                        )}

                        {company.hr_email && (
                          <a
                            href={`mailto:${company.hr_email}`}
                            className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            <Mail className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                            {company.hr_email}
                          </a>
                        )}
                      </div>

                      {/* Footer: Added Date + Details Button */}
                      <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                        <span>Added {new Date(company.created_at).toLocaleDateString()}</span>
                        <Link
                          href={`/companies/${company.id}`}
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