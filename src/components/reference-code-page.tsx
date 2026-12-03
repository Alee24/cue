"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";

interface CodeTableSpec {
  category: string;
  title: string;
  extraHeader?: string;
}

export function ReferenceCodePage({
  pageTitle,
  subtitle,
  tables,
}: {
  pageTitle: string;
  subtitle: string;
  tables: CodeTableSpec[];
}) {
  const [dataMap, setDataMap] = React.useState<Record<string, Record<string, unknown>[]>>({});

  React.useEffect(() => {
    const cats = tables.map((t) => t.category).join(",");
    fetch(`/api/codes?categories=${encodeURIComponent(cats)}`)
      .then((r) => r.json())
      .then((d: { items?: Array<{ category: string } & Record<string, unknown>> }) => {
        const grouped: Record<string, Record<string, unknown>[]> = {};
        for (const item of d.items ?? []) {
          if (!grouped[item.category]) grouped[item.category] = [];
          grouped[item.category].push(item);
        }
        setDataMap(grouped);
      });
  }, [tables]);

  return (
    <PortalShell title={pageTitle} subtitle={subtitle}>
      <div className="space-y-6">
        {tables.map((t) => {
          const cols: ColumnDef<Record<string, unknown>>[] = [
            { id: "code", header: "Code", accessorKey: "code" },
            { id: "name", header: "Description / Name", accessorKey: "name" },
            ...(t.extraHeader
              ? [{ id: "extra", header: t.extraHeader, accessorKey: "extra" }]
              : []),
          ];
          return (
            <Card key={t.category} className="p-6">
              <h2 className="text-base font-semibold mb-4">{t.title}</h2>
              <DataTable
                data={dataMap[t.category] ?? []}
                columns={cols}
                title={t.title}
              />
            </Card>
          );
        })}
      </div>
    </PortalShell>
  );
}
