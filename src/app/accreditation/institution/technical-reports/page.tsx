"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function TechnicalReportsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=institution")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.technicalReportNo))
      );
  }, []);

  const downloadReport = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — TECHNICAL INSPECTION REPORT", 14, 20);
    doc.setFontSize(11);
    doc.text(`Document No: ${String(row.technicalReportNo)}`, 14, 34);
    doc.text(`Institution: ${String(row.institutionName)}`, 14, 42);
    doc.text(`Recommendation: ${String(row.recommendation ?? "Recommended")}`, 14, 54);
    doc.save(`${String(row.technicalReportNo)}.pdf`);
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "technicalReportNo", header: "Document No", accessorKey: "technicalReportNo" },
    { id: "institutionName", header: "Institution Name", accessorKey: "institutionName" },
    { id: "createdAt", header: "Date", accessorFn: (r) => formatDate(String(r.createdAt)) },
    {
      id: "actions",
      header: "Report & Recommendation",
      cell: ({ row }) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" onClick={() => downloadReport(row.original)}>
            <Download className="h-3.5 w-3.5" /> Download Report
          </Button>
          <Button size="sm" onClick={() => toast.info(String(row.original.recommendation ?? "No recommendation notes."))}>
            Recommendation Reporting
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PortalShell title="Institutional Technical Reports" subtitle="Inspection panel findings and recommendations">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Technical Reports" />
      </Card>
    </PortalShell>
  );
}
