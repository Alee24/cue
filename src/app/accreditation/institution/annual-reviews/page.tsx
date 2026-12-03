"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export default function AnnualReviewsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=institution")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.isAnnualReview))
      );
  }, []);

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "no", header: "No", cell: ({ row }) => row.index + 1 },
    { id: "accreditationCode", header: "Accreditation Code", accessorKey: "accreditationCode" },
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "institutionType", header: "Institution Type", accessorKey: "institutionType" },
    { id: "institutionName", header: "Name", accessorKey: "institutionName" },
    { id: "location", header: "Location", accessorKey: "location" },
    { id: "sponsor", header: "Sponsor", accessorKey: "sponsor" },
    {
      id: "actions",
      header: "Action",
      cell: () => (
        <Button size="sm" variant="outline" onClick={() => toast.info("Annual review dossier opened.")}>
          View Review
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title="Institutional Annual Reviews" subtitle="Scheduled annual regulatory compliance reviews">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Annual Reviews" />
      </Card>
    </PortalShell>
  );
}
