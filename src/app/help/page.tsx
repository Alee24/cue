"use client";

import Link from "next/link";
import { Building, Mail, MapPin, Phone, Clock, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Commission Portal — HQ Help &amp; Contact
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Regulatory Support &amp; Institutional Assistance
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Portal
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Building className="h-5 w-5 text-sky-600" />
              Commission HQ Contact Details
            </h2>
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 text-sky-600 shrink-0" />
                <span>Commission Plaza, 100 Regulatory Way, Central District, P.O. Box 54999-00200</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-sky-600 shrink-0" />
                <span>+254-700-000-100 / +254-20-000-1000</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-sky-600 shrink-0" />
                <span>support@commissionportal.local</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Monday – Friday: 8:00 AM – 5:00 PM</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5 text-sky-600" />
              Interactive Office Location
            </h2>
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-6 text-center dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Commission HQ — Central Regulatory Campus
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Coordinates: -1.2583° S, 36.8172° E • Visitor Parking &amp; Registry Desk on Ground Floor
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Link
                  href="/helpdesk/new"
                  className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
                >
                  Open Support Ticket
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
