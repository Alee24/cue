"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function CountyCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="County Codes"
      subtitle="Administrative county lookup codes"
      tables={[{ category: "COUNTY", title: "County Codes", extraHeader: "Region" }]}
    />
  );
}
