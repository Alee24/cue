"use client";

import * as React from "react";
import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { Button, Modal } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

export default function StudentsDataPage() {
  const [selected, setSelected] = React.useState<Record<string, unknown> | null>(null);

  const columns: ColumnDef<Record<string, unknown>>[] = [
    { id: "count", header: "Count", cell: ({ row }) => row.index + 1 },
    { id: "fullName", header: "Student Name", accessorKey: "fullName" },
    { id: "admissionNo", header: "Admission Number", accessorKey: "admissionNo" },
    { id: "gender", header: "Gender", accessorKey: "gender" },
    { id: "ethnicity", header: "Ethnicity", accessorKey: "ethnicity" },
    {
      id: "actions",
      header: "Details",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => setSelected(row.original)}>
          <Eye className="h-3.5 w-3.5" /> View
        </Button>
      ),
    },
  ];

  return (
    <>
      <DatasetUploadPage
        title="Student Enrollment Data"
        subtitle="Upload, validate, and browse student registry records"
        datasetType="STUDENTS"
        columns={columns}
      />
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Student Record Details">
        {selected && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-slate-500">Admission No</dt><dd className="font-medium">{String(selected.admissionNo)}</dd></div>
            <div><dt className="text-xs text-slate-500">Full Name</dt><dd className="font-medium">{String(selected.fullName)}</dd></div>
            <div><dt className="text-xs text-slate-500">Gender</dt><dd className="font-medium">{String(selected.gender)}</dd></div>
            <div><dt className="text-xs text-slate-500">Ethnicity</dt><dd className="font-medium">{String(selected.ethnicity)}</dd></div>
            <div><dt className="text-xs text-slate-500">Programme</dt><dd className="font-medium">{String(selected.programmeCode)} ({String(selected.programmeLevel)})</dd></div>
            <div><dt className="text-xs text-slate-500">Campus</dt><dd className="font-medium">{String(selected.campusCode)}</dd></div>
            <div><dt className="text-xs text-slate-500">Sponsorship</dt><dd className="font-medium">{String(selected.sponsorship)}</dd></div>
            <div><dt className="text-xs text-slate-500">Enrollment Year</dt><dd className="font-medium">{String(selected.enrollmentYear)}</dd></div>
          </dl>
        )}
      </Modal>
    </>
  );
}
