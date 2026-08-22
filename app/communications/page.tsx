import { getCommunicationsPaginated, getApplications, getRoles, getCompanies } from "@/lib/api";
import { CommunicationTable } from "@/components/communications/communication-table";

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function CommunicationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const offset = Number(params.offset) || 0;
  const pageSize = Number(params.pageSize) || 20;

  const [result, applications, roles, companies] = await Promise.all([
    getCommunicationsPaginated({ offset, pageSize }),
    getApplications(),
    getRoles(),
    getCompanies(),
  ]);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Communications Log
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review all inbound and outbound recruiting emails, interviews, and call notes.
          </p>
        </div>
      </div>

      <CommunicationTable
        communications={result.data}
        applications={applications}
        roles={roles}
        companies={companies}
        total={result.total}
        offset={offset}
        pageSize={pageSize}
      />
    </div>
  );
}
