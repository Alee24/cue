"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

interface Invitation {
  id: string;
  noticeNo: string;
  description: string;
  datasets: Array<{ datasetId: string; description: string }>;
}

export default function NewAmendmentPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [invitations, setInvitations] = React.useState<Invitation[]>([]);
  const [invitationId, setInvitationId] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedDatasets, setSelectedDatasets] = React.useState<string[]>([]);
  const [justification, setJustification] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/data-submission/invitations")
      .then((r) => r.json())
      .then((d: { invitations?: Invitation[] }) => {
        const list = d.invitations ?? [];
        setInvitations(list);
        if (list[0]) setInvitationId(list[0].id);
      });
  }, []);

  const currentInv = invitations.find((i) => i.id === invitationId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/data-submission/amendments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          description,
          datasets: selectedDatasets,
          justification,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to submit amendment request.");
      } else {
        toast.success("Amendment request submitted.");
        router.push("/data-submission/amendments");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="New Data Amendment Request" subtitle="2-Step amendment request wizard">
      <Card className="max-w-2xl p-6">
        <div className="mb-6 flex items-center gap-4 text-xs font-semibold">
          <span className={step === 1 ? "text-sky-600" : "text-slate-400"}>Step 1: Notice &amp; Description</span>
          <span>&rarr;</span>
          <span className={step === 2 ? "text-sky-600" : "text-slate-400"}>Step 2: Datasets &amp; Justification</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 ? (
            <>
              <div>
                <Label>Open Invitation No.</Label>
                <Select value={invitationId} onChange={(e) => setInvitationId(e.target.value)} required>
                  {invitations.map((i) => (
                    <option key={i.id} value={i.id}>{i.noticeNo} — {i.description}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Amendment Description</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="e.g., Correction to 2026 enrollment figures" />
              </div>
              <Button type="button" onClick={() => setStep(2)} disabled={!description || !invitationId}>
                Continue to Step 2
              </Button>
            </>
          ) : (
            <>
              <div>
                <Label>Select Datasets to Amend</Label>
                <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  {(currentInv?.datasets ?? []).map((ds) => (
                    <label key={ds.datasetId} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedDatasets.includes(ds.datasetId)}
                        onChange={(e) => {
                          setSelectedDatasets((prev) =>
                            e.target.checked ? [...prev, ds.datasetId] : prev.filter((x) => x !== ds.datasetId)
                          );
                        }}
                      />
                      <span>{ds.datasetId} — {ds.description}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label>Justification</Label>
                <Textarea value={justification} onChange={(e) => setJustification(e.target.value)} required />
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button type="submit" loading={saving}>Submit Amendment Request</Button>
              </div>
            </>
          )}
        </form>
      </Card>
    </PortalShell>
  );
}
