"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

const TABS = [
  { key: "COMPLETENESS", label: "Completeness Feedback" },
  { key: "PEER_REVIEW", label: "Peer Review" },
  { key: "VERIFICATION", label: "Verification of Academic Resources" },
];

export default function InstitutionalPendingActionsPage() {
  const [tab, setTab] = React.useState("COMPLETENESS");
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=institution")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) => setItems(d.items ?? []));
  }, []);

  const filtered = items.filter((i) => !i.pendingActionTab || i.pendingActionTab === tab);

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "institutionName", header: "Institution", accessorKey: "institutionName" },
    { id: "stage", header: "Stage", accessorKey: "stage" },
    {
      id: "actions",
      header: "Actions",
      cell: () => (
        <Button size="sm" onClick={() => toast.success("Institutional action response submitted.")}>
          Respond
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title="Institutional Pending Actions" subtitle="Commission feedback requiring institutional response">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                tab === t.key
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Card className="p-6">
          <DataTable data={filtered} columns={cols} title={`Institutional Pending Actions - ${tab}`} />
        </Card>
      </div>
    </PortalShell>
  );
}
