import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";
import crypto from "crypto";

async function ensureOwner(invitationId: string, userId: string, role: string) {
  const inv = await prisma.invitation.findUnique({
    where: { id: invitationId },
    select: { id: true, userId: true },
  });
  if (!inv) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  if (role !== "ADMIN" && inv.userId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  if (session.stateless) return NextResponse.json({ events: [] });
  const err = await ensureOwner(id, session.userId, session.role);
  if (err) return err;

  const events = await prisma.weddingEvent.findMany({
    where: { invitationId: id },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ events });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event details" },
      { status: 400 }
    );
  }

  if (!session.stateless) {
    try {
      const err = await ensureOwner(id, session.userId, session.role);
      if (err) return err;

      const maxSort = await prisma.weddingEvent.aggregate({
        where: { invitationId: id },
        _max: { sortOrder: true },
      });

      const event = await prisma.weddingEvent.create({
        data: {
          invitationId: id,
          title: parsed.data.title,
          date: parsed.data.date,
          startTime: parsed.data.startTime,
          endTime: parsed.data.endTime || null,
          venueName: parsed.data.venueName,
          address: parsed.data.address || "",
          description: parsed.data.description || "",
          imageUrl: parsed.data.imageUrl || null,
          mapsUrl: parsed.data.mapsUrl || null,
          dressCode: parsed.data.dressCode || null,
          sortOrder: parsed.data.sortOrder ?? (maxSort._max.sortOrder ?? 0) + 1,
        },
      });

      return NextResponse.json({ event }, { status: 201 });
    } catch {
      // Fall through to stateless response
    }
  }

  return NextResponse.json(
    {
      event: {
        id: `ev-${crypto.randomBytes(6).toString("hex")}`,
        title: parsed.data.title,
        date: parsed.data.date,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime || null,
        venueName: parsed.data.venueName,
        address: parsed.data.address || "",
        description: parsed.data.description || "",
        imageUrl: parsed.data.imageUrl || null,
        mapsUrl: parsed.data.mapsUrl || null,
        dressCode: parsed.data.dressCode || null,
        sortOrder: parsed.data.sortOrder ?? 99,
      },
      stateless: true,
    },
    { status: 201 }
  );
}
