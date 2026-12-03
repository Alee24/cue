"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select } from "@/components/ui/primitives";
import { toast } from "sonner";

const FEE_TIERS = [
  { name: "Tier 1: Letter of Interim Authority (LIA) Application", fee: 150000 },
  { name: "Tier 2: Campus Establishment Inspection", fee: 180000 },
  { name: "Tier 3: ODEL Centre Verification", fee: 200000 },
  { name: "Tier 4: Constituent College Inspection", fee: 240000 },
  { name: "Tier 5: Technical University College Review", fee: 280000 },
  { name: "Tier 6: Specialized Degree-Awarding Institution", fee: 310000 },
  { name: "Tier 7: Private University Charter Application", fee: 360000 },
  { name: "Tier 8: Public University Charter Application", fee: 400000 },
  { name: "Tier 9: Institutional Re-Inspection & Revisit", fee: 440000 },
  { name: "Tier 10: Comprehensive Chartered University Inspection", fee: 480000 },
];

export default function InstitutionalApplyPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [institutionName, setInstitutionName] = React.useState("Meridian University");
  const [institutionType, setInstitutionType] = React.useState("Chartered University");
  const [location, setLocation] = React.useState("Metro City");
  const [sponsor, setSponsor] = React.useState("Government");
  const [selectedTier, setSelectedTier] = React.useState(FEE_TIERS[9].name);
  const [saving, setSaving] = React.useState(false);

  const tierObj = FEE_TIERS.find((t) => t.name === selectedTier) ?? FEE_TIERS[9];

  const submit = async (isDraft: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/accreditation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "institution",
          institutionName,
          institutionType,
          location,
          sponsor,
          tierName: tierObj.name,
          feeAmount: tierObj.fee,
          isDraft,
        }),
      });
      if (res.ok) {
        toast.success(isDraft ? "Saved to institutional drafts." : "Institutional accreditation application submitted.");
        router.push(isDraft ? "/accreditation/institution/drafts" : "/accreditation/institution/status");
      } else {
        toast.error("Failed to save application.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="Apply for Institutional Accreditation" subtitle="10-Tier fee schedule & institutional application wizard">
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-3">10-Tier Institutional Accreditation Fee Schedule</h2>
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            {FEE_TIERS.map((t) => (
              <div key={t.name} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                <span>{t.name}</span>
                <span className="font-bold">{t.fee.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 max-w-2xl">
          <div className="mb-4 text-xs font-semibold text-sky-600">
            Step {step} of 2: {step === 1 ? "Institution & Tier Selection" : "Confirm & Submit"}
          </div>
          {step === 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Application Tier *</Label>
                <Select value={selectedTier} onChange={(e) => setSelectedTier(e.target.value)}>
                  {FEE_TIERS.map((t) => (
                    <option key={t.name} value={t.name}>{t.name} ({t.fee.toLocaleString()})</option>
                  ))}
                </Select>
              </div>
              <div><Label>Institution Name *</Label><Input value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} required /></div>
              <div><Label>Institution Type *</Label><Input value={institutionType} onChange={(e) => setInstitutionType(e.target.value)} required /></div>
              <div><Label>Location *</Label><Input value={location} onChange={(e) => setLocation(e.target.value)} required /></div>
              <div><Label>Sponsor *</Label><Input value={sponsor} onChange={(e) => setSponsor(e.target.value)} required /></div>
              <div className="sm:col-span-2 flex justify-end">
                <Button type="button" onClick={() => setStep(2)}>Continue</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div><strong>Institution:</strong> {institutionName} ({institutionType})</div>
              <div><strong>Location:</strong> {location} | <strong>Sponsor:</strong> {sponsor}</div>
              <div><strong>Selected Tier:</strong> {tierObj.name}</div>
              <div><strong>Fee Payable:</strong> {tierObj.fee.toLocaleString()}</div>
              <div className="flex justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" loading={saving} onClick={() => submit(true)}>Save Draft</Button>
                  <Button type="button" loading={saving} onClick={() => submit(false)}>Submit Application</Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </PortalShell>
  );
}
