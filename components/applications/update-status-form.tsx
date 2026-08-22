"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateApplicationStatus } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowRight, FastForward } from "lucide-react";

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

interface UpdateStatusFormProps {
  applicationId: string;
  currentStatus: string;
}

export function UpdateStatusForm({
  applicationId,
  currentStatus,
}: UpdateStatusFormProps) {
  const router = useRouter();
  const currentIdx = STATUSES.indexOf(currentStatus);

  // Only allow statuses that come after the current one.
  // Always allow terminal statuses (Rejected, Ghosted, Withdrawn) from any position.
  const allowedStatuses = STATUSES.filter((s, i) => {
    if (s === currentStatus) return false;
    if (["Rejected", "Ghosted", "Withdrawn"].includes(s)) return true;
    return i > currentIdx;
  });

  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isTerminal = ["Offer", "Rejected", "Ghosted", "Withdrawn"].includes(
    currentStatus
  );

  if (isTerminal || allowedStatuses.length === 0) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!status) {
      toast.info("Please select a new status");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateApplicationStatus(
        applicationId,
        status,
        notes || undefined
      );
      toast.success("Status Updated", {
        description: `Application moved to ${status}.`,
      });
      setStatus("");
      setNotes("");
      router.refresh();
    } catch {
      toast.error("Error updating status", { description: "Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-t border-border/60 pt-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-foreground flex items-center gap-1.5">
          <FastForward className="h-4 w-4 text-primary" />
          Advance Pipeline Stage
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Select Next Status *</Label>
          <Select value={status} onValueChange={(val) => { if (val) setStatus(val); }}>
            <SelectTrigger className="h-9 text-xs bg-background">
              <SelectValue placeholder="Choose next stage…" />
            </SelectTrigger>
            <SelectContent>
              {allowedStatuses.map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Transition Note (Optional)</Label>
          <Textarea
            placeholder="e.g. Cleared screen, round 1 set for next Monday…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none text-xs bg-background"
            rows={1}
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <Button
          type="submit"
          disabled={isSubmitting || !status}
          size="sm"
          className="text-xs h-8 gap-1.5"
        >
          {isSubmitting ? "Updating…" : "Confirm Advance Stage"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </form>
  );
}