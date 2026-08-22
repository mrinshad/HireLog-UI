"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createCompany, updateCompany } from "@/lib/api";
import { Company } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  name: z.string().min(1, "Company name is required"),
  location: z.string().optional(),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  career_page_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  contact_page_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  recruiter_name: z.string().optional(),
  hr_email: z.string().email("Must be a valid email").optional().or(z.literal("")),
  other_emails: z.string().optional(),
  notes: z.string().optional(),
});

type CompanyFormValues = z.infer<typeof formSchema>;

interface CompanyFormProps {
  initialData?: Company;
}

export function CompanyForm({ initialData }: CompanyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          location: initialData.location || "",
          website: initialData.website || "",
          career_page_url: initialData.career_page_url || "",
          contact_page_url: initialData.contact_page_url || "",
          recruiter_name: initialData.recruiter_name || "",
          hr_email: initialData.hr_email || "",
          other_emails: initialData.other_emails || "",
          notes: initialData.notes || "",
        }
      : {
          name: "",
          location: "",
          website: "",
          career_page_url: "",
          contact_page_url: "",
          recruiter_name: "",
          hr_email: "",
          other_emails: "",
          notes: "",
        },
  });

  async function onSubmit(values: CompanyFormValues) {
    setIsSubmitting(true);
    try {
      const payload: Partial<Company> = {
        name: values.name.trim(),
        location: values.location?.trim() || undefined,
        website: values.website?.trim() || undefined,
        career_page_url: values.career_page_url?.trim() || undefined,
        contact_page_url: values.contact_page_url?.trim() || undefined,
        recruiter_name: values.recruiter_name?.trim() || undefined,
        hr_email: values.hr_email?.trim() || undefined,
        other_emails: values.other_emails?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };

      if (initialData) {
        await updateCompany(initialData.id, payload);
        toast.success("Company updated", {
          description: `${values.name} has been updated.`,
        });
      } else {
        await createCompany(payload);
        toast.success("Company added", {
          description: `${values.name} has been added.`,
        });
      }

      router.refresh();
      router.push("/companies");
    } catch (error) {
      console.error("Failed to submit form:", error);
      toast.error("Error", {
        description: "There was a problem saving the company. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* --- Basic Info --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Company Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-medium text-foreground">
              Company Name *
            </Label>
            <Input
              id="name"
              placeholder="e.g. Stripe, OpenAI, Acme Corp"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs font-medium text-foreground">
              Location
            </Label>
            <Input
              id="location"
              placeholder="e.g. Remote, San Francisco, CA"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("location")}
            />
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Web Links --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Web Portals & Careers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="website" className="text-xs font-medium text-foreground">
              Main Website
            </Label>
            <Input
              id="website"
              placeholder="https://company.com"
              type="url"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("website")}
            />
            {errors.website && (
              <p className="text-xs font-medium text-destructive">{errors.website.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="career_page_url" className="text-xs font-medium text-foreground">
              Careers Page URL
            </Label>
            <Input
              id="career_page_url"
              placeholder="https://company.com/careers"
              type="url"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("career_page_url")}
            />
            {errors.career_page_url && (
              <p className="text-xs font-medium text-destructive">{errors.career_page_url.message}</p>
            )}
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="contact_page_url" className="text-xs font-medium text-foreground">
              Contact Page URL
            </Label>
            <Input
              id="contact_page_url"
              placeholder="https://company.com/contact"
              type="url"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("contact_page_url")}
            />
            {errors.contact_page_url && (
              <p className="text-xs font-medium text-destructive">{errors.contact_page_url.message}</p>
            )}
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Contact Info --- */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Recruiter & Contact Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="recruiter_name" className="text-xs font-medium text-foreground">
              Recruiter / Contact Name
            </Label>
            <Input
              id="recruiter_name"
              placeholder="e.g. Jane Doe"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("recruiter_name")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hr_email" className="text-xs font-medium text-foreground">
              HR / Recruiter Email
            </Label>
            <Input
              id="hr_email"
              placeholder="recruiting@company.com"
              type="email"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("hr_email")}
            />
            {errors.hr_email && (
              <p className="text-xs font-medium text-destructive">{errors.hr_email.message}</p>
            )}
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="other_emails" className="text-xs font-medium text-foreground">
              Additional Contact Emails
            </Label>
            <Input
              id="other_emails"
              placeholder="Comma separated, e.g. talent@company.com, engineering@company.com"
              className="h-10 text-xs sm:text-sm bg-background"
              {...register("other_emails")}
            />
          </div>
        </div>
      </div>

      <Separator className="border-border/60" />

      {/* --- Notes --- */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-xs font-medium text-foreground">
          Notes & Insights
        </Label>
        <Textarea
          id="notes"
          placeholder="Culture details, referral contacts, interview style notes, compensation range…"
          className="resize-none text-xs sm:text-sm bg-background"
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
            ? "Update Company"
            : "Save Company"}
        </Button>
      </div>
    </form>
  );
}