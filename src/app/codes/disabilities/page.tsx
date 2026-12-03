"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function DisabilityCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Disability Codes"
      subtitle="Standard accessibility & disability classification codes"
      tables={[{ category: "DISABILITY", title: "Disability Codes" }]}
    />
  );
}
