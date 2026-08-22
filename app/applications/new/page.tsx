import { getRoles, getCompanies } from "@/lib/api";
import { ApplicationForm } from "@/components/applications/application-form";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Briefcase, Plus } from "lucide-react";

export default async function NewApplicationPage() {
  const [roles, companies] = await Promise.all([
    getRoles(),
    getCompanies(),
  ]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Breadcrumbs
        items={[
          { label: "Applications", href: "/applications" },
          { label: "Track Application" },
        ]}
      />

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="pb-4 border-b border-border/60">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Track New Application
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Link a saved job role to your pipeline and record current stage & recruiter contacts.
          </p>
        </div>

        {roles.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto">
              <Briefcase className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-foreground">No roles saved yet</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              You need to save a job role and its target company before tracking an application for it.
            </p>
            <div className="pt-2">
              <Link href="/roles/new" className={buttonVariants({ variant: "default", size: "sm" })}>
                <Plus className="h-4 w-4 mr-1" />
                Add Saved Role First
              </Link>
            </div>
          </div>
        ) : (
          <ApplicationForm roles={roles} companies={companies} />
        )}
      </div>
    </div>
  );
}