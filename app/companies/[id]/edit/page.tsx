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
    <div className="max-w-3xl mx-auto space-y-6">
      <Breadcrumbs
        items={[
          { label: "Companies", href: "/companies" },
          { label: company.name, href: `/companies/${company.id}` },
          { label: "Edit" },
        ]}
      />
      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="pb-4 border-b border-border/60">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Edit {company.name}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Update company records, recruiter details, and career URLs.
          </p>
        </div>
        <CompanyForm initialData={company} />
      </div>
    </div>
  );
}