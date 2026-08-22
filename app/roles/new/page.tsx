import { getCompanies } from "@/lib/api";
import { RoleForm } from "@/components/roles/role-form";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Building2, Plus } from "lucide-react";

export default async function NewRolePage() {
  const companies = await getCompanies();

  return (
    <div className="max-w-3xl mx-auto space-y-6 w-full">
      <Breadcrumbs items={[{ label: "Roles", href: "/roles" }, { label: "Add Role" }]} />

      {/* Top-Level Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Save New Job Role
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Save a target job listing to your pipeline for tracking applications and interviews.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 shadow-2xs">
        {companies.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto">
              <Building2 className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-foreground">No companies tracked yet</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              You need to record a company before adding specific roles for it.
            </p>
            <div className="pt-2">
              <Link href="/companies/new" className={buttonVariants({ variant: "default", size: "sm" })}>
                <Plus className="h-4 w-4 mr-1.5" />
                Add Company First
              </Link>
            </div>
          </div>
        ) : (
          <RoleForm companies={companies} />
        )}
      </div>
    </div>
  );
}