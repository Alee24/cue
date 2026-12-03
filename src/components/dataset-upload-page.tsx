"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card, Modal } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Download, FileSpreadsheet, Upload, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { DatasetType } from "@/lib/excel";

interface PreviewRow {
  rowNumber: number;
  data: Record<string, unknown>;
  valid: boolean;
  errors: string[];
}

export function DatasetUploadPage({
  title,
  subtitle,
  datasetType,
  columns,
  extraHeaderAction,
}: {
  title: string;
  subtitle: string;
  datasetType: DatasetType;
  columns: ColumnDef<Record<string, unknown>>[];
  extraHeaderAction?: React.ReactNode;
}) {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [preview, setPreview] = React.useState<{
    fileName: string;
    validCount: number;
    errorCount: number;
    rows: PreviewRow[];
  } | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const loadRecords = React.useCallback(async () => {
    const res = await fetch(
      `/api/data-submission/records?type=${datasetType}&page=${page}&pageSize=15&search=${encodeURIComponent(search)}`
    );
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[]; total: number };
      setItems(json.items ?? []);
      setTotal(json.total ?? 0);
    }
  }, [datasetType, page, search]);

  React.useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handlePreviewFile = async (file: File) => {
    setSelectedFile(file);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("type", datasetType);
      fd.append("mode", "preview");
      fd.append("file", file);
      const res = await fetch("/api/data-submission/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        fileName?: string;
        validCount?: number;
        errorCount?: number;
        rows?: PreviewRow[];
        error?: string;
      };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to parse workbook.");
      } else {
        setPreview({
          fileName: json.fileName ?? file.name,
          validCount: json.validCount ?? 0,
          errorCount: json.errorCount ?? 0,
          rows: json.rows ?? [],
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCommit = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("type", datasetType);
      fd.append("mode", "commit");
      fd.append("file", selectedFile);
      const res = await fetch("/api/data-submission/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to submit workbook.");
      } else {
        toast.success(json.message ?? "Dataset submitted for approval.");
        setPreview(null);
        setSelectedFile(null);
        await loadRecords();
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <PortalShell title={title} subtitle={subtitle}>
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-sky-600" />
                Bulk Excel Template &amp; Upload
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download the official .xlsx template, populate your records, and drag-and-drop to validate before submission.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {extraHeaderAction}
              <a
                href={`/api/data-submission/template?type=${datasetType}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4 text-sky-600" />
                Download .xlsx Template
              </a>
            </div>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handlePreviewFile(f);
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
              dragOver
                ? "border-sky-500 bg-sky-50/60 dark:bg-sky-950/30"
                : "border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/40"
            }`}
          >
            <Upload className="h-7 w-7 text-sky-600 mb-2" />
            <span className="text-sm font-medium">
              {uploading ? "Validating spreadsheet rows..." : "Drag & drop .xlsx file here, or click to browse"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Row-level validation runs automatically before submission
            </span>
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePreviewFile(f);
              }}
            />
          </label>
        </Card>

        <Card className="p-6">
          <DataTable
            data={items}
            columns={columns}
            title={title}
            serverPagination={{
              total,
              page,
              pageSize: 15,
              onPageChange: setPage,
              onSearchChange: (s) => {
                setPage(1);
                setSearch(s);
              },
            }}
          />
        </Card>
      </div>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={`Validation Preview — ${preview?.fileName ?? ""}`}
        maxWidth="max-w-4xl"
      >
        {preview && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                {preview.validCount} Valid Rows
              </Badge>
              <Badge variant={preview.errorCount > 0 ? "danger" : "default"}>
                <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                {preview.errorCount} Row Errors
              </Badge>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 uppercase">
                  <tr>
                    <th className="p-2.5">Row</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Details / Errors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {preview.rows.map((r) => (
                    <tr key={r.rowNumber}>
                      <td className="p-2.5 font-mono">{r.rowNumber}</td>
                      <td className="p-2.5">
                        {r.valid ? (
                          <Badge variant="success">Valid</Badge>
                        ) : (
                          <Badge variant="danger">Invalid</Badge>
                        )}
                      </td>
                      <td className="p-2.5">
                        {r.valid ? (
                          <span className="text-slate-600 dark:text-slate-300">
                            {Object.values(r.data).slice(0, 4).join(" • ")}
                          </span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">
                            {r.errors.join("; ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setPreview(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleCommit}
                loading={uploading}
                disabled={preview.validCount === 0}
              >
                Submit {preview.validCount} Valid Rows
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PortalShell>
  );
}
