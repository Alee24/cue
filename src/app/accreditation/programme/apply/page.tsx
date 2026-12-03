"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select } from "@/components/ui/primitives";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import { toast } from "sonner";

export default function ProgrammeApplyPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [programmeName, setProgrammeName] = React.useState("");
  const [campusCode, setCampusCode] = React.useState("CMP-MAIN");
  const [domainCode, setDomainCode] = React.useState("DOM-01");
  const [level, setLevel] = React.useState("Bachelors");
  const [checklist, setChecklist] = React.useState({
    needsAssessmentDone: false,
    senateMinutesAttached: false,
    professionalBodyAttached: false,
    resourceAppendixAttached: false,
    feeProofAttached: false,
  });
  const [saving, setSaving] = React.useState(false);

  const downloadGuidelines = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL", 14, 20);
    doc.setFontSize(12);
    doc.text("Programme Accreditation Guidelines & Fee Schedule", 14, 30);
    doc.setFontSize(10);
    doc.text("Standard Programme Accreditation Fee: 320,000", 14, 42);
    doc.text("Required Attachments:", 14, 52);
    doc.text("1. Needs Assessment Report", 18, 60);
    doc.text("2. Senate Approval Minutes", 18, 68);
    doc.text("3. Professional Body Approval (if applicable)", 18, 76);
    doc.text("4. Academic Resource Appendices", 18, 84);
    doc.text("5. Fee Payment Proof / Proforma Reference", 18, 92);
    doc.save("programme-accreditation-guidelines.pdf");
  };

  const submitApplication = async (isDraft: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/accreditation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "programme",
          programmeName,
          campusCode,
          domainCode,
          level,
          isDraft,
          ...checklist,
        }),
      });
      if (res.ok) {
        toast.success(isDraft ? "Saved to drafts." : "Programme accreditation application submitted.");
        router.push(isDraft ? "/accreditation/programme/drafts" : "/accreditation/programme/submitted");
      } else {
        toast.error("Failed to save application.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="Apply for Programme Accreditation" subtitle="Guidelines, checklist, fee schedule & application wizard">
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Preamble &amp; Fee Schedule</h2>
              <p className="text-xs text-slate-500">Standard Programme Accreditation Fee: <strong className="text-slate-900 dark:text-white">320,000</strong></p>
            </div>
            <Button variant="outline" size="sm" onClick={downloadGuidelines}>
              <Download className="h-4 w-4" /> Download Guidelines PDF
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {[
              { key: "needsAssessmentDone", label: "Needs Assessment Report" },
              { key: "senateMinutesAttached", label: "Senate Minutes" },
              { key: "professionalBodyAttached", label: "Professional Body Approval" },
              { key: "resourceAppendixAttached", label: "Resource Appendices" },
              { key: "feeProofAttached", label: "Fee Payment Proof" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist[item.key as keyof typeof checklist]}
                  onChange={(e) => setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </Card>

        <Card className="p-6 max-w-2xl">
          <div className="mb-4 text-xs font-semibold text-sky-600">
            Step {step} of 2: {step === 1 ? "Programme Particulars" : "Review & Submit"}
          </div>
          {step === 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Programme Name *</Label>
                <Input value={programmeName} onChange={(e) => setProgrammeName(e.target.value)} placeholder="e.g., B.Sc. Data Science" required />
              </div>
              <div>
                <Label>Campus</Label>
                <Select value={campusCode} onChange={(e) => setCampusCode(e.target.value)}>
                  <option value="CMP-MAIN">CMP-MAIN — Main Campus</option>
                  <option value="CMP-WEST">CMP-WEST — Westside Campus</option>
                  <option value="CMP-TECH">CMP-TECH — Innovation &amp; Tech Park</option>
                </Select>
              </div>
              <div>
                <Label>Domain</Label>
                <Select value={domainCode} onChange={(e) => setDomainCode(e.target.value)}>
                  <option value="DOM-01">DOM-01 — Computing &amp; Informatics</option>
                  <option value="DOM-02">DOM-02 — Business &amp; Economics</option>
                  <option value="DOM-03">DOM-03 — Engineering &amp; Technology</option>
                </Select>
              </div>
              <div>
                <Label>Programme Level</Label>
                <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                  {["Certificate", "Diploma", "Bachelors", "Postgraduate Diploma", "Masters", "Doctorate"].map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <Button type="button" onClick={() => setStep(2)} disabled={!programmeName}>Next Step</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div><strong>Programme:</strong> {programmeName}</div>
              <div><strong>Campus:</strong> {campusCode} | <strong>Domain:</strong> {domainCode} | <strong>Level:</strong> {level}</div>
              <div><strong>Fee:</strong> 320,000</div>
              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" loading={saving} onClick={() => submitApplication(true)}>Save as Draft</Button>
                  <Button type="button" loading={saving} onClick={() => submitApplication(false)}>Submit Application</Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </PortalShell>
  );
}
