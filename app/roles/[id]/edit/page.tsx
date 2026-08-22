import { getCompanies, getRole } from "@/lib/api";
import { RoleForm } from "@/components/roles/role-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { notFound } from "next/navigation";

interface EditRolePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: EditRolePageProps) {
  const { id } = await params;
  const [role, companies] = await Promise.all([
    getRole(id),
    getCompanies(),
  ]);

  if (!role) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 w-full">
      <Breadcrumbs
        items={[
          { label: "Roles", href: "/roles" },
          { label: role.title },
          { label: "Edit" },
        ]}
      />

      {/* Top-Level Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Edit Role
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Update job details, source URL, or requirements for {role.title}.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 shadow-2xs">
        <RoleForm companies={companies} initialData={role} />
      </div>
    </div>
  );
}