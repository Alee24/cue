"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

const CATEGORIES = [
  "Data Collection",
  "Finance",
  "Institutional Accreditation",
  "Programme Accreditation",
  "Quality Audit",
  "Student Recruitment Agencies",
  "Qualification Recognition",
  "Other",
];

export default function NewHelpDeskTicketPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const now = new Date();
  const [senderName, setSenderName] = React.useState("");
  const [senderEmail, setSenderEmail] = React.useState("");
  const [ticketDate, setTicketDate] = React.useState(now.toISOString().slice(0, 10));
  const [ticketTime, setTicketTime] = React.useState(now.toTimeString().slice(0, 5));
  const [category, setCategory] = React.useState(CATEGORIES[0]);
  const [description, setDescription] = React.useState("");
  const [evidence, setEvidence] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (session?.user) {
      setSenderName(session.user.name ?? "");
      setSenderEmail(session.user.email ?? "");
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("senderName", senderName);
      fd.append("senderEmail", senderEmail);
      fd.append("ticketDate", ticketDate);
      fd.append("ticketTime", ticketTime);
      fd.append("category", category);
      fd.append("description", description);
      if (evidence) fd.append("evidence", evidence);

      const res = await fetch("/api/helpdesk", { method: "POST", body: fd });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to submit ticket.");
      } else {
        toast.success("Help Desk ticket submitted.");
        router.push("/helpdesk/submitted");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalShell title="New Support Ticket" subtitle="Commission Portal Help Desk">
      <Card className="max-w-2xl p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Sender Name *</Label>
            <Input value={senderName} onChange={(e) => setSenderName(e.target.value)} required />
          </div>
          <div>
            <Label>Sender Email *</Label>
            <Input type="email" value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} required />
          </div>
          <div>
            <Label>Date *</Label>
            <Input type="date" value={ticketDate} onChange={(e) => setTicketDate(e.target.value)} required />
          </div>
          <div>
            <Label>Time *</Label>
            <Input type="time" value={ticketTime} onChange={(e) => setTicketTime(e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <Label>Issue Category *</Label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Description *</Label>
            <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <Label>Attach Evidence (Optional, max 10MB)</Label>
            <Input type="file" onChange={(e) => setEvidence(e.target.files?.[0] ?? null)} />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDescription("");
                setEvidence(null);
              }}
            >
              Discard
            </Button>
            <Button type="submit" loading={submitting}>Submit Ticket</Button>
          </div>
        </form>
      </Card>
    </PortalShell>
  );
}
