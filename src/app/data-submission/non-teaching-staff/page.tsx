"use client";

import { DatasetUploadPage } from "@/components/dataset-upload-page";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";

const COLS: ColumnDef<Record<string, unknown>>[] = [
  { id: "no", header: "No.", cell: ({ row }) => row.index + 1 },
  { id: "payrollNo", header: "Staff Payroll", accessorKey: "payrollNo" },
  { id: "fullName", header: "Staff Name", accessorKey: "fullName" },
  { id: "campusCode", header: "Campus Code", accessorKey: "campusCode" },
  { id: "appointmentDate", header: "Appointment Date", accessorFn: (r) => formatDate(String(r.appointmentDate)) },
  { id: "highestQualification", header: "Highest Qualification", accessorKey: "highestQualification" },
];

export default function NonTeachingStaffPage() {
  return (
    <DatasetUploadPage
      title="Non-Teaching Staff Data"
      subtitle="Upload, validate, and manage administrative & support staff"
      datasetType="NON_TEACHING_STAFF"
      columns={COLS}
    />
  );
}
