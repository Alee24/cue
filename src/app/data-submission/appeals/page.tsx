"use client";

import * as React from "react";
import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { Button, Input, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Plus, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function AppealsPage() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Record<string, unknown> | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [form, setForm] = React.useState({
    caseRefNo: "",
    studentIdOrPassport: "",
    admissionNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    caseDescription: "",
    caseDate: new Date().toISOString().slice(0, 10),
    verdict: "Warning",
    verdictDate: new Date().toISOString().slice(0, 10),
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      caseRefNo: "",
      studentIdOrPassport: "",
      admissionNo: "",
      firstName: "",
      middleName: "",
      lastName: "",
      caseDescription: "",
      caseDate: new Date().toISOString().slice(0, 10),
      verdict: "Warning",
      verdictDate: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (row: Record<string, unknown>) => {
    setEditing(row);
    setForm({
      caseRefNo: String(row.caseRefNo ?? ""),
      studentIdOrPassport: String(row.studentIdOrPassport ?? ""),
      admissionNo: String(row.admissionNo ?? ""),
      firstName: String(row.firstName ?? ""),
      middleName: String(row.middleName ?? ""),
      lastName: String(row.lastName ?? ""),
      caseDescription: String(row.caseDescription ?? ""),
      caseDate: formatDate(String(row.caseDate)),
      verdict: String(row.verdict ?? "Warning"),
      verdictDate: formatDate(String(row.verdictDate)),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/data-submission/records", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...form, id: editing.id } : form),
    });
    if (res.ok) {
      toast.success(editing ? "Appeal updated." : "Appeal added.");
      setModalOpen(false);
      setRefreshKey((k) => k + 1);
    } else {
      toast.error("Failed to save appeal.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/data-submission/records?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Appeal deleted.");
      setRefreshKey((k) => k + 1);
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "no", header: "#", cell: ({ row }) => row.index + 1 },
    { id: "caseRefNo", header: "Case Ref No.", accessorKey: "caseRefNo" },
    { id: "admissionNo", header: "Admission No", accessorKey: "admissionNo" },
    {
      id: "studentName",
      header: "Student Name",
      accessorFn: (r) => `${r.firstName} ${r.middleName ? r.middleName + " " : ""}${r.lastName}`,
    },
    { id: "verdict", header: "Verdict", accessorKey: "verdict" },
    { id: "verdictDate", header: "Verdict Date", accessorFn: (r) => formatDate(String(r.verdictDate)) },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEdit(row.original)}>
            <Edit className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(String(row.original.id))}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DatasetUploadPage
        key={refreshKey}
        title="Student Disciplinary Appeals"
        subtitle="Manage student disciplinary appeals via Excel or direct entry"
        datasetType="APPEALS"
        columns={cols}
        extraHeaderAction={
          <Button size="sm" onClick={openNew}>
            <Plus className="h-4 w-4" /> + Add Appeal
          </Button>
        }
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Appeal" : "Add Appeal"}>
        <form onSubmit={handleSave} className="grid gap-3 sm:grid-cols-2">
          <div><Label>Case Ref No. *</Label><Input value={form.caseRefNo} onChange={(e) => setForm({ ...form, caseRefNo: e.target.value })} required /></div>
          <div><Label>Student ID/Passport *</Label><Input value={form.studentIdOrPassport} onChange={(e) => setForm({ ...form, studentIdOrPassport: e.target.value })} required /></div>
          <div><Label>Admission No *</Label><Input value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} required /></div>
          <div><Label>First Name *</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
          <div><Label>Middle Name</Label><Input value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} /></div>
          <div><Label>Last Name *</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
          <div className="sm:col-span-2"><Label>Case Description *</Label><Textarea value={form.caseDescription} onChange={(e) => setForm({ ...form, caseDescription: e.target.value })} required /></div>
          <div><Label>Case Date *</Label><Input type="date" value={form.caseDate} onChange={(e) => setForm({ ...form, caseDate: e.target.value })} required /></div>
          <div>
            <Label>Verdict *</Label>
            <Select value={form.verdict} onChange={(e) => setForm({ ...form, verdict: e.target.value })}>
              <option value="Warning">Warning</option>
              <option value="Expulsion">Expulsion</option>
              <option value="Suspension">Suspension</option>
            </Select>
          </div>
          <div className="sm:col-span-2"><Label>Verdict Date *</Label><Input type="date" value={form.verdictDate} onChange={(e) => setForm({ ...form, verdictDate: e.target.value })} required /></div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Appeal</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
