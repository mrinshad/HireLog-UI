"use client";

import { Role, Company } from "@/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  ArrowRight,
  Briefcase,
  Building2,
  Edit2,
  ExternalLink,
  Filter,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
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
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const updateParams = useCallback(
    (updates: Record<string, string>, resetOffset = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v);
        else params.delete(k);
      });
      if (resetOffset) params.set("offset", "0");
      router.push(`/roles?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => router.push("/roles");

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId);

  const companyOptions = companies.map((c) => ({ value: c.id, label: c.name }));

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

  const activeFiltersCount = [
    currentSearch,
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
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateParams({ search: fd.get("search") as string });
            }}
            className="relative flex-1"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="search"
              placeholder="Search title, company name, location, source…"
              defaultValue={currentSearch}
              className="pl-9 h-9 text-sm bg-background border-border/60"
            />
          </form>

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

          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-9 text-xs text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="h-3.5 w-3.5 mr-1" /> Clear
            </Button>
          )}
        </div>

        {showAdvancedFilters && (
          <div className="pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in duration-150">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Filter by Company</Label>
              <FilterCombobox
                options={companyOptions}
                value={currentCompanyId}
                onValueChange={(v) => updateParams({ company_id: v })}
                placeholder="All companies"
                searchPlaceholder="Search companies…"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Posting Source</Label>
              <FilterCombobox
                options={sourceOptions}
                value={currentSource}
                onValueChange={(v) => updateParams({ source: v })}
                placeholder="All sources"
                searchPlaceholder="Search sources…"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Added From</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background"
                value={currentCreatedFrom}
                onChange={(e) => updateParams({ created_from: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Added To</Label>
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
            <strong className="font-semibold">{selectedRowIds.size}</strong> role
            {selectedRowIds.size > 1 ? "s" : ""} selected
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

      {/* Table */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/60 bg-muted/20">
              <TableHead className="w-[40px] pl-4">
                <Checkbox
                  checked={roles.length > 0 && selectedRowIds.size === roles.length}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedRowIds(new Set(roles.map((r) => r.id)));
                    } else {
                      setSelectedRowIds(new Set());
                    }
                  }}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground">Role Title</TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground">Company</TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">Location</TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">Source</TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-4">Added Date</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <Briefcase className="h-8 w-8 text-muted-foreground/40" />
                    <p className="text-sm font-semibold text-foreground">
                      {activeFiltersCount > 0 ? "No matching roles found" : "No saved roles yet"}
                    </p>
                    <p className="text-xs text-muted-foreground text-center">
                      {activeFiltersCount > 0
                        ? "Try clearing your filters to see all available roles."
                        : "Save job roles you intend to apply to or are tracking."}
                    </p>
                    {activeFiltersCount > 0 ? (
                      <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                        Clear All Filters
                      </Button>
                    ) : (
                      <Link
                        href="/roles/new"
                        className={cn(buttonVariants({ variant: "default", size: "sm" }), "mt-2 text-xs")}
                      >
                        Add Job Role
                      </Link>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              roles.map((role) => {
                const company = getCompany(role.company_id);
                const isSelected = selectedRowIds.has(role.id);

                return (
                  <TableRow
                    key={role.id}
                    className={cn(
                      "hover:bg-muted/40 transition-colors border-border/50 group",
                      isSelected && "bg-primary/5"
                    )}
                  >
                    <TableCell className="pl-4 py-3.5">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          const next = new Set(selectedRowIds);
                          if (checked) next.add(role.id);
                          else next.delete(role.id);
                          setSelectedRowIds(next);
                        }}
                        aria-label={`Select ${role.title}`}
                      />
                    </TableCell>
                    <TableCell className="font-semibold text-sm text-foreground py-3.5">
                      <div className="flex items-center gap-1.5 max-w-[200px] truncate">
                        {role.title}
                        {role.job_url && (
                          <a
                            href={role.job_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted-foreground hover:text-primary transition-colors"
                            title="Open job listing"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground py-3.5">
                      {company ? (
                        <Link
                          href={`/companies/${company.id}`}
                          className="hover:text-foreground transition-colors max-w-[160px] truncate inline-block"
                        >
                          {company.name}
                        </Link>
                      ) : (
                        "Unknown"
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden sm:table-cell py-3.5">
                      {role.location ? (
                        <span className="inline-flex items-center gap-1 max-w-[140px] truncate">
                          <MapPin className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                          {role.location}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell py-3.5">
                      {role.source || "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground text-right pr-4 py-3.5 tabular-nums">
                      {new Date(role.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="py-3.5 pr-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/roles/${role.id}/edit`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon-xs" }),
                            "text-muted-foreground hover:text-foreground opacity-60 group-hover:opacity-100 transition-opacity"
                          )}
                          title="Edit role"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/applications/new?role_id=${role.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon-xs" }),
                            "text-primary hover:bg-primary/10 opacity-70 group-hover:opacity-100 transition-opacity"
                          )}
                          title="Track application for this role"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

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