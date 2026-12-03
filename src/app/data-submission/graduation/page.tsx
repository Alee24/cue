"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";

const COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "#", cell: ({ row }) => row.index + 1 },
  { id: "admissionNo", header: "Admission No", accessorKey: "admissionNo" },
  { id: "studentName", header: "Student Name", accessorKey: "studentName" },
  { id: "programme", header: "Programme", accessorKey: "programme" },
  { id: "award", header: "Award", accessorKey: "award" },
  { id: "graduationDate", header: "Graduation Date", accessorFn: (r) => formatDate(String(r.graduationDate)) },
];

export default function GraduationPage() {
  return (
    <DatasetUploadPage
      title="Graduation Records"
      subtitle="Graduating cohort awards and conferment dates"
      datasetType="GRADUATION"
      columns={COLS}
    />
  );
}
