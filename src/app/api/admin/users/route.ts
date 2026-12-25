import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const body = await req.json();
  const email = String(body?.email || "").toLowerCase().trim();
  const name = String(body?.name || "").trim();
  const password = String(body?.password || "Couple@123");
  const phone = body?.phone ? String(body.phone).trim() : null;
  const brideName = String(body?.brideName || name.split("&")[0] || "Bride").trim();
  const groomName = String(body?.groomName || name.split("&")[1] || "Groom").trim();
  const templateSlug = String(body?.templateSlug || "royal-lavender");
  const planSlug = String(body?.planSlug || "royal-gold");
  const paymentStatus = body?.paymentStatus === "PENDING" ? "PENDING" : "PAID";
  const paymentReference = body?.paymentReference ? String(body.paymentReference).trim() : `SALE-${Date.now().toString().slice(-6)}`;

  if (!email || !name) {
    return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, name, phone, passwordHash, role: "CUSTOMER", isActive: true },
  });

  const template =
    (await prisma.template.findUnique({ where: { slug: templateSlug } })) ||
    (await prisma.template.findFirst({ orderBy: { sortOrder: "asc" } }));

  let createdSlug = "";
  let createdInvitationId: string | null = null;
  if (template) {
    const baseSlug = slugify(`${brideName}-and-${groomName}`) || "wedding-invite";
    const taken = await prisma.invitation.findUnique({ where: { slug: baseSlug } });
    createdSlug = taken ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;
    const weddingDate = new Date();
    weddingDate.setMonth(weddingDate.getMonth() + 3);

    const inv = await prisma.invitation.create({
      data: {
        userId: user.id,
        templateId: template.id,
        slug: createdSlug,
        brideName,
        groomName,
        weddingDate,
        heroImage: template.previewImage,
        isPublished: true,
        isActive: true,
      },
    });
    createdInvitationId = inv.id;
  }

  const plan =
    (await prisma.pricingPlan.findUnique({ where: { slug: planSlug } })) ||
    (await prisma.pricingPlan.findFirst({ orderBy: { sortOrder: "asc" } }));

  if (plan) {
    const customAmount = Number(body?.amountInr);
    await prisma.purchase.create({
      data: {
        userId: user.id,
        planId: plan.id,
        invitationId: createdInvitationId,
        amountInr: Number.isFinite(customAmount) && customAmount >= 0 ? Math.round(customAmount) : plan.priceInr,
        status: paymentStatus,
        reference: paymentReference,
        notes: "Created via Admin Sales Onboarding",
      },
    });
  }

  return NextResponse.json(
    {
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      invitationSlug: createdSlug,
      password,
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const body = await req.json();
  const id = String(body?.id || "");
  if (!id) return NextResponse.json({ error: "User id required" }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.phone === "string") data.phone = body.phone.trim();
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, phone: true, role: true, isActive: true },
  });
  return NextResponse.json({ user: updated });
}
