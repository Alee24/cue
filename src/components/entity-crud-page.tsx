"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Button, Card, Input, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export interface FieldSpec {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "textarea" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
}

export function EntityCrudPage({
  title,
  subtitle,
  entity,
  fields,
  columns,
}: {
  title: string;
  subtitle: string;
  entity: string;
  fields: FieldSpec[];
  columns: { key: string; header: string; format?: (row: Record<string, unknown>) => string }[];
}) {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [form, setForm] = React.useState<Record<string, string>>({});
  const [editItem, setEditItem] = React.useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    const res = await fetch(`/api/profile/${entity}`);
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems(json.items ?? []);
    }
  }, [entity]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/profile/${entity}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Record added.");
        setForm({});
        await load();
      } else {
        const err = (await res.json()) as { error?: string };
        toast.error(err.error ?? "Failed to add record.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/profile/${entity}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editItem, id: editItem.id }),
      });
      if (res.ok) {
        toast.success("Record updated.");
        setEditItem(null);
        await load();
      } else {
        toast.error("Failed to update record.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/profile/${entity}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Record deleted.");
      await load();
    } else {
      toast.error("Failed to delete record.");
    }
  };

  const tableCols: ColumnDef<Record<string, unknown>>[] = [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
    },
    ...columns.map((c) => ({
      id: c.key,
      header: c.header,
      accessorFn: (row: Record<string, unknown>) =>
        c.format ? c.format(row) : String(row[c.key] ?? ""),
    })),
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              const copy: Record<string, unknown> = { ...row.original };
              for (const f of fields) {
                if (f.type === "date" && typeof copy[f.key] === "string") {
                  copy[f.key] = String(copy[f.key]).slice(0, 10);
                }
              }
              setEditItem(copy);
            }}
          >
            <Edit className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button
            type="button"
            size="sm"
            variant="danger"
            onClick={() => handleDelete(String(row.original.id))}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  const renderField = (
    f: FieldSpec,
    value: string,
    onChange: (val: string) => void
  ) => {
    if (f.type === "textarea") {
      return (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={f.required}
        />
      );
    }
    if (f.type === "select") {
      return (
        <Select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={f.required}
        >
          <option value="">Select {f.label}...</option>
          {(f.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      );
    }
    return (
      <Input
        type={f.type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={f.required}
      />
    );
  };

  return (
    <PortalShell title={title} subtitle={subtitle}>
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4 text-sky-600" /> Add New Entry
          </h2>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => (
              <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2 lg:col-span-3" : ""}>
                <Label>{f.label}</Label>
                {renderField(f, form[f.key] ?? "", (val) =>
                  setForm((prev) => ({ ...prev, [f.key]: val }))
                )}
              </div>
            ))}
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" loading={saving}>
                Save Record
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <DataTable data={items} columns={tableCols} title={title} />
        </Card>
      </div>

      <Modal
        open={Boolean(editItem)}
        onClose={() => setEditItem(null)}
        title={`Edit ${title}`}
      >
        {editItem && (
          <form onSubmit={handleUpdate} className="space-y-4">
            {fields.map((f) => (
              <div key={f.key}>
                <Label>{f.label}</Label>
                {renderField(f, String(editItem[f.key] ?? ""), (val) =>
                  setEditItem((prev) => (prev ? { ...prev, [f.key]: val } : prev))
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditItem(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Update Record
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </PortalShell>
  );
}
