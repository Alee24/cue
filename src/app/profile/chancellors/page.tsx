"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";
import { formatDate } from "@/lib/utils";

export default function ChancellorsPage() {
  return (
    <EntityCrudPage
      title="Chancellors"
      subtitle="Registry of institutional Chancellors"
      entity="chancellors"
      fields={[
        { key: "name", label: "Name", type: "text", required: true },
        { key: "highestQualification", label: "Highest Qualification", type: "text", required: true },
        { key: "appointmentDate", label: "Date of Appointment", type: "date", required: true },
        { key: "nationality", label: "Nationality", type: "text", required: true },
      ]}
      columns={[
        { key: "name", header: "Name" },
        { key: "highestQualification", header: "Highest Qualification" },
        { key: "appointmentDate", header: "Date of Appointment", format: (r) => formatDate(String(r.appointmentDate)) },
        { key: "nationality", header: "Nationality" },
      ]}
    />
  );
}
