"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";

export default function MilestonesPage() {
  return (
    <EntityCrudPage
      title="Institutional Milestones"
      subtitle="Key historical achievements and charter milestones"
      entity="milestones"
      fields={[
        { key: "year", label: "Year", type: "number", required: true },
        { key: "milestone", label: "Milestone Description", type: "textarea", required: true },
      ]}
      columns={[
        { key: "year", header: "Year" },
        { key: "milestone", header: "Milestone" },
      ]}
    />
  );
}
