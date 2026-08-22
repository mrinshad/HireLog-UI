"use client";

import { Company } from "@/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "@/lib/use-debounce";
import { Checkbox } from "@/components/ui/checkbox";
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
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const initialSearch = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const updateParams = useCallback(
    (updates: Record<string, string>, resetOffset = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v);
        else params.delete(k);
      });
      if (resetOffset) params.set("offset", "0");
      router.push(`/companies?${params.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    const currentSearchInUrl = searchParams.get("search") || "";
    if (debouncedSearch !== currentSearchInUrl) {
      updateParams({ search: debouncedSearch });
    }
  }, [debouncedSearch, searchParams, updateParams]);

  const clearAll = () => {
    setSearchQuery("");
    router.push("/companies");
  };

  const currentSearch = searchParams.get("search") || "";
  const currentCreatedFrom = searchParams.get("created_from") || "";
  const currentCreatedTo = searchParams.get("created_to") || "";

  const activeFiltersCount = [
    currentSearch,
    currentCreatedFrom,
    currentCreatedTo,
  ].filter(Boolean).length;

  const isAllSelected = companies.length > 0 && selectedRowIds.size === companies.length;

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowIds(new Set(companies.map((c) => c.id)));
    } else {
      setSelectedRowIds(new Set());
    }
  };

  const toggleRow = (id: string) => {
    const next = new Set(selectedRowIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedRowIds(next);
  };

  return (
    <div className="space-y-4">
      {/* ── Standardized Toolbar ── */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ search: searchQuery });
            }}
            className="relative flex-1"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="search"
              placeholder="Search company name, location, recruiter, or notes…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-background border-border/60"
            />
          </form>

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

          {/* Clear button */}
          {activeFiltersCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-9 text-xs text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="h-3.5 w-3.5 mr-1" /> Clear
            </Button>
          )}
        </div>

        {/* Consolidated Filters Drawer */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Added From Date</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background"
                value={currentCreatedFrom}
                onChange={(e) => updateParams({ created_from: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Added To Date</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background"
                value={currentCreatedTo}
                onChange={(e) => updateParams({ created_to: e.target.value })}
              />
            </div>
          </div>
        )}
      </div>

      {/* Selected feedback */}
      {selectedRowIds.size > 0 && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-xs text-foreground">
          <span>
            <strong className="font-semibold">{selectedRowIds.size}</strong> company
            {selectedRowIds.size > 1 ? "ies" : "y"} selected
          </span>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setSelectedRowIds(new Set())}
            className="text-xs h-6 px-2"
          >
            Deselect all
          </Button>
        </div>
      )}

      {/* Container (Desktop Table + Mobile Cards) */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        {companies.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
              <Building2 className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                {activeFiltersCount > 0 ? "No companies match your filters" : "No companies added yet"}
              </p>
              <p className="text-xs text-muted-foreground text-center">
                {activeFiltersCount > 0
                  ? "Try clearing your filters to see all companies."
                  : "Save your target employers to organize applications and track contacts."}
              </p>
              {activeFiltersCount > 0 ? (
                <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                  Clear All Filters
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
                    <TableHead className="w-[40px] pl-4">
                      <Checkbox
                        checked={isAllSelected}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all companies"
                      />
                    </TableHead>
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
                  {companies.map((company) => {
                    const isSelected = selectedRowIds.has(company.id);

                    return (
                      <TableRow
                        key={company.id}
                        className={cn(
                          "hover:bg-muted/40 transition-colors border-border/50 group",
                          isSelected && "bg-primary/5"
                        )}
                      >
                        <TableCell className="pl-4 py-3.5">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleRow(company.id)}
                            aria-label={`Select ${company.name}`}
                          />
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
              <div className="flex items-center justify-between px-4 py-2.5 bg-muted/20 text-xs text-muted-foreground border-b border-border/50">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={toggleSelectAll}
                    id="mobile-select-all-companies"
                  />
                  <Label htmlFor="mobile-select-all-companies" className="text-xs text-muted-foreground cursor-pointer">
                    Select all ({companies.length})
                  </Label>
                </div>
                <span>Total: {total}</span>
              </div>

              {companies.map((company) => {
                const isSelected = selectedRowIds.has(company.id);

                return (
                  <div
                    key={company.id}
                    className={cn(
                      "p-4 space-y-3 transition-colors",
                      isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                    )}
                  >
                    {/* Top Row: Checkbox + Name + Website */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(company.id)}
                          aria-label={`Select ${company.name}`}
                        />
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