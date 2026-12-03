"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";

const COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "#", cell: ({ row }) => row.index + 1 },
  { id: "caseRefNo", header: "Case Ref No.", accessorKey: "caseRefNo" },
  { id: "studentId", header: "Student ID", accessorKey: "studentId" },
  { id: "studentName", header: "Student Name", accessorKey: "studentName" },
  { id: "description", header: "Description", accessorKey: "description" },
  { id: "caseDate", header: "Date", accessorFn: (r) => formatDate(String(r.caseDate)) },
  { id: "verdict", header: "Verdict", accessorKey: "verdict" },
  { id: "verdictDate", header: "Verdict Date", accessorFn: (r) => formatDate(String(r.verdictDate)) },
];

export default function DisciplinePage() {
  return (
    <DatasetUploadPage
      title="Student Discipline Cases"
      subtitle="Institutional disciplinary proceedings and verdicts"
      datasetType="DISCIPLINE"
      columns={COLS}
    />
  );
}
