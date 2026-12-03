"use client";

import * as React from "react";
import { EntityCrudPage } from "@/components/entity-crud-page";

export default function DepartmentsPage() {
  const [schools, setSchools] = React.useState<{ value: string; label: string }[]>([]);

  React.useEffect(() => {
    fetch("/api/profile/schools")
      .then((r) => r.json())
      .then((d: { items?: Array<{ id: string; name: string }> }) => {
        setSchools((d.items ?? []).map((s) => ({ value: s.id, label: s.name })));
      });
  }, []);

  return (
    <EntityCrudPage
      title="Academic Departments"
      subtitle="Departments mapped to schools and faculties"
      entity="departments"
      fields={[
        { key: "schoolId", label: "School / Faculty / Institute", type: "select", required: true, options: schools },
        { key: "name", label: "Department Name", type: "text", required: true },
      ]}
      columns={[
        { key: "school", header: "School / Faculty", format: (r) => (r.school as { name?: string })?.name ?? "" },
        { key: "name", header: "Department Name" },
      ]}
    />
  );
}
