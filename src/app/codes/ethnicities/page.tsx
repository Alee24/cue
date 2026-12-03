"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function EthnicityCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Ethnicity Codes"
      subtitle="Standard demographic classification codes"
      tables={[{ category: "ETHNICITY", title: "Ethnicity Codes" }]}
    />
  );
}
