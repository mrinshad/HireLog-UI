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
    <div className="max-w-3xl mx-auto space-y-6">
      <Breadcrumbs
        items={[
          { label: "Roles", href: "/roles" },
          { label: role.title },
          { label: "Edit" },
        ]}
      />
      <div className="rounded-xl border border-border/70 bg-card p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="pb-4 border-b border-border/60">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Edit Role
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Update job details, link, or requirements for {role.title}.
          </p>
        </div>
        <RoleForm companies={companies} initialData={role} />
      </div>
    </div>
  );
}