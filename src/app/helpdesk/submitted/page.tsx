"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

export default function SubmittedTicketsPage() {
  const [tickets, setTickets] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/helpdesk?status=SUBMITTED")
      .then((r) => r.json())
      .then((d: { tickets?: Record<string, unknown>[] }) => setTickets(d.tickets ?? []));
  }, []);

  const columns: ColumnDef<Record<string, unknown>>[] = [
    { id: "idx", header: "#", cell: ({ row }) => row.index + 1 },
    { id: "category", header: "Category", accessorKey: "category" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "ticketDate", header: "Date", accessorKey: "ticketDate" },
    { id: "ticketTime", header: "Time", accessorKey: "ticketTime" },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <Badge variant="warning">{String(row.original.status)}</Badge>,
    },
  ];

  return (
    <PortalShell title="Submitted Support Tickets" subtitle="Open inquiries awaiting Commission response">
      <Card className="p-6">
        <DataTable data={tickets} columns={columns} title="Submitted Tickets" />
      </Card>
    </PortalShell>
  );
}
