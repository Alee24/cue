"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { GraduationCap, Users, UserCheck, MapPin } from "lucide-react";

export default function ProgrammesPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [kpis, setKpis] = React.useState({ studentCount: 0, teachingStaffCount: 0, programmeCount: 0, campusCount: 0 });

  React.useEffect(() => {
    fetch("/api/profile/programmes")
      .then((r) => r.json())
      .then((d: { items?: Record<string, unknown>[] }) => setItems(d.items ?? []));
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d: { kpis?: typeof kpis }) => d.kpis && setKpis(d.kpis));
  }, []);

  const columns: ColumnDef<Record<string, unknown>>[] = [
    { id: "code", header: "Code", accessorKey: "code" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "level", header: "Programme Level", accessorKey: "level" },
  ];

  return (
    <PortalShell title="Academic Programmes" subtitle="Registered teaching programmes">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Students Enrolled" value={kpis.studentCount} icon={<Users className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaffCount} icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Teaching Programmes" value={kpis.programmeCount} icon={<GraduationCap className="h-5 w-5" />} />
          <KpiCard label="University Campuses" value={kpis.campusCount} icon={<MapPin className="h-5 w-5" />} />
        </div>
        <Card className="p-6">
          <DataTable data={items} columns={columns} title="Programmes" />
        </Card>
      </div>
    </PortalShell>
  );
}
