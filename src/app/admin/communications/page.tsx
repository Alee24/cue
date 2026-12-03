"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function AdminCommunicationsPage() {
  const [title, setTitle] = React.useState("");
  const [targetRole, setTargetRole] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "BROADCAST", title, message, targetRole: targetRole || undefined }),
      });
      const json = (await res.json()) as { sentCount?: number; error?: string };
      if (res.ok) {
        toast.success(`Communication sent to ${json.sentCount ?? 0} user(s).`);
        setTitle("");
        setMessage("");
      } else {
        toast.error(json.error ?? "Failed to send communication.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <PortalShell title="Broadcast Communication" subtitle="Send official Commission notices to universities and roles">
      <Card className="max-w-2xl p-6">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <Label>Subject / Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Q4 Accreditation Submission Circular" required />
          </div>
          <div>
            <Label>Target Audience</Label>
            <Select value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              <option value="">All Users &amp; Universities</option>
              <option value="INSTITUTION_APPROVER">Vice-Chancellors / Institution Approvers</option>
              <option value="DATA_OFFICER">Data Officers</option>
              <option value="COMMISSION_REVIEWER">Commission Reviewers</option>
              <option value="FINANCE_OFFICER">Finance Officers</option>
            </Select>
          </div>
          <div>
            <Label>Message *</Label>
            <Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
          </div>
          <Button type="submit" loading={sending}>Send Communication</Button>
        </form>
      </Card>
    </PortalShell>
  );
}
