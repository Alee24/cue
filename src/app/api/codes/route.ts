import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

export async function GET(req: Request) {
  const { error } = await requireApiAuth();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const categoriesParam = searchParams.get("categories") || "";
  const categories = categoriesParam
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  const items = await prisma.referenceCode.findMany({
    where: {
      deletedAt: null,
      ...(categories.length > 0 ? { category: { in: categories } } : {}),
    },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  return NextResponse.json({ items });
}
