"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function CampusCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Campus Codes"
      subtitle="Recognized institutional campus codes"
      tables={[{ category: "CAMPUS", title: "Campus Codes", extraHeader: "Location" }]}
    />
  );
}
