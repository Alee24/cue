"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export default function ProgrammeDraftsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/accreditation?scope=programme");
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems((json.items ?? []).filter((i) => i.status === "DRAFT"));
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resumeAndSubmit = async (id: string) => {
    const res = await fetch("/api/accreditation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "programme", id, action: "SUBMIT" }),
    });
    if (res.ok) {
      toast.success("Application submitted for Completeness check.");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "campusCode", header: "Campus", accessorKey: "campusCode" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "domainCode", header: "Domain", accessorKey: "domainCode" },
    { id: "level", header: "Level", accessorKey: "level" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant="warning">{String(row.original.status)}</Badge> },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => (
        <Button size="sm" onClick={() => resumeAndSubmit(String(row.original.id))}>Resume &amp; Submit</Button>
      ),
    },
  ];

  return (
    <PortalShell title="Programme Accreditation Drafts" subtitle="Unsubmitted programme accreditation applications">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Programme Drafts" />
      </Card>
    </PortalShell>
  );
}
