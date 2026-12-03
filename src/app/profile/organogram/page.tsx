"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Download, Trash2, Upload, Users, UserCheck, GraduationCap, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function OrganogramPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [kpis, setKpis] = React.useState({ studentCount: 0, teachingStaffCount: 0, programmeCount: 0, campusCount: 0 });
  const [title, setTitle] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const load = React.useCallback(async () => {
    const [oRes, pRes] = await Promise.all([fetch("/api/profile/organograms"), fetch("/api/profile")]);
    if (oRes.ok) {
      const j = (await oRes.json()) as { items: Record<string, unknown>[] };
      setItems(j.items ?? []);
    }
    if (pRes.ok) {
      const p = (await pRes.json()) as { kpis: typeof kpis };
      setKpis(p.kpis);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select an organogram document to upload.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("file", file);
      const res = await fetch("/api/profile/organogram/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Upload failed.");
      } else {
        toast.success("Organogram uploaded.");
        setTitle("");
        setFile(null);
        await load();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/profile/organograms?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Organogram deleted.");
      await load();
    }
  };

  const columns: ColumnDef<Record<string, unknown>>[] = [
    { id: "title", header: "Document Title", accessorKey: "title" },
    { id: "fileName", header: "File Name", accessorKey: "fileName" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <a
            href={`/api/profile/organogram/upload?id=${encodeURIComponent(String(row.original.id))}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </a>
          <Button type="button" size="sm" variant="danger" onClick={() => handleDelete(String(row.original.id))}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PortalShell title="Organogram" subtitle="Institutional governance & organizational structure charts">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Students Enrolled" value={kpis.studentCount} icon={<Users className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaffCount} icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Teaching Programmes" value={kpis.programmeCount} icon={<GraduationCap className="h-5 w-5" />} />
          <KpiCard label="University Campuses" value={kpis.campusCount} icon={<MapPin className="h-5 w-5" />} />
        </div>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Upload Organogram</h2>
          <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-3 items-end">
            <div>
              <Label>Document Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., 2026 Governance Organogram" required />
            </div>
            <div>
              <Label>Organogram File (PDF / PNG)</Label>
              <Input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
            </div>
            <div>
              <Button type="submit" loading={uploading}>
                <Upload className="h-4 w-4" /> Upload Organogram
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <DataTable data={items} columns={columns} title="Organograms" />
        </Card>
      </div>
    </PortalShell>
  );
}
