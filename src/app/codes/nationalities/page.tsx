"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function NationalityCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Nationality / Country Codes"
      subtitle="Standard country and nationality codes"
      tables={[{ category: "NATIONALITY", title: "Nationality / Country Codes" }]}
    />
  );
}
