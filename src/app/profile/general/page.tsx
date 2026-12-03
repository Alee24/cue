"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { Button, Card, Input, Label, Modal, Select, Skeleton } from "@/components/ui/primitives";
import { Building2, Edit, GraduationCap, MapPin, UserCheck, Users } from "lucide-react";
import { toast } from "sonner";

const COUNTIES: Record<string, string[]> = {
  "047": ["Central", "Westlands", "Dagoretti", "Langata"],
  "001": ["Mvita", "Nyali", "Likoni", "Kisauni"],
  "032": ["Ainabkoi", "Kapseret", "Kesses", "Soy"],
  "042": ["Kisumu Central", "Kisumu East", "Kisumu West"],
};

interface InstitutionData {
  id: string;
  code: string;
  name: string;
  authorityStatus: string;
  sponsorType: string;
  email: string;
  phone: string;
  postalAddress: string;
  postalCode: string;
  countyCode: string;
  constituency: string;
  town: string;
  vcName: string;
  vcQualification: string;
  vcDomain: string;
  vcEmail: string;
  vcPhone: string;
}

export default function ProfileGeneralPage() {
  const [loading, setLoading] = React.useState(true);
  const [inst, setInst] = React.useState<InstitutionData | null>(null);
  const [kpis, setKpis] = React.useState({
    studentCount: 0,
    teachingStaffCount: 0,
    programmeCount: 0,
    campusCount: 0,
  });
  const [editInstOpen, setEditInstOpen] = React.useState(false);
  const [editVcOpen, setEditVcOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [instForm, setInstForm] = React.useState<Partial<InstitutionData>>({});
  const [vcForm, setVcForm] = React.useState<Partial<InstitutionData>>({});

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const json = (await res.json()) as {
          institution: InstitutionData;
          kpis: typeof kpis;
        };
        setInst(json.institution);
        setKpis(json.kpis);
        setInstForm(json.institution);
        setVcForm(json.institution);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const saveSection = async (section: "institution" | "vc", data: Partial<InstitutionData>) => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data }),
      });
      const json = (await res.json()) as { institution?: InstitutionData; error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to update profile.");
      } else {
        toast.success("Profile updated successfully.");
        if (json.institution) setInst(json.institution);
        setEditInstOpen(false);
        setEditVcOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const constituencies = COUNTIES[instForm.countyCode ?? "047"] ?? ["Central"];

  return (
    <PortalShell title="General Institution Profile" subtitle="Institutional registration, governance & executive leadership">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Students Enrolled" value={kpis.studentCount} href="/data-submission/students" icon={<Users className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaffCount} href="/data-submission/teaching-staff" icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Teaching Programmes" value={kpis.programmeCount} href="/programmes" icon={<GraduationCap className="h-5 w-5" />} />
          <KpiCard label="University Campuses" value={kpis.campusCount} href="/campuses" icon={<MapPin className="h-5 w-5" />} />
        </div>

        {loading || !inst ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-sky-600" />
                  <h2 className="text-lg font-semibold">Institution Details</h2>
                </div>
                <Button size="sm" variant="outline" onClick={() => setEditInstOpen(true)}>
                  <Edit className="h-3.5 w-3.5" /> Edit
                </Button>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-xs text-slate-500">Institution Code</dt><dd className="font-medium">{inst.code}</dd></div>
                <div><dt className="text-xs text-slate-500">Name</dt><dd className="font-medium">{inst.name}</dd></div>
                <div><dt className="text-xs text-slate-500">Authority / Operation Status</dt><dd className="font-medium">{inst.authorityStatus}</dd></div>
                <div><dt className="text-xs text-slate-500">Sponsor Type</dt><dd className="font-medium">{inst.sponsorType.replace(/_/g, " ")}</dd></div>
                <div><dt className="text-xs text-slate-500">Official Email</dt><dd className="font-medium">{inst.email}</dd></div>
                <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium">{inst.phone}</dd></div>
                <div><dt className="text-xs text-slate-500">Postal Address</dt><dd className="font-medium">{inst.postalAddress} - {inst.postalCode}</dd></div>
                <div><dt className="text-xs text-slate-500">Location</dt><dd className="font-medium">{inst.town}, {inst.constituency} (County {inst.countyCode})</dd></div>
              </dl>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-sky-600" />
                  <h2 className="text-lg font-semibold">Chief Executive / VC Details</h2>
                </div>
                <Button size="sm" variant="outline" onClick={() => setEditVcOpen(true)}>
                  <Edit className="h-3.5 w-3.5" /> Edit
                </Button>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-xs text-slate-500">Full Name</dt><dd className="font-medium">{inst.vcName}</dd></div>
                <div><dt className="text-xs text-slate-500">Highest Qualification</dt><dd className="font-medium">{inst.vcQualification}</dd></div>
                <div><dt className="text-xs text-slate-500">Domain of Specialization</dt><dd className="font-medium">{inst.vcDomain}</dd></div>
                <div><dt className="text-xs text-slate-500">Official Email</dt><dd className="font-medium">{inst.vcEmail}</dd></div>
                <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium">{inst.vcPhone}</dd></div>
              </dl>
            </Card>
          </div>
        )}
      </div>

      <Modal open={editInstOpen} onClose={() => setEditInstOpen(false)} title="Edit Institution Details">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection("institution", instForm);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Label>Institution Name</Label>
            <Input value={instForm.name ?? ""} onChange={(e) => setInstForm({ ...instForm, name: e.target.value })} required />
          </div>
          <div>
            <Label>Authority / Operation Status</Label>
            <Select value={instForm.authorityStatus ?? ""} onChange={(e) => setInstForm({ ...instForm, authorityStatus: e.target.value })}>
              <option value="Chartered University">Chartered University</option>
              <option value="Constituent College">Constituent College</option>
              <option value="Letter of Interim Authority">Letter of Interim Authority</option>
            </Select>
          </div>
          <div>
            <Label>Sponsor Type</Label>
            <Select value={instForm.sponsorType ?? "GOVERNMENT"} onChange={(e) => setInstForm({ ...instForm, sponsorType: e.target.value })}>
              <option value="GOVERNMENT">GOVERNMENT</option>
              <option value="INDIVIDUAL">INDIVIDUAL</option>
              <option value="NON_GOVERNMENT_ORGANIZATION">NON GOVERNMENT ORGANIZATION</option>
              <option value="RELIGIOUS_ORGANIZATION">RELIGIOUS ORGANIZATION</option>
            </Select>
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={instForm.email ?? ""} onChange={(e) => setInstForm({ ...instForm, email: e.target.value })} required />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={instForm.phone ?? ""} onChange={(e) => setInstForm({ ...instForm, phone: e.target.value })} required />
          </div>
          <div>
            <Label>Postal Address</Label>
            <Input value={instForm.postalAddress ?? ""} onChange={(e) => setInstForm({ ...instForm, postalAddress: e.target.value })} required />
          </div>
          <div>
            <Label>Postal Code</Label>
            <Select value={instForm.postalCode ?? "00100"} onChange={(e) => setInstForm({ ...instForm, postalCode: e.target.value })}>
              <option value="00100">00100 — Central</option>
              <option value="00200">00200 — City Square</option>
              <option value="80100">80100 — Coastal</option>
              <option value="30100">30100 — Highland</option>
            </Select>
          </div>
          <div>
            <Label>County</Label>
            <Select
              value={instForm.countyCode ?? "047"}
              onChange={(e) => {
                const c = e.target.value;
                setInstForm({ ...instForm, countyCode: c, constituency: COUNTIES[c]?.[0] ?? "Central" });
              }}
            >
              <option value="047">047 — Metro County</option>
              <option value="001">001 — Coastal County</option>
              <option value="032">032 — Highland County</option>
              <option value="042">042 — Lakeside County</option>
            </Select>
          </div>
          <div>
            <Label>Constituency</Label>
            <Select value={instForm.constituency ?? ""} onChange={(e) => setInstForm({ ...instForm, constituency: e.target.value })}>
              {constituencies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Town</Label>
            <Input value={instForm.town ?? ""} onChange={(e) => setInstForm({ ...instForm, town: e.target.value })} required />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditInstOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Changes</Button>
          </div>
        </form>
      </Modal>

      <Modal open={editVcOpen} onClose={() => setEditVcOpen(false)} title="Edit Chief Executive / VC Details">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection("vc", vcForm);
          }}
          className="space-y-4"
        >
          <div>
            <Label>Name</Label>
            <Input value={vcForm.vcName ?? ""} onChange={(e) => setVcForm({ ...vcForm, vcName: e.target.value })} required />
          </div>
          <div>
            <Label>Highest Academic Qualification</Label>
            <Select value={vcForm.vcQualification ?? "Doctorate"} onChange={(e) => setVcForm({ ...vcForm, vcQualification: e.target.value })}>
              {["Certificate", "Diploma", "Bachelors", "Postgraduate Diploma", "Masters", "Doctorate"].map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Domain of Specialization</Label>
            <Select value={vcForm.vcDomain ?? "STEM & Computing"} onChange={(e) => setVcForm({ ...vcForm, vcDomain: e.target.value })}>
              <option value="STEM & Computing">STEM &amp; Computing</option>
              <option value="Business & Economics">Business &amp; Economics</option>
              <option value="Engineering & Technology">Engineering &amp; Technology</option>
              <option value="Health & Medical Sciences">Health &amp; Medical Sciences</option>
              <option value="Education & Humanities">Education &amp; Humanities</option>
            </Select>
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={vcForm.vcEmail ?? ""} onChange={(e) => setVcForm({ ...vcForm, vcEmail: e.target.value })} required />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={vcForm.vcPhone ?? ""} onChange={(e) => setVcForm({ ...vcForm, vcPhone: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditVcOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Changes</Button>
          </div>
        </form>
      </Modal>
    </PortalShell>
  );
}
