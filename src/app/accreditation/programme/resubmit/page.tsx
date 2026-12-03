"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

export default function ProgrammeResubmitPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=programme")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.stage === "RETURNED" || i.status === "REJECTED"))
      );
  }, []);

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "campusCode", header: "Campus", accessorKey: "campusCode" },
    { id: "feedbackReport", header: "Feedback", accessorKey: "feedbackReport" },
    { id: "stage", header: "Status", cell: ({ row }) => <Badge variant="danger">{String(row.original.stage)}</Badge> },
  ];

  return (
    <PortalShell title="Programme Accreditation Re-submissions" subtitle="Applications returned for correction and re-submission">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Programme Resubmissions" />
      </Card>
    </PortalShell>
  );
}
