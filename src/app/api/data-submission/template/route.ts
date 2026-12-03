import { NextResponse } from "next/server";
import { DATASET_SPECS, DatasetType, generateDatasetTemplate } from "@/lib/excel";
import { requireApiAuth } from "@/lib/rbac";

export async function GET(req: Request) {
  const { error } = await requireApiAuth();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as DatasetType | null;
  if (!type || !DATASET_SPECS[type]) {
    return NextResponse.json({ error: "Invalid dataset template type." }, { status: 400 });
  }

  const buf = await generateDatasetTemplate(type);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${type.toLowerCase()}-template.xlsx"`,
    },
  });
}
