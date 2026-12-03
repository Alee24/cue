"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import { formatDate } from "@/lib/utils";

export default function CompletedAuditsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/quality-audit")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.status === "COMPLETED"))
      );
  }, []);

  const downloadFinalReport = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — FINAL QUALITY AUDIT REPORT", 14, 20);
    doc.setFontSize(11);
    doc.text(`SAR No: ${String(row.sarNo)}`, 14, 34);
    doc.text(`Description: ${String(row.description)}`, 14, 42);
    doc.text(`Audit Period: ${formatDate(String(row.auditStartDate))} to ${formatDate(String(row.auditEndDate))}`, 14, 50);
    doc.save(`${String(row.sarNo)}-final-report.pdf`);
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "auditStartDate", header: "Audit Start Date", accessorFn: (r) => formatDate(String(r.auditStartDate)) },
    { id: "auditEndDate", header: "Audit End Date", accessorFn: (r) => formatDate(String(r.auditEndDate)) },
    {
      id: "actions",
      header: "Final Report",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => downloadFinalReport(row.original)}>
          <Download className="h-3.5 w-3.5" /> Download Final Report
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title="Completed Quality Audits" subtitle="Closed audit engagements and final Commission reports">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Completed Audits" />
      </Card>
    </PortalShell>
  );
}
