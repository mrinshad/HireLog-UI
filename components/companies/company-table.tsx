"use client";

import { Company } from "@/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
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
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ExternalLink,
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

  const clearAll = () => router.push("/companies");
  const currentSearch = searchParams.get("search") || "";
  const hasSearch = !!currentSearch;

  return (
    <div className="space-y-4">
      {/* Search Toolbar */}
      <div className="rounded-xl border border-border/70 bg-card p-4 shadow-2xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            updateParams({ search: fd.get("search") as string });
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="search"
              placeholder="Search company name, location, recruiter, or notes…"
              defaultValue={currentSearch}
              className="pl-9 h-9 text-sm bg-background border-border/60"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="h-9 text-xs">
            Search
          </Button>
          {hasSearch && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-9 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5 mr-1" /> Clear
            </Button>
          )}
        </form>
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

      {/* Table */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/60 bg-muted/20">
              <TableHead className="w-[40px] pl-4">
                <Checkbox
                  checked={companies.length > 0 && selectedRowIds.size === companies.length}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedRowIds(new Set(companies.map((c) => c.id)));
                    } else {
                      setSelectedRowIds(new Set());
                    }
                  }}
                  aria-label="Select all"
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
            {companies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <Building2 className="h-8 w-8 text-muted-foreground/40" />
                    <p className="text-sm font-semibold text-foreground">
                      {hasSearch ? "No companies match your search" : "No companies added yet"}
                    </p>
                    <p className="text-xs text-muted-foreground text-center">
                      {hasSearch
                        ? "Try adjusting your search keywords."
                        : "Save your target employers to organize applications and track contacts."}
                    </p>
                    {hasSearch ? (
                      <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                        Clear Search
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
                </TableCell>
              </TableRow>
            ) : (
              companies.map((company) => {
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
                        onCheckedChange={(checked) => {
                          const next = new Set(selectedRowIds);
                          if (checked) next.add(company.id);
                          else next.delete(company.id);
                          setSelectedRowIds(next);
                        }}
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