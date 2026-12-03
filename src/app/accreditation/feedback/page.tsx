"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function AccreditationFeedbackPage() {
  const { data: session } = useSession();
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const now = new Date();
      const fd = new FormData();
      fd.append("module", "ACCREDITATION");
      fd.append("senderName", session?.user?.name ?? "Officer");
      fd.append("senderEmail", session?.user?.email ?? "officer@meridian.edu.local");
      fd.append("ticketDate", now.toISOString().slice(0, 10));
      fd.append("ticketTime", now.toTimeString().slice(0, 5));
      fd.append("category", `Feedback: ${subject}`);
      fd.append("description", message);

      const res = await fetch("/api/helpdesk", { method: "POST", body: fd });
      if (res.ok) {
        toast.success("Accreditation feedback submitted.");
        setSubject("");
        setMessage("");
      } else {
        toast.error("Failed to submit feedback.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <PortalShell title="Accreditation Feedback" subtitle="Submit service feedback to the Commission Accreditation Directorate">
      <Card className="max-w-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Subject *</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div>
            <Label>Feedback Message *</Label>
            <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
          </div>
          <Button type="submit" loading={sending}>Submit Feedback</Button>
        </form>
      </Card>
    </PortalShell>
  );
}
