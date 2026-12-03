"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";

export default function SchoolsPage() {
  return (
    <EntityCrudPage
      title="Schools, Faculties & Institutes"
      subtitle="Academic organizational units"
      entity="schools"
      fields={[{ key: "name", label: "School / Faculty / Institute Name", type: "text", required: true }]}
      columns={[{ key: "name", header: "School / Faculty / Institute Name" }]}
    />
  );
}
