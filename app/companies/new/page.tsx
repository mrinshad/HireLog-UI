import { CompanyForm } from "@/components/companies/company-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export default function NewCompanyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Breadcrumbs items={[{ label: "Companies", href: "/companies" }, { label: "Add Company" }]} />
      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="pb-4 border-b border-border/60">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Add New Company
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Record company details, recruiter contact points, and career portals.
          </p>
        </div>
        <CompanyForm />
      </div>
    </div>
  );
}