"use client";

import { Communication, Application, Role, Company } from "@/types";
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
import { Badge } from "@/components/ui/badge";
import { buttonVariants, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Filter,
  Inbox,
  MessageSquare,
  Search,
  Send,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommunicationTableProps {
  communications: Communication[];
  applications: Application[];
  roles: Role[];
  companies: Company[];
  total: number;
  offset: number;
  pageSize: number;
}

const COMM_TYPES = [
  "Email",
  "Phone",
  "Video Call",
  "In-person",
  "LinkedIn Message",
  "Other",
];

export function CommunicationTable({
  communications,
  applications,
  roles,
  companies,
  total,
  offset,
  pageSize,
}: CommunicationTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");

  const updateParams = useCallback(
    (updates: Record<string, string>, resetOffset = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v);
        else params.delete(k);
      });
      if (resetOffset) params.set("offset", "0");
      router.push(`/communications?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setDirectionFilter("all");
    router.push("/communications");
  };

  const getAppDetails = useCallback((applicationId: string) => {
    const app = applications.find((a) => a.id === applicationId);
    if (!app) return { roleTitle: "Unknown", companyName: "Unknown", appId: null };
    const role = roles.find((r) => r.id === app.role_id);
    const company = role ? companies.find((c) => c.id === role.company_id) : null;
    return {
      roleTitle: role?.title || "Unknown Role",
      companyName: company?.name || "Unknown Company",
      appId: app.id,
    };
  }, [applications, roles, companies]);

  // Client-side filtering for immediate snappy responsiveness
  const filteredComms = useMemo(() => {
    return communications.filter((comm) => {
      if (typeFilter !== "all" && comm.type.toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }
      if (directionFilter !== "all" && comm.direction.toLowerCase() !== directionFilter.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const { roleTitle, companyName } = getAppDetails(comm.application_id);
        const matchSubject = comm.subject?.toLowerCase().includes(query);
        const matchContent = comm.content?.toLowerCase().includes(query);
        const matchType = comm.type.toLowerCase().includes(query);
        const matchCompany = companyName.toLowerCase().includes(query);
        const matchRole = roleTitle.toLowerCase().includes(query);
        return matchSubject || matchContent || matchType || matchCompany || matchRole;
      }
      return true;
    });
  }, [communications, typeFilter, directionFilter, searchQuery, getAppDetails]);

  const activeFiltersCount = [
    searchQuery,
    typeFilter !== "all" ? typeFilter : "",
    directionFilter !== "all" ? directionFilter : "",
  ].filter(Boolean).length;

  const isAllSelected = filteredComms.length > 0 && selectedRowIds.size === filteredComms.length;

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowIds(new Set(filteredComms.map((c) => c.id)));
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
      {/* ── Standardized Search & Filter Toolbar ── */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search subject, recruiter messages, company, role…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-background border-border/60"
            />
          </div>

          {/* Quick direction selector */}
          <div className="w-full sm:w-[160px]">
            <Select value={directionFilter} onValueChange={(val) => { if (val) setDirectionFilter(val); }}>
              <SelectTrigger className="h-9 text-xs sm:text-sm bg-background border-border/60">
                <SelectValue placeholder="All Directions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Directions</SelectItem>
                <SelectItem value="Sent">Sent (Outbound)</SelectItem>
                <SelectItem value="Received">Received (Inbound)</SelectItem>
              </SelectContent>
            </Select>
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

        {/* Advanced Filters Expandable Drawer */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Interaction Type</Label>
              <Select value={typeFilter} onValueChange={(val) => { if (val) setTypeFilter(val); }}>
                <SelectTrigger className="h-9 text-xs bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {COMM_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Direction</Label>
              <Select value={directionFilter} onValueChange={(val) => { if (val) setDirectionFilter(val); }}>
                <SelectTrigger className="h-9 text-xs bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Directions</SelectItem>
                  <SelectItem value="Sent">Sent (Outbound)</SelectItem>
                  <SelectItem value="Received">Received (Inbound)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* Selected feedback */}
      {selectedRowIds.size > 0 && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-xs text-foreground">
          <span>
            <strong className="font-semibold">{selectedRowIds.size}</strong> item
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

      {/* Container (Desktop Table + Mobile Cards) */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-2xs">
        {filteredComms.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
              <MessageSquare className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                {activeFiltersCount > 0 ? "No matching communications" : "No communications logged yet"}
              </p>
              <p className="text-xs text-muted-foreground text-center">
                {activeFiltersCount > 0
                  ? "Try clearing or adjusting your search keyword."
                  : "Communications logged from your application details pages will appear in this centralized view."}
              </p>
              {activeFiltersCount > 0 && (
                <Button variant="outline" size="sm" onClick={clearAll} className="mt-2 text-xs">
                  Clear All Filters
                </Button>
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
                        aria-label="Select all communications"
                      />
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Date</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Type</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Direction</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Subject / Summary</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">Company</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">Role</TableHead>
                    <TableHead className="w-[44px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredComms.map((comm) => {
                    const { roleTitle, companyName, appId } = getAppDetails(comm.application_id);
                    const isSelected = selectedRowIds.has(comm.id);

                    return (
                      <TableRow
                        key={comm.id}
                        className={cn(
                          "hover:bg-muted/40 transition-colors border-border/50 group",
                          isSelected && "bg-primary/5"
                        )}
                      >
                        <TableCell className="pl-4 py-3.5">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleRow(comm.id)}
                            aria-label="Select communication"
                          />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground py-3.5 tabular-nums">
                          {new Date(comm.communication_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className="text-xs font-normal">
                            {comm.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge
                            variant={comm.direction === "Sent" ? "default" : "secondary"}
                            className="text-[11px] font-normal"
                          >
                            {comm.direction}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-medium text-foreground py-3.5 max-w-[240px] truncate">
                          <Link
                            href={`/communications/${comm.id}`}
                            className="hover:text-primary transition-colors inline-block max-w-[220px] truncate"
                          >
                            {comm.subject || comm.type}
                          </Link>
                        </TableCell>
                        <TableCell className="font-semibold text-sm text-foreground py-3.5">
                          {appId ? (
                            <Link href={`/applications/${appId}`} className="hover:text-primary transition-colors">
                              {companyName}
                            </Link>
                          ) : (
                            companyName
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden sm:table-cell py-3.5 max-w-[180px] truncate">
                          {roleTitle}
                        </TableCell>
                        <TableCell className="py-3.5 pr-3 text-right">
                          <Link
                            href={`/communications/${comm.id}`}
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "icon-xs" }),
                              "text-muted-foreground hover:text-foreground opacity-60 group-hover:opacity-100 transition-opacity"
                            )}
                            title="View communication details"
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
                    id="mobile-select-all-comms"
                  />
                  <Label htmlFor="mobile-select-all-comms" className="text-xs text-muted-foreground cursor-pointer">
                    Select all ({filteredComms.length})
                  </Label>
                </div>
                <span>Total: {total}</span>
              </div>

              {filteredComms.map((comm) => {
                const { roleTitle, companyName, appId } = getAppDetails(comm.application_id);
                const isSelected = selectedRowIds.has(comm.id);

                return (
                  <div
                    key={comm.id}
                    className={cn(
                      "p-4 space-y-3 transition-colors",
                      isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                    )}
                  >
                    {/* Header Row: Checkbox + Badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(comm.id)}
                          aria-label={`Select ${comm.subject || comm.type}`}
                        />
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(comm.communication_date).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge
                          variant={comm.direction === "Sent" ? "default" : "secondary"}
                          className="text-[10px] px-1.5 py-0 h-4 font-normal"
                        >
                          {comm.direction}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                          {comm.type}
                        </Badge>
                      </div>
                    </div>

                    {/* Subject Link */}
                    <div>
                      <Link
                        href={`/communications/${comm.id}`}
                        className="font-semibold text-sm text-foreground hover:text-primary transition-colors block truncate"
                      >
                        {comm.subject || `${comm.direction} ${comm.type}`}
                      </Link>
                    </div>

                    {/* Company & Role Context */}
                    <div className="text-xs text-muted-foreground">
                      {appId ? (
                        <Link href={`/applications/${appId}`} className="hover:text-foreground transition-colors">
                          <span className="font-medium text-foreground">{companyName}</span>
                          {" — "}
                          <span>{roleTitle}</span>
                        </Link>
                      ) : (
                        <span>
                          <span className="font-medium text-foreground">{companyName}</span>
                          {" — "}
                          <span>{roleTitle}</span>
                        </span>
                      )}
                    </div>

                    {/* Footer: Details Button */}
                    <div className="pt-2 border-t border-border/40 text-right">
                      <Link
                        href={`/communications/${comm.id}`}
                        className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                      >
                        View Details <ArrowRight className="h-3 w-3" />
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
