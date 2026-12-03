"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export default function InstitutionalDraftsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/accreditation?scope=institution");
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems((json.items ?? []).filter((i) => i.status === "DRAFT"));
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const submitDraft = async (id: string) => {
    const res = await fetch("/api/accreditation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "institution", id, action: "SUBMIT" }),
    });
    if (res.ok) {
      toast.success("Institutional application submitted.");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "institutionName", header: "Institution Name", accessorKey: "institutionName" },
    { id: "tierName", header: "Tier", accessorKey: "tierName" },
    { id: "status", header: "Status", cell: () => <Badge variant="warning">DRAFT</Badge> },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => <Button size="sm" onClick={() => submitDraft(String(row.original.id))}>Resume &amp; Submit</Button>,
    },
  ];

  return (
    <PortalShell title="Institutional Accreditation Drafts" subtitle="Unsubmitted institutional charter & inspection drafts">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Institutional Drafts" />
      </Card>
    </PortalShell>
  );
}
