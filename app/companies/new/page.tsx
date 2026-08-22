import { CompanyForm } from "@/components/companies/company-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export default function NewCompanyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 w-full">
      <Breadcrumbs items={[{ label: "Companies", href: "/companies" }, { label: "Add Company" }]} />

      {/* Top-Level Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Add New Company
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Record target employer details, recruiter contact points, and career portals.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 shadow-2xs">
        <CompanyForm />
      </div>
    </div>
  );
}