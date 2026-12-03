"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { formatDate } from "@/lib/utils";
import jsPDF from "jspdf";

interface Invitation {
  id: string;
  noticeNo: string;
  description: string;
  invitationDate: string;
  startDate: string;
  endDate: string;
  datasets: Array<{ id: string; datasetId: string; description: string }>;
}

export default function InvitationsPage() {
  const [invitations, setInvitations] = React.useState<Invitation[]>([]);

  React.useEffect(() => {
    fetch("/api/data-submission/invitations")
      .then((r) => r.json())
      .then((d: { invitations?: Invitation[] }) => setInvitations(d.invitations ?? []));
  }, []);

  const downloadLetter = (inv: Invitation) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL", 14, 20);
    doc.setFontSize(12);
    doc.text(`Official Data Collection Invitation — ${inv.noticeNo}`, 14, 32);
    doc.setFontSize(10);
    doc.text(`Description: ${inv.description}`, 14, 44);
    doc.text(`Window: ${formatDate(inv.startDate)} to ${formatDate(inv.endDate)}`, 14, 52);
    doc.text("Please submit all required datasets before the closing date.", 14, 66);
    doc.save(`${inv.noticeNo}-invitation-letter.pdf`);
  };

  const invCols: ColumnDef<Record<string, unknown>>[] = [
    { id: "noticeNo", header: "Notice No.", accessorKey: "noticeNo" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "invitationDate", header: "Invitation Date", accessorFn: (r) => formatDate(String(r.invitationDate)) },
    { id: "startDate", header: "Start Date", accessorFn: (r) => formatDate(String(r.startDate)) },
    { id: "endDate", header: "End Date", accessorFn: (r) => formatDate(String(r.endDate)) },
    {
      id: "actions",
      header: "Invitation Letter",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => downloadLetter(row.original as unknown as Invitation)}>
          <Download className="h-3.5 w-3.5" /> Download PDF
        </Button>
      ),
    },
  ];

  const datasetRows = invitations.flatMap((inv) =>
    inv.datasets.map((ds) => ({
      noticeNo: inv.noticeNo,
      datasetId: ds.datasetId,
      description: ds.description,
    }))
  );

  const dsCols: ColumnDef<Record<string, unknown>>[] = [
    { id: "noticeNo", header: "Notice No.", accessorKey: "noticeNo" },
    { id: "datasetId", header: "Dataset ID", accessorKey: "datasetId" },
    { id: "description", header: "Dataset Description", accessorKey: "description" },
  ];

  return (
    <PortalShell title="Data Collection Invitations" subtitle="Active regulatory notices and required datasets">
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Active Data Collection Invitations</h2>
          <DataTable data={invitations as unknown as Record<string, unknown>[]} columns={invCols} title="Invitations" />
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Required Datasets</h2>
          <DataTable data={datasetRows} columns={dsCols} title="Invitation Datasets" />
        </Card>
      </div>
    </PortalShell>
  );
}
