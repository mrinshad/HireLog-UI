import { getCompany } from "@/lib/api";
import { CompanyForm } from "@/components/companies/company-form";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCompanyPage({ params }: PageProps) {
  const resolvedParams = await params;
  const company = await getCompany(resolvedParams.id);

  if (!company) {
    return notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 w-full">
      <Breadcrumbs
        items={[
          { label: "Companies", href: "/companies" },
          { label: company.name, href: `/companies/${company.id}` },
          { label: "Edit" },
        ]}
      />

      {/* Top-Level Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Edit {company.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Update employer records, recruiter contacts, and career URLs.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 shadow-2xs">
        <CompanyForm initialData={company} />
      </div>
    </div>
  );
}