"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

export default function OpenAmendmentsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/data-submission/amendments")
      .then((r) => r.json())
      .then((d: { amendments?: Record<string, unknown>[] }) => setItems(d.amendments ?? []));
  }, []);

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "notice", header: "Notice No.", accessorFn: (r) => (r.invitation as { noticeNo?: string })?.noticeNo ?? "" },
    { id: "description", header: "Amendment Description", accessorKey: "description" },
    { id: "datasets", header: "Datasets", accessorFn: (r) => Array.isArray(r.datasets) ? r.datasets.join(", ") : "" },
    { id: "justification", header: "Justification", accessorKey: "justification" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant="warning">{String(row.original.status)}</Badge> },
  ];

  return (
    <PortalShell title="Open Amendment Requests" subtitle="Submitted data amendment requests and selected datasets">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Open Amendments" />
      </Card>
    </PortalShell>
  );
}
