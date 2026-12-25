import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json();
  const id = String(body?.id || "");
  if (!id) return NextResponse.json({ error: "Plan id required" }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (typeof body.name === "string") data.name = body.name;
  if (typeof body.priceInr === "number") data.priceInr = Math.max(0, Math.round(body.priceInr));
  if (typeof body.isPopular === "boolean") data.isPopular = body.isPopular;
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;

  const plan = await prisma.pricingPlan.update({ where: { id }, data });
  return NextResponse.json({ plan });
}
