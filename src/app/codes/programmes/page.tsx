"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function ProgrammesCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Programme Reference Codes"
      subtitle="Accredited and unaccredited programme lookup tables"
      tables={[
        { category: "PROGRAMME_ACCREDITED", title: "Accredited Programmes", extraHeader: "Level" },
        { category: "PROGRAMME_UNACCREDITED", title: "Unaccredited Programmes", extraHeader: "Level" },
      ]}
    />
  );
}
