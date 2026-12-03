"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function StaffRankCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Staff Rank Codes"
      subtitle="Academic and administrative staff rank classification"
      tables={[{ category: "STAFF_RANK", title: "Staff Rank Codes", extraHeader: "Category" }]}
    />
  );
}
