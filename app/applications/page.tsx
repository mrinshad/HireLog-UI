import { getApplicationsPaginated, getRoles, getCompanies } from "@/lib/api";
import { ApplicationTable } from "@/components/applications/application-table";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

interface ApplicationsPageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

const DEFAULT_PAGE_SIZE = 20;

export default async function ApplicationsPage({ searchParams }: ApplicationsPageProps) {
  const params = await searchParams;
  const offset = Number(params.offset) || 0;
  const pageSize = Number(params.pageSize) || DEFAULT_PAGE_SIZE;

  const [result, roles, companies] = await Promise.all([
    getApplicationsPaginated({
      offset,
      pageSize,
      search: params.search,
      roleId: params.role_id,
      status: params.status,
      replyReceived: params.reply_received,
      updatedFrom: params.updated_from,
      updatedTo: params.updated_to,
    }),
    getRoles(),
    getCompanies(),
  ]);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Applications Master Tracker
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search, filter, and track all submitted and in-progress job applications.
          </p>
        </div>
        <Link
          href="/applications/new"
          className={buttonVariants({ variant: "default", size: "sm", className: "h-9 font-medium shrink-0" })}
        >
          Track New Application
        </Link>
      </div>

      <ApplicationTable
        applications={result.data}
        roles={roles}
        companies={companies}
        total={result.total}
        offset={offset}
        pageSize={pageSize}
      />
    </div>
  );
}