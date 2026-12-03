"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Award, MapPin, UserCheck, XCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function ProgrammeCompletedPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [kpis, setKpis] = React.useState({
    accreditedProgrammes: 0,
    teachingStaff: 0,
    campuses: 0,
    terminatedProgrammes: 0,
  });

  React.useEffect(() => {
    fetch("/api/accreditation?scope=programme")
      .then((r) => r.json())
      .then((d: { kpis?: typeof kpis; items?: Record<string, unknown>[] }) => {
        if (d.kpis) setKpis(d.kpis);
        setItems((d.items ?? []).filter((i) => i.stage === "COMPLETED"));
      });
  }, []);

  const groupBy = (key: string) => {
    const map: Record<string, number> = {};
    for (const item of items) {
      const k = String(item[key] ?? "Other");
      map[k] = (map[k] ?? 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  };

  const byDomain = groupBy("domainCode");
  const byLevel = groupBy("level");
  const byYear = items.reduce<Record<string, number>>((acc, i) => {
    const y = i.completedAt ? String(i.completedAt).slice(0, 4) : "2025";
    acc[y] = (acc[y] ?? 0) + 1;
    return acc;
  }, {});
  const yearData = Object.entries(byYear).map(([name, value]) => ({ name, value }));

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "domainCode", header: "Domain", accessorKey: "domainCode" },
    { id: "level", header: "Level", accessorKey: "level" },
    { id: "stage", header: "Status", cell: () => <Badge variant="success">COMPLETED</Badge> },
  ];

  return (
    <PortalShell title="Completed Programme Accreditations" subtitle="Accredited programmes & distribution analytics">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Accredited Programmes" value={kpis.accreditedProgrammes} icon={<Award className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaff} icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Campuses" value={kpis.campuses} icon={<MapPin className="h-5 w-5" />} />
          <KpiCard label="Terminated Programmes" value={kpis.terminatedProgrammes} icon={<XCircle className="h-5 w-5 text-red-500" />} />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "By Domain", data: byDomain, color: "#0284c7" },
            { title: "By Year", data: yearData, color: "#10b981" },
            { title: "By Level", data: byLevel, color: "#6366f1" },
          ].map((c) => (
            <Card key={c.title} className="p-5">
              <h3 className="text-sm font-semibold mb-3">{c.title}</h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={c.data}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill={c.color} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <DataTable data={items} columns={cols} title="Completed Accreditations" />
        </Card>
      </div>
    </PortalShell>
  );
}
