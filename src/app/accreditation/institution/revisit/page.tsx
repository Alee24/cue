"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";

const TEMPLATES = [
  { name: "Campus Profile Template (.docx)", file: "campus-profile-template.docx" },
  { name: "New Institution Proposal (.docx)", file: "new-institution-proposal.docx" },
  { name: "ODEL Self-Assessment Report (.docx)", file: "odel-sar-template.docx" },
  { name: "Standard Institutional SAR (.docx)", file: "standard-sar-template.docx" },
];

export default function InstitutionalRevisitPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=institution")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) =>
        setItems((d.items ?? []).filter((i) => i.isRevisit))
      );
  }, []);

  const downloadDocxTemplate = (fileName: string) => {
    const content = `Commission Portal Official Template: ${fileName}\nInstitution: Meridian University (INST-001)\n`;
    const blob = new Blob([content], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "institutionName", header: "Institution", accessorKey: "institutionName" },
    { id: "stage", header: "Stage", accessorKey: "stage" },
  ];

  return (
    <PortalShell title="Institutional Revisit & Templates" subtitle="Official DOCX templates and revisit requests">
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Downloadable Institutional Templates</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.map((t) => (
              <Button key={t.file} variant="outline" className="justify-start h-auto py-3 text-left" onClick={() => downloadDocxTemplate(t.file)}>
                <Download className="h-4 w-4 shrink-0 text-sky-600" />
                <span className="text-xs">{t.name}</span>
              </Button>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Revisit Requests</h2>
          <DataTable data={items} columns={cols} title="Revisit Requests" />
        </Card>
      </div>
    </PortalShell>
  );
}
