"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";

const PUB_COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "No.", cell: ({ row }) => row.index + 1 },
  { id: "title", header: "Title", accessorKey: "title" },
  { id: "author", header: "Author", accessorKey: "author" },
  { id: "campusCode", header: "Campus", accessorKey: "campusCode" },
  { id: "publicationType", header: "Publication Type", accessorKey: "publicationType" },
  { id: "publisher", header: "Publisher", accessorKey: "publisher" },
  { id: "year", header: "Year", accessorKey: "year" },
];

export default function StaffPublicationsPage() {
  return (
    <DatasetUploadPage
      title="Staff Publications"
      subtitle="Faculty peer-reviewed publications and books"
      datasetType="STAFF_PUBLICATIONS"
      columns={PUB_COLS}
    />
  );
}
