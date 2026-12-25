import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const { id } = await context.params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (typeof body.partySize === "number" && Number.isFinite(body.partySize)) {
    data.partySize = Math.max(1, Math.min(50, Math.round(body.partySize)));
  }
  if (typeof body.attendance === "string") {
    data.attendance = body.attendance;
  }

  const rsvp = await prisma.rsvpResponse.update({
    where: { id },
    data,
  });
  return NextResponse.json({ rsvp });
}
