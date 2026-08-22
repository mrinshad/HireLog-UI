import { getCompaniesPaginated } from "@/lib/api";
import { CompanyTable } from "@/components/companies/company-table";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

interface CompaniesPageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

const DEFAULT_PAGE_SIZE = 20;

export default async function CompaniesPage({ searchParams }: CompaniesPageProps) {
  const params = await searchParams;
  const offset = Number(params.offset) || 0;
  const pageSize = Number(params.pageSize) || DEFAULT_PAGE_SIZE;

  const result = await getCompaniesPaginated({
    offset,
    pageSize,
    search: params.search,
  });

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Companies Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and manage target companies, recruiter contacts, and career links.
          </p>
        </div>
        <Link
          href="/companies/new"
          className={buttonVariants({ variant: "default", size: "sm", className: "h-9 font-medium shrink-0" })}
        >
          Add Company
        </Link>
      </div>

      <CompanyTable
        companies={result.data}
        total={result.total}
        offset={offset}
        pageSize={pageSize}
      />
    </div>
  );
}