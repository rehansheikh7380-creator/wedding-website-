import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; eventId: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id, eventId } = await context.params;

  const body = await req.json();
  const parsed = eventSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event" },
      { status: 400 }
    );
  }

  if (session.stateless) {
    return NextResponse.json({ event: { id: eventId, ...parsed.data }, stateless: true });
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

    const event = await prisma.weddingEvent.update({
      where: { id: eventId, invitationId: id },
      data: parsed.data,
    });

    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ event: { id: eventId, ...parsed.data }, stateless: true });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; eventId: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id, eventId } = await context.params;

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

    await prisma.weddingEvent.delete({
      where: { id: eventId, invitationId: id },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, stateless: true });
  }
}
