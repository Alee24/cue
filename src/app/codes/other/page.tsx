"use client";
import { ReferenceCodePage } from "@/components/reference-code-page";
export default function OtherCodesPage() {
  return (
    <ReferenceCodePage
      pageTitle="Other Reference Lookup Tables"
      subtitle="All 9 supplementary system lookup tables"
      tables={[
        { category: "SPONSORSHIP", title: "1. Sponsorship Codes" },
        { category: "STUDENT_STATUS", title: "2. Student Status Codes" },
        { category: "STUDENT_RESIDENCE", title: "3. Student Residence Codes" },
        { category: "PUBLICATION_TYPE", title: "4. Publication Type Codes" },
        { category: "TERMS_OF_SERVICE", title: "5. Terms of Service Codes" },
        { category: "GENDER", title: "6. Gender Codes" },
        { category: "PART_TIME_CATEGORY", title: "7. Part-Time Staff Category Codes" },
        { category: "DISCIPLINARY_VERDICT", title: "8. Disciplinary Verdict Codes" },
        { category: "HIGHEST_QUALIFICATION", title: "9. Highest Academic Qualification Codes" },
      ]}
    />
  );
}
