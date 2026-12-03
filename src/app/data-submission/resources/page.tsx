"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";

const COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "#", cell: ({ row }) => row.index + 1 },
  { id: "resourceId", header: "Resource ID", accessorKey: "resourceId" },
  { id: "name", header: "Resource Name", accessorKey: "name" },
  { id: "resourceType", header: "Resource Type", accessorKey: "resourceType" },
  { id: "location", header: "Location / Access Point", accessorKey: "location" },
  { id: "capacity", header: "Capacity (Users)", accessorKey: "capacity" },
  { id: "isShared", header: "Is Shared?", accessorFn: (r) => (r.isShared ? "Yes" : "No") },
];

export default function ResourcesPage() {
  return (
    <DatasetUploadPage
      title="Academic Resources & Facilities"
      subtitle="Laboratories, libraries, lecture halls, and shared infrastructure"
      datasetType="RESOURCES"
      columns={COLS}
    />
  );
}
