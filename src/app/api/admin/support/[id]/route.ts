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
  if (typeof body.status === "string") data.status = body.status;
  if (typeof body.adminNote === "string") data.adminNote = body.adminNote;

  const supportRequest = await prisma.supportRequest.update({
    where: { id },
    data,
  });
  return NextResponse.json({ supportRequest });
}
