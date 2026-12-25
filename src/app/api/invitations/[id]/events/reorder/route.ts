import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();
  const orderedIds: string[] = Array.isArray(body?.orderedIds) ? body.orderedIds : [];
  if (orderedIds.length === 0) {
    return NextResponse.json({ error: "orderedIds required" }, { status: 400 });
  }

  if (session.stateless) {
    return NextResponse.json({ ok: true, orderedIds, stateless: true });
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

    await prisma.$transaction(
      orderedIds.map((eventId, idx) =>
        prisma.weddingEvent.updateMany({
          where: { id: eventId, invitationId: id },
          data: { sortOrder: idx + 1 },
        })
      )
    );

    const events = await prisma.weddingEvent.findMany({
      where: { invitationId: id },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ events });
  } catch {
    return NextResponse.json({ ok: true, orderedIds, stateless: true });
  }
}
