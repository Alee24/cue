"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card, Label, Modal, Textarea } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Check, Eye, X, Ban } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function DataApprovalsPage() {
  const [batches, setBatches] = React.useState<Record<string, unknown>[]>([]);
  const [rejectId, setRejectId] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState("");
  const [previewBatch, setPreviewBatch] = React.useState<Record<string, unknown> | null>(null);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/data-submission/approvals");
    if (res.ok) {
      const json = (await res.json()) as { batches: Record<string, unknown>[] };
      setBatches(json.batches ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, action: "APPROVE" | "REJECT" | "CANCEL", rejReason?: string) => {
    const res = await fetch("/api/data-submission/approvals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, reason: rejReason }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(json.error ?? "Action failed.");
    } else {
      toast.success(`Batch ${action.toLowerCase()}d.`);
      setRejectId(null);
      setReason("");
      await load();
    }
  };

  const columns: ColumnDef<Record<string, unknown>>[] = [
    { id: "datasetType", header: "Dataset", accessorKey: "datasetType" },
    { id: "fileName", header: "Uploaded Template", accessorKey: "fileName" },
    { id: "rowCount", header: "Rows", accessorKey: "rowCount" },
    { id: "sentOn", header: "Sent On", accessorFn: (r) => formatDate(String(r.sentOn)) },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const s = String(row.original.status);
        const v = s === "APPROVED" ? "success" : s === "REJECTED" ? "danger" : "warning";
        return <Badge variant={v}>{s}</Badge>;
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const id = String(row.original.id);
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={() => setPreviewBatch(row.original)}>
              <Eye className="h-3.5 w-3.5" /> View Data
            </Button>
            {row.original.status === "PENDING_APPROVAL" && (
              <>
                <Button size="sm" onClick={() => act(id, "APPROVE")}>
                  <Check className="h-3.5 w-3.5" /> Approve
                </Button>
                <Button size="sm" variant="danger" onClick={() => setRejectId(id)}>
                  <X className="h-3.5 w-3.5" /> Reject
                </Button>
                <Button size="sm" variant="secondary" onClick={() => act(id, "CANCEL")}>
                  <Ban className="h-3.5 w-3.5" /> Cancel
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <PortalShell title="Data Submission Approvals" subtitle="Review, preview, and sign off on submitted data batches">
      <Card className="p-6">
        <DataTable data={batches} columns={columns} title="Approval Requests" />
      </Card>

      <Modal open={Boolean(rejectId)} onClose={() => setRejectId(null)} title="Reject Data Batch">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rejectId) act(rejectId, "REJECT", reason);
          }}
          className="space-y-4"
        >
          <div>
            <Label>Rejection Reason *</Label>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRejectId(null)}>Cancel</Button>
            <Button type="submit" variant="danger">Confirm Rejection</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewBatch)}
        onClose={() => setPreviewBatch(null)}
        title={`Batch Preview — ${String(previewBatch?.fileName ?? "")}`}
        maxWidth="max-w-3xl"
      >
        <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">
          {JSON.stringify(previewBatch?.previewData ?? [], null, 2)}
        </pre>
      </Modal>
    </PortalShell>
  );
}
