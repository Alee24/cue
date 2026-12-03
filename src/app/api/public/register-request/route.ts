import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { uploadObject } from "@/lib/storage";
import { Role } from "@prisma/client";

const schema = z.object({
  institutionName: z.string().min(2, "Institution name is required."),
  fullName: z.string().min(2, "Full name is required."),
  email: z.string().email("Valid official email is required."),
  requestedRole: z.nativeEnum(Role),
});

export async function POST(req: Request) {
  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Multipart form data is required." }, { status: 400 });
  }

  const parsed = schema.safeParse({
    institutionName: formData.get("institutionName"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    requestedRole: formData.get("requestedRole"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please complete all required fields." },
      { status: 400 }
    );
  }

  const file = formData.get("supportingLetter") as File | null;
  let letterFileKey: string | null = null;
  let letterFileName: string | null = null;

  if (file && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Supporting letter exceeds the 5MB limit. Please upload a smaller PDF or image." },
        { status: 400 }
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    letterFileName = file.name;
    letterFileKey = `account-requests/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    await uploadObject(letterFileKey, buf, file.type || "application/pdf");
  }

  const created = await prisma.accountRequest.create({
    data: {
      ...parsed.data,
      letterFileKey,
      letterFileName,
    },
  });

  return NextResponse.json({
    message: "Account request submitted to Commission Portal administrators for verification.",
    id: created.id,
  });
}
