"use client";

import * as React from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
} from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";

interface DataTableProps<TData extends Record<string, unknown>> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  title?: string;
  searchPlaceholder?: string;
  enableExports?: boolean;
  pageSize?: number;
  serverPagination?: {
    total: number;
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onSearchChange?: (search: string) => void;
  };
}

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  title = "Commission Portal Export",
  searchPlaceholder = "Search records...",
  enableExports = true,
  pageSize = 10,
  serverPagination,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");

  React.useEffect(() => {
    if (!serverPagination?.onSearchChange) return;
    const t = setTimeout(() => {
      serverPagination.onSearchChange?.(globalFilter);
    }, 300);
    return () => clearTimeout(t);
  }, [globalFilter, serverPagination]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter: serverPagination ? undefined : globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: serverPagination ? undefined : getFilteredRowModel(),
    getPaginationRowModel: serverPagination ? undefined : getPaginationRowModel(),
    initialState: {
      pagination: { pageSize },
    },
  });

  const getExportRows = () => {
    const visibleCols = table
      .getAllLeafColumns()
      .filter((col) => typeof col.columnDef.header === "string" && col.id !== "actions");
    const headers = visibleCols.map((c) => String(c.columnDef.header));
    const rows = table.getRowModel().rows.map((r) =>
      visibleCols.map((c) => {
        const val = r.getValue(c.id);
        return val == null ? "" : String(val);
      })
    );
    return { headers, rows };
  };

  const handleCopy = async () => {
    const { headers, rows } = getExportRows();
    const tsv = [headers.join("\t"), ...rows.map((r) => r.join("\t"))].join("\n");
    await navigator.clipboard.writeText(tsv);
    toast.success(`Copied ${rows.length} rows to clipboard.`);
  };

  const handleCSV = () => {
    const { headers, rows } = getExportRows();
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported successfully.");
  };

  const handleExcel = async () => {
    const { headers, rows } = getExportRows();
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Data");
    ws.addRow(headers);
    ws.getRow(1).font = { bold: true };
    rows.forEach((r) => ws.addRow(r));
    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Excel workbook exported successfully.");
  };

  const handlePDF = () => {
    const { headers, rows } = getExportRows();
    const doc = new jsPDF({ orientation: headers.length > 5 ? "landscape" : "portrait" });
    doc.setFontSize(14);
    doc.text(`Commission Portal — ${title}`, 14, 16);
    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 76, 129] },
    });
    doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    toast.success("PDF exported successfully.");
  };

  const handlePrint = () => {
    window.print();
  };

  const totalRows = serverPagination ? serverPagination.total : table.getFilteredRowModel().rows.length;
  const currentPage = serverPagination
    ? serverPagination.page
    : table.getState().pagination.pageIndex + 1;
  const totalPages = serverPagination
    ? Math.max(1, Math.ceil(serverPagination.total / serverPagination.pageSize))
    : Math.max(1, table.getPageCount());

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9"
            aria-label={searchPlaceholder}
          />
        </div>

        {enableExports && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleCSV}>
              <Download className="h-3.5 w-3.5" />
              CSV
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleExcel}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Excel
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handlePDF}>
              <FileText className="h-3.5 w-3.5" />
              PDF
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 whitespace-nowrap">
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <ArrowUpDown className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                >
                  No matching records found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600 dark:text-slate-400 no-print">
        <div>
          Showing page <span className="font-semibold">{currentPage}</span> of{" "}
          <span className="font-semibold">{totalPages}</span> ({totalRows} total records)
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              serverPagination ? currentPage <= 1 : !table.getCanPreviousPage()
            }
            onClick={() =>
              serverPagination
                ? serverPagination.onPageChange(currentPage - 1)
                : table.previousPage()
            }
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              serverPagination ? currentPage >= totalPages : !table.getCanNextPage()
            }
            onClick={() =>
              serverPagination
                ? serverPagination.onPageChange(currentPage + 1)
                : table.nextPage()
            }
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
