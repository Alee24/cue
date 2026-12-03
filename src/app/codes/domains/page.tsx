"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function DomainCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Programme Domain Codes"
      subtitle="Standard academic domain classification"
      tables={[{ category: "DOMAIN", title: "Programme Domains" }]}
    />
  );
}
