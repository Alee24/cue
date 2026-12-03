"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card, Input, Label } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminSubmissionsControlPage() {
  const [allowGlobal, setAllowGlobal] = React.useState(true);
  const [invitations, setInvitations] = React.useState<Record<string, unknown>[]>([]);
  const [noticeNo, setNoticeNo] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [startDate, setStartDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = React.useState(new Date().toISOString().slice(0, 10));

  const load = React.useCallback(async () => {
    const [sRes, aRes] = await Promise.all([fetch("/api/system-settings"), fetch("/api/admin")]);
    if (sRes.ok) {
      const s = (await sRes.json()) as { setting?: { allowDataSubmission: boolean } };
      setAllowGlobal(s.setting?.allowDataSubmission ?? true);
    }
    if (aRes.ok) {
      const a = (await aRes.json()) as { invitations: Record<string, unknown>[] };
      setInvitations(a.invitations ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const toggleGlobal = async () => {
    const next = !allowGlobal;
    const res = await fetch("/api/system-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ allowDataSubmission: next }),
    });
    if (res.ok) {
      setAllowGlobal(next);
      toast.success(next ? "Data submissions ALLOWED globally." : "Data submissions DENIED globally.");
    }
  };

  const toggleInv = async (id: string, isActive: boolean) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_INVITATION", id, isActive }),
    });
    if (res.ok) {
      toast.success(isActive ? "Invitation opened." : "Invitation closed.");
      await load();
    }
  };

  const createInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_INVITATION", noticeNo, description, startDate, endDate }),
    });
    if (res.ok) {
      toast.success("Data collection invitation created.");
      setNoticeNo("");
      setDescription("");
      await load();
    } else {
      toast.error("Failed to create invitation.");
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "noticeNo", header: "Notice No.", accessorKey: "noticeNo" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "startDate", header: "Start", accessorFn: (r) => formatDate(String(r.startDate)) },
    { id: "endDate", header: "End", accessorFn: (r) => formatDate(String(r.endDate)) },
    {
      id: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "danger"}>
          {row.original.isActive ? "ALLOWED" : "DENIED"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Control",
      cell: ({ row }) => (
        <Button
          size="sm"
          variant={row.original.isActive ? "danger" : "primary"}
          onClick={() => toggleInv(String(row.original.id), !row.original.isActive)}
        >
          {row.original.isActive ? "Deny / Close" : "Allow / Open"}
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title="Allow / Deny Data Submissions" subtitle="Global submission lock & collection notice windows">
      <div className="space-y-6">
        <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Global Data Submission Gate</h2>
            <p className="text-xs text-slate-500">
              Currently: <strong>{allowGlobal ? "ALLOWED — Institutions can upload datasets" : "DENIED — Uploads blocked system-wide"}</strong>
            </p>
          </div>
          <Button variant={allowGlobal ? "danger" : "primary"} onClick={toggleGlobal}>
            {allowGlobal ? "Deny All Submissions" : "Allow Submissions"}
          </Button>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Create New Data Collection Invitation</h2>
          <form onSubmit={createInvitation} className="grid gap-4 sm:grid-cols-4 items-end">
            <div><Label>Notice No.</Label><Input value={noticeNo} onChange={(e) => setNoticeNo(e.target.value)} placeholder="NOT-2026-002" required /></div>
            <div><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mid-Year Census" required /></div>
            <div><Label>Start Date</Label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required /></div>
            <div><Label>End Date</Label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required /></div>
            <div className="sm:col-span-4"><Button type="submit">Publish Invitation</Button></div>
          </form>
        </Card>

        <Card className="p-6">
          <DataTable data={invitations} columns={cols} title="Data Invitations" />
        </Card>
      </div>
    </PortalShell>
  );
}
