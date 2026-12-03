"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

export default function QualityAuditApprovalsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/quality-audit");
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems(json.items ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, action: "APPROVE" | "REJECT") => {
    const res = await fetch("/api/quality-audit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) {
      toast.success(`Audit submission ${action.toLowerCase()}d.`);
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "sarNo", header: "SAR No.", accessorKey: "sarNo" },
    { id: "scope", header: "Scope", accessorKey: "scope" },
    { id: "description", header: "Description", accessorKey: "description" },
    {
      id: "approvalStatus",
      header: "Approval Status",
      cell: ({ row }) => (
        <Badge variant={row.original.approvalStatus === "APPROVED" ? "success" : "warning"}>
          {String(row.original.approvalStatus)}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) =>
        row.original.approvalStatus === "PENDING_APPROVAL" ? (
          <div className="flex gap-1.5">
            <Button size="sm" onClick={() => act(String(row.original.id), "APPROVE")}>
              <Check className="h-3.5 w-3.5" /> Approve
            </Button>
            <Button size="sm" variant="danger" onClick={() => act(String(row.original.id), "REJECT")}>
              <X className="h-3.5 w-3.5" /> Reject
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <PortalShell title="Quality Audit Internal Approvals" subtitle="Institutional sign-off queue for SARs and Roadmaps">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Quality Audit Approvals" />
      </Card>
    </PortalShell>
  );
}
