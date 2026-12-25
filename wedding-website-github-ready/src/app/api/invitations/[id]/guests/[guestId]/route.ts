import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { guestSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; guestId: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id, guestId } = await context.params;

  const body = await req.json();
  const parsed = guestSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid guest" },
      { status: 400 }
    );
  }

  if (session.stateless) {
    return NextResponse.json({ guest: { id: guestId, ...parsed.data }, stateless: true });
  }

  try {
    const inv = await prisma.invitation.findUnique({
      where: { id },
      select: { userId: true },
    });
    if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (session.role !== "ADMIN" && inv.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const guest = await prisma.guest.update({
      where: { id: guestId, invitationId: id },
      data: {
        ...parsed.data,
        email: parsed.data.email === "" ? null : parsed.data.email,
      },
    });

    return NextResponse.json({ guest });
  } catch {
    return NextResponse.json({ guest: { id: guestId, ...parsed.data }, stateless: true });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; guestId: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id, guestId } = await context.params;

  if (session.stateless) {
    return NextResponse.json({ ok: true, stateless: true });
  }

  try {
    const inv = await prisma.invitation.findUnique({
      where: { id },
      select: { userId: true },
    });
    if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (session.role !== "ADMIN" && inv.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.guest.delete({ where: { id: guestId, invitationId: id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, stateless: true });
  }
}
