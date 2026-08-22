"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createApplication } from "@/lib/api";
import { Application, Company, Role } from "@/types";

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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const STATUSES = [
  "Interested",
  "Planned",
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
  "Ghosted",
  "Withdrawn",
];

const formSchema = z.object({
  role_id: z.string().min(1, "Please select a role"),
  status: z.string().min(1, "Please select a status"),
  applied_date: z.string().optional(),
  reply_received: z.boolean().optional(),
  last_reply_date: z.string().optional(),
  contact_person: z.string().optional(),
  contact_info: z.string().optional(),
  notes: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof formSchema>;

interface ApplicationFormProps {
  roles: Role[];
  companies: Company[];
  initialData?: Application;
}

export function ApplicationForm({ roles, companies, initialData }: ApplicationFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          role_id: initialData.role_id,
          status: initialData.status,
          applied_date: initialData.applied_date
            ? new Date(initialData.applied_date).toISOString().split("T")[0]
            : "",
          reply_received: initialData.reply_received ?? false,
          last_reply_date: initialData.last_reply_date
            ? new Date(initialData.last_reply_date).toISOString().split("T")[0]
            : "",
          contact_person: initialData.contact_person || "",
          contact_info: initialData.contact_info || "",
          notes: initialData.notes || "",
        }
      : {
          role_id: "",
          status: "Applied",
          applied_date: new Date().toISOString().split("T")[0],
          reply_received: false,
          last_reply_date: "",
          contact_person: "",
          contact_info: "",
          notes: "",
        },
  });

  const replyReceived = watch("reply_received");

  const getRoleLabel = (role: Role) => {
    const company = companies.find((c) => c.id === role.company_id);
    return `${company?.name || "Unknown"} — ${role.title}`;
  };

  async function onSubmit(values: ApplicationFormValues) {
    setIsSubmitting(true);
    try {
      const payload: Partial<Application> = {
        role_id: values.role_id,
        status: values.status,
        applied_date: values.applied_date
          ? new Date(values.applied_date).toISOString()
          : undefined,
        reply_received: values.reply_received ?? false,
        last_reply_date: values.last_reply_date
          ? new Date(values.last_reply_date).toISOString()
          : undefined,
        contact_person: values.contact_person?.trim() || undefined,
        contact_info: values.contact_info?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };

      await createApplication(payload);

      toast.success(
        initialData ? "Application updated" : "Application tracked",
        { description: "Your application details have been saved." }
      );

      router.refresh();
      router.push("/applications");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Please try again.";
      const isDuplicate =
        message.includes("duplicate key") ||
        message.includes("unique constraint");

      toast.error(isDuplicate ? "Already Tracked" : "Error", {
        description: isDuplicate
          ? "You are already tracking an application for this role."
          : "There was a problem saving the application.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* --- Target Role & Pipeline Stage --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Target Role & Pipeline Stage
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="role_id" className="text-xs font-medium text-foreground">
              Target Job Role *
            </Label>
            <Controller
              control={control}
              name="role_id"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={!!initialData}
                >
                  <SelectTrigger id="role_id" className="h-10 text-xs sm:text-sm bg-background border-input">
                    <SelectValue placeholder="Select target company & role…" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id} label={getRoleLabel(role)} className="text-xs sm:text-sm">
                        {getRoleLabel(role)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.role_id && (
              <p className="text-xs font-medium text-destructive">{errors.role_id.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status" className="text-xs font-medium text-foreground">
              Current Stage *
            </Label>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="status" className="h-10 text-xs sm:text-sm bg-background border-input">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs sm:text-sm">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="applied_date" className="text-xs font-medium text-foreground">
              Date Applied
            </Label>
            <Input
              id="applied_date"
              type="date"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("applied_date")}
            />
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Contact & Response Details --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Recruiter & Response Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="contact_person" className="text-xs font-medium text-foreground">
              Recruiter / Contact Name
            </Label>
            <Input
              id="contact_person"
              placeholder="e.g. Sarah Jenkins"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("contact_person")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact_info" className="text-xs font-medium text-foreground">
              Contact Email / Phone
            </Label>
            <Input
              id="contact_info"
              placeholder="e.g. sarah.recruiter@company.com"
              className="h-10 text-xs sm:text-sm bg-background border-input"
              {...register("contact_info")}
            />
          </div>

          <div className="sm:col-span-2 space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <Controller
                control={control}
                name="reply_received"
                render={({ field }) => (
                  <Checkbox
                    id="reply_received"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="reply_received" className="text-xs text-foreground cursor-pointer font-medium">
                Company has sent a response / reply
              </Label>
            </div>

            {replyReceived && (
              <div className="space-y-1.5 animate-in fade-in duration-150">
                <Label htmlFor="last_reply_date" className="text-xs font-medium text-foreground">
                  Date of Response
                </Label>
                <Input
                  id="last_reply_date"
                  type="date"
                  className="h-10 text-xs sm:text-sm bg-background border-input sm:w-1/2"
                  {...register("last_reply_date")}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Notes --- */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-xs font-medium text-foreground">
          Application Notes & Preparation
        </Label>
        <Textarea
          id="notes"
          placeholder="Initial recruiter impressions, interview question prep, custom resume version notes…"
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
            ? "Update Application"
            : "Save & Track"}
        </Button>
      </div>
    </form>
  );
}