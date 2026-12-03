"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Upload } from "lucide-react";
import { Button, Card, Input, Label, Select } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function RegisterRequestPage() {
  const [institutionName, setInstitutionName] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [requestedRole, setRequestedRole] = React.useState("DATA_OFFICER");
  const [file, setFile] = React.useState<File | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("institutionName", institutionName);
      fd.append("fullName", fullName);
      fd.append("email", email);
      fd.append("requestedRole", requestedRole);
      if (file) fd.append("supportingLetter", file);

      const res = await fetch("/api/public/register-request", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Unable to submit account request.");
      } else {
        toast.success(json.message ?? "Account request submitted.");
        setInstitutionName("");
        setFullName("");
        setEmail("");
        setFile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-700 text-white">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            Institutional Officer Account Request
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Commission Portal — Submit official authorization details
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="institutionName">Institution Name *</Label>
              <Input
                id="institutionName"
                required
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder="e.g., Meridian University"
              />
            </div>
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Jordan Avery"
              />
            </div>
            <div>
              <Label htmlFor="email">Official Email *</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="registry@meridian.edu.local"
              />
            </div>
            <div>
              <Label htmlFor="role">Requested Role *</Label>
              <Select
                id="role"
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value)}
              >
                <option value="DATA_OFFICER">Data Officer (Institution)</option>
                <option value="INSTITUTION_APPROVER">Institution Approver (VC / Registrar)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="letter">Supporting Appointment Letter (PDF, max 5MB)</Label>
              <label className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 p-3 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{file ? file.name : "Choose PDF or image file..."}</span>
                <input
                  id="letter"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              Submit Account Request
            </Button>
          </form>
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <Link href="/login" className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-sky-400">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
