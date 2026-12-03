"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

const STAGES = [
  { key: "COMPLETENESS", label: "1. Completeness [20%]", pct: 20 },
  { key: "PEER_REVIEW", label: "2. Peer Review [40%]", pct: 40 },
  { key: "VERIFICATION", label: "3. Verification [60%]", pct: 60 },
  { key: "BOARD_APPROVAL", label: "4. Board Approval [80%]", pct: 80 },
  { key: "COMPLETED", label: "5. Completed [100%]", pct: 100 },
];

export default function ProgrammeStatusPage() {
  const [activeStage, setActiveStage] = React.useState("COMPLETENESS");
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  React.useEffect(() => {
    fetch("/api/accreditation?scope=programme")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) => setItems(d.items ?? []));
  }, []);

  const filtered = items.filter((i) => i.stage === activeStage);
  const currentPct = STAGES.find((s) => s.key === activeStage)?.pct ?? 20;

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "campusCode", header: "Campus", accessorKey: "campusCode" },
    { id: "level", header: "Level", accessorKey: "level" },
    { id: "stage", header: "Stage", cell: ({ row }) => <Badge variant="info">{String(row.original.stage)}</Badge> },
  ];

  return (
    <PortalShell title="Programme Accreditation Status" subtitle="5-Stage regulatory progress tracker">
      <div className="space-y-6">
        <Card className="p-4">
          <div className="flex flex-wrap gap-2">
            {STAGES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setActiveStage(s.key)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeStage === s.key
                    ? "bg-sky-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="mt-4 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-2 rounded-full bg-sky-600 transition-all"
              style={{ width: `${currentPct}%` }}
            />
          </div>
        </Card>

        <Card className="p-6">
          <DataTable data={filtered} columns={cols} title={`Programme Stage - ${activeStage}`} />
        </Card>
      </div>
    </PortalShell>
  );
}
