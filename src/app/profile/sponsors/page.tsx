"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";

export default function SponsorsPage() {
  return (
    <EntityCrudPage
      title="Institutional Sponsors"
      subtitle="Registered sponsors and governing trusts"
      entity="sponsors"
      fields={[{ key: "name", label: "Sponsor Name", type: "text", required: true }]}
      columns={[{ key: "name", header: "Sponsor Name" }]}
    />
  );
}
