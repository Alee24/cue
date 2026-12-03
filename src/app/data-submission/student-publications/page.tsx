"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";

const COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "#", cell: ({ row }) => row.index + 1 },
  { id: "title", header: "Title", accessorKey: "title" },
  { id: "publicationType", header: "Publication Type", accessorKey: "publicationType" },
  { id: "publisher", header: "Publisher", accessorKey: "publisher" },
  { id: "year", header: "Patent Year", accessorKey: "year" },
];

export default function StudentPublicationsPage() {
  return (
    <DatasetUploadPage
      title="Student Publications"
      subtitle="Student research papers, conference proceedings & patents"
      datasetType="STUDENT_PUBLICATIONS"
      columns={COLS}
    />
  );
}
