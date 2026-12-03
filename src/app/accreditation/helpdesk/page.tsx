"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export default function AccreditationHelpDeskPage() {
  const { data: session } = useSession();
  const [tickets, setTickets] = React.useState<Record<string, unknown>[]>([]);
  const [category, setCategory] = React.useState("Programme Accreditation");
  const [description, setDescription] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/helpdesk?module=ACCREDITATION");
    if (res.ok) {
      const json = (await res.json()) as { tickets: Record<string, unknown>[] };
      setTickets(json.tickets ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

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
      fd.append("category", category);
      fd.append("description", description);

      const res = await fetch("/api/helpdesk", { method: "POST", body: fd });
      if (res.ok) {
        toast.success("Accreditation inquiry sent.");
        setDescription("");
        await load();
      } else {
        toast.error("Failed to send message.");
      }
    } finally {
      setSending(false);
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "category", header: "Category", accessorKey: "category" },
    { id: "description", header: "Message", accessorKey: "description" },
    { id: "ticketDate", header: "Date", accessorKey: "ticketDate" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant="info">{String(row.original.status)}</Badge> },
  ];

  return (
    <PortalShell title="Accreditation Help Desk" subtitle="Direct communication channel with Accreditation Reviewers">
      <div className="space-y-6">
        <Card className="p-6 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Subject / Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>
            <div>
              <Label>Message *</Label>
              <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <Button type="submit" loading={sending}>Send Message</Button>
          </form>
        </Card>
        <Card className="p-6">
          <DataTable data={tickets} columns={cols} title="Accreditation Message History" />
        </Card>
      </div>
    </PortalShell>
  );
}
