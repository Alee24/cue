"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";
import { formatDate } from "@/lib/utils";

export default function ViceChancellorsPage() {
  return (
    <EntityCrudPage
      title="Vice-Chancellors"
      subtitle="Registry of institutional Vice-Chancellors"
      entity="vice-chancellors"
      fields={[
        { key: "name", label: "Name", type: "text", required: true },
        { key: "highestQualification", label: "Highest Qualification", type: "text", required: true },
        { key: "firstAppointmentDate", label: "Date of First Appointment", type: "date", required: true },
        { key: "yearsServed", label: "Years Served", type: "number", required: true },
        { key: "nationality", label: "Nationality", type: "text", required: true },
      ]}
      columns={[
        { key: "name", header: "Name" },
        { key: "highestQualification", header: "Highest Qualification" },
        { key: "firstAppointmentDate", header: "First Appointment", format: (r) => formatDate(String(r.firstAppointmentDate)) },
        { key: "yearsServed", header: "Years Served" },
        { key: "nationality", header: "Nationality" },
      ]}
    />
  );
}
