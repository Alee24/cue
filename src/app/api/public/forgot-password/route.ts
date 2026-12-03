import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const requestSchema = z.object({
  email: z.string().email("Please enter a valid institutional email address."),
});

const resetSchema = z.object({
  email: z.string().email(),
  token: z.string().min(6, "Reset token is required."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase().trim() },
  });

  if (!user) {
    return NextResponse.json({
      message: "If an account exists for that email, a reset token has been generated.",
    });
  }

  const token = crypto.randomBytes(16).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: token,
      resetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  return NextResponse.json({
    message: "Password reset token generated. Use the token below to complete your reset.",
    demoToken: process.env.NODE_ENV !== "production" ? token : undefined,
  });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid reset payload." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findFirst({
    where: {
      email: parsed.data.email.toLowerCase().trim(),
      resetToken: parsed.data.token,
      resetExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Invalid or expired reset token. Please request a new reset token." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetExpiresAt: null },
  });

  return NextResponse.json({ message: "Your password has been reset. You may now sign in." });
}
