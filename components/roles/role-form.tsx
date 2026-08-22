"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createRole, updateRole } from "@/lib/api";
import { Company, Role } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const formSchema = z.object({
  company_id: z.string().min(1, "Please select a company"),
  title: z.string().min(1, "Role title is required"),
  job_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  location: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

type RoleFormValues = z.infer<typeof formSchema>;

interface RoleFormProps {
  companies: Company[];
  initialData?: Role;
}

export function RoleForm({ companies, initialData }: RoleFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          company_id: initialData.company_id,
          title: initialData.title,
          job_url: initialData.job_url || "",
          location: initialData.location || "",
          source: initialData.source || "",
          notes: initialData.notes || "",
        }
      : {
          company_id: "",
          title: "",
          job_url: "",
          location: "",
          source: "",
          notes: "",
        },
  });

  async function onSubmit(values: RoleFormValues) {
    setIsSubmitting(true);
    try {
      const payload = {
        company_id: values.company_id,
        title: values.title.trim(),
        job_url: values.job_url?.trim() || undefined,
        location: values.location?.trim() || undefined,
        source: values.source?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };

      if (initialData) {
        await updateRole(initialData.id, payload);
        toast.success("Role updated", { description: `${values.title} has been updated.` });
      } else {
        await createRole(payload);
        toast.success("Role added", { description: `${values.title} has been saved.` });
      }

      router.refresh();
      router.push("/roles");
    } catch (error) {
      toast.error("Error", { description: "There was a problem saving the role." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* --- Role Information --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Target Role Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="company_id" className="text-xs font-medium text-foreground">
              Target Company *
            </Label>
            <Controller
              control={control}
              name="company_id"
              render={({ field }) => (
                <Select
                  onValueChange={(val) => { if (val) field.onChange(val); }}
                  defaultValue={field.value}
                >
                  <SelectTrigger id="company_id" className="h-10 text-xs sm:text-sm bg-background border-input">
                    <SelectValue placeholder="Select target company" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem
                        key={company.id}
                        value={company.id}
                        label={company.name}
                        className="text-xs sm:text-sm"
                      >
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.company_id && (
              <p className="text-xs font-medium text-destructive">{errors.company_id.message}</p>
            )}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="title" className="text-xs font-medium text-foreground">
              Role Title *
            </Label>
            <Input
              id="title"
              placeholder="e.g. Senior Frontend Engineer, Staff Product Designer"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs font-medium text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs font-medium text-foreground">
              Location
            </Label>
            <Input
              id="location"
              placeholder="e.g. Remote, San Francisco, CA"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("location")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="source" className="text-xs font-medium text-foreground">
              Listing Source
            </Label>
            <Controller
              control={control}
              name="source"
              render={({ field }) => (
                <Select
                  onValueChange={(val) => field.onChange(val)}
                  defaultValue={field.value || undefined}
                >
                  <SelectTrigger id="source" className="h-10 text-xs sm:text-sm bg-background border-input">
                    <SelectValue placeholder="Select job source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LinkedIn" className="text-xs sm:text-sm">LinkedIn</SelectItem>
                    <SelectItem value="Company Website" className="text-xs sm:text-sm">Company Website</SelectItem>
                    <SelectItem value="Referral" className="text-xs sm:text-sm">Referral</SelectItem>
                    <SelectItem value="Indeed" className="text-xs sm:text-sm">Indeed</SelectItem>
                    <SelectItem value="Wellfound" className="text-xs sm:text-sm">Wellfound</SelectItem>
                    <SelectItem value="Other" className="text-xs sm:text-sm">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="job_url" className="text-xs font-medium text-foreground">
              Job Posting URL
            </Label>
            <Input
              id="job_url"
              placeholder="https://..."
              type="url"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("job_url")}
            />
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Notes --- */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-xs font-medium text-foreground">
          Role Requirements & Preparation Notes
        </Label>
        <Textarea
          id="notes"
          placeholder="Required tech stack, salary range, team notes…"
          className="resize-none text-xs sm:text-sm bg-background border-input"
          rows={3}
          {...register("notes")}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
          className="text-xs h-9"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="text-xs h-9">
          {isSubmitting
            ? "Saving…"
            : initialData
            ? "Update Role"
            : "Save Role"}
        </Button>
      </div>
    </form>
  );
}