"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Printer } from "lucide-react";
import jsPDF from "jspdf";
import { formatDate } from "@/lib/utils";

export default function ProgrammeSubmittedPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=programme")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.status === "APPROVED"))
      );
  }, []);

  const printSummary = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — PROGRAMME ACCREDITATION", 14, 20);
    doc.setFontSize(11);
    doc.text(`Accreditation No: ${String(row.accreditationNo)}`, 14, 34);
    doc.text(`Programme: ${String(row.programmeName)}`, 14, 42);
    doc.text(`Campus: ${String(row.campusCode)} | Level: ${String(row.level)}`, 14, 50);
    doc.text(`Stage: ${String(row.stage)} | Payment: ${String(row.paymentStatus)}`, 14, 58);
    doc.save(`${String(row.accreditationNo)}.pdf`);
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "campusCode", header: "Campus", accessorKey: "campusCode" },
    { id: "level", header: "Level", accessorKey: "level" },
    { id: "submittedAt", header: "Submitted On", accessorFn: (r) => formatDate(String(r.submittedAt)) },
    { id: "stage", header: "Stage", cell: ({ row }) => <Badge variant="info">{String(row.original.stage)}</Badge> },
    {
      id: "actions",
      header: "Preview / Print PDF",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => printSummary(row.original)}>
          <Printer className="h-3.5 w-3.5" /> Print PDF
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title="Submitted Programme Accreditations" subtitle="Active applications under Commission review">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Submitted Programmes" />
      </Card>
    </PortalShell>
  );
}
