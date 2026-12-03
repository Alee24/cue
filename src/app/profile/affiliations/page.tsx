"use client";

import { EntityCrudPage } from "@/components/entity-crud-page";

export default function AffiliationsPage() {
  return (
    <EntityCrudPage
      title="Affiliations & Linkages"
      subtitle="External institutional partnerships and academic linkages"
      entity="affiliations"
      fields={[
        { key: "organisationName", label: "Organisation Name", type: "text", required: true },
        { key: "country", label: "Country", type: "text", required: true },
        { key: "description", label: "Affiliation / Linkage Description", type: "textarea", required: true },
      ]}
      columns={[
        { key: "organisationName", header: "Organisation Name" },
        { key: "country", header: "Country" },
        { key: "description", header: "Description" },
      ]}
    />
  );
}
