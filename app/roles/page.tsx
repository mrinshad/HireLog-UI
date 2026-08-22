import { getRolesPaginated, getCompanies } from "@/lib/api";
import { RoleTable } from "@/components/roles/role-table";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function RolesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const offset = Number(params.offset) || 0;
  const pageSize = Number(params.pageSize) || 20;

  const [result, companies] = await Promise.all([
    getRolesPaginated({
      offset,
      pageSize,
      search: params.search,
      companyId: params.company_id,
      source: params.source,
      createdFrom: params.created_from,
      createdTo: params.created_to,
    }),
    getCompanies(),
  ]);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Saved Job Roles
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track open positions, target titles, and job posting URLs across companies.
          </p>
        </div>
        <Link
          href="/roles/new"
          className={buttonVariants({ variant: "default", size: "sm", className: "h-9 font-medium shrink-0" })}
        >
          Add Role
        </Link>
      </div>

      <RoleTable
        roles={result.data}
        companies={companies}
        total={result.total}
        offset={offset}
        pageSize={pageSize}
      />
    </div>
  );
}