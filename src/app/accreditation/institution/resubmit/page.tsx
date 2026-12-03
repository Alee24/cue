"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

export default function InstitutionalResubmitPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=institution")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.stage === "RETURNED" || i.status === "REJECTED"))
      );
  }, []);

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "institutionName", header: "Institution Name", accessorKey: "institutionName" },
    { id: "feedbackReport", header: "Feedback", accessorKey: "feedbackReport" },
    { id: "stage", header: "Status", cell: ({ row }) => <Badge variant="danger">{String(row.original.stage)}</Badge> },
  ];

  return (
    <PortalShell title="Institutional Re-submissions" subtitle="Applications returned for additional documentation">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Institutional Resubmissions" />
      </Card>
    </PortalShell>
  );
}
