"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Communication } from "@/types";
import { createCommunication } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Plus,
  Send,
  Inbox as InboxIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommunicationSectionProps {
  applicationId: string;
  communications: Communication[];
}

export function CommunicationSection({
  applicationId,
  communications,
}: CommunicationSectionProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [type, setType] = useState("Email");
  const [direction, setDirection] = useState("Sent");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type || !direction) {
      toast.info("Please select type and direction");
      return;
    }
    setIsSubmitting(true);
    try {
      await createCommunication({
        application_id: applicationId,
        type,
        direction,
        subject: subject || undefined,
        content: content || undefined,
        communication_date: new Date(date).toISOString(),
      });
      toast.success("Communication logged");
      setShowForm(false);
      setType("Email");
      setDirection("Sent");
      setSubject("");
      setContent("");
      setDate(new Date().toISOString().split("T")[0]);
      router.refresh();
    } catch {
      toast.error("Failed to log communication");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-4 shadow-2xs">
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div>
          <h2 className="text-base font-semibold text-foreground tracking-tight flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            Communications & Messages
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {communications.length} interaction{communications.length !== 1 ? "s" : ""} recorded with this company
          </p>
        </div>
        <Button
          variant={showForm ? "secondary" : "outline"}
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="text-xs h-8 gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          {showForm ? "Close Form" : "Log Interaction"}
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-border/70 p-4 bg-secondary/30 space-y-3.5 animate-in fade-in duration-150"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Type *</Label>
              <Select value={type} onValueChange={(val) => { if (val) setType(val); }}>
                <SelectTrigger className="h-9 text-xs bg-background">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Phone">Phone</SelectItem>
                  <SelectItem value="Video Call">Video Call</SelectItem>
                  <SelectItem value="In-person">In-person</SelectItem>
                  <SelectItem value="LinkedIn Message">LinkedIn Message</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Direction *</Label>
              <Select value={direction} onValueChange={(val) => { if (val) setDirection(val); }}>
                <SelectTrigger className="h-9 text-xs bg-background">
                  <SelectValue placeholder="Direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sent">Sent (Outbound)</SelectItem>
                  <SelectItem value="Received">Received (Inbound)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Date</Label>
              <Input
                type="date"
                className="h-9 text-xs bg-background"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Subject / Title</Label>
            <Input
              className="h-9 text-xs bg-background"
              placeholder="e.g. Technical screening feedback"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Details & Notes</Label>
            <Textarea
              className="text-xs bg-background resize-none"
              rows={3}
              placeholder="Key notes, questions discussed, or next steps…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
              className="text-xs h-8"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="text-xs h-8">
              {isSubmitting ? "Saving…" : "Save Record"}
            </Button>
          </div>
        </form>
      )}

      {/* Communication list */}
      {communications.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted-foreground">
          No communication records logged yet.
        </div>
      ) : (
        <div className="space-y-2">
          {communications.map((comm) => {
            const isExpanded = expandedId === comm.id;
            return (
              <div
                key={comm.id}
                className="rounded-lg border border-border/60 bg-card/60 overflow-hidden transition-colors hover:border-border"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : comm.id)}
                  className="flex items-center justify-between w-full p-3.5 hover:bg-muted/40 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="rounded-md bg-secondary p-1.5 text-muted-foreground shrink-0">
                      {comm.direction === "Sent" ? (
                        <Send className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <InboxIcon className="h-3.5 w-3.5 text-amber-500" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-xs text-foreground">
                          {comm.subject || comm.type}
                        </span>
                        <Badge
                          variant={comm.direction === "Sent" ? "default" : "secondary"}
                          className="text-[10px] px-1.5 py-0 h-4 font-normal"
                        >
                          {comm.direction}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(comm.communication_date).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>{comm.type}</span>
                      </div>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-3.5 pt-1 text-xs border-t border-border/40 bg-muted/20">
                    {comm.content ? (
                      <p className="whitespace-pre-wrap text-foreground/90 leading-relaxed">
                        {comm.content}
                      </p>
                    ) : (
                      <p className="text-muted-foreground italic">No detailed notes recorded.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}