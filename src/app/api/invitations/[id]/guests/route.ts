import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { guestSchema } from "@/lib/validation";
import crypto from "crypto";

async function ensureOwner(invitationId: string, userId: string, role: string) {
  const inv = await prisma.invitation.findUnique({
    where: { id: invitationId },
    select: { id: true, userId: true },
  });
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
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
  if (session.stateless) return NextResponse.json({ guests: [] });
  const err = await ensureOwner(id, session.userId, session.role);
  if (err) return err;

  const guests = await prisma.guest.findMany({
    where: { invitationId: id },
    include: { rsvps: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ guests });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();
  const parsed = guestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid guest" },
      { status: 400 }
    );
  }

  if (!session.stateless) {
    try {
      const err = await ensureOwner(id, session.userId, session.role);
      if (err) return err;

      const guest = await prisma.guest.create({
        data: {
          invitationId: id,
          name: parsed.data.name,
          phone: parsed.data.phone || null,
          email: parsed.data.email || null,
          groupLabel: parsed.data.groupLabel || "Family",
          greeting: parsed.data.greeting || `Dear ${parsed.data.name}`,
          maxPartySize: parsed.data.maxPartySize ?? 4,
          inviteToken: crypto.randomBytes(6).toString("hex"),
          status: "PENDING",
        },
      });

      return NextResponse.json({ guest }, { status: 201 });
    } catch {
      // Fall through to stateless response
    }
  }

  return NextResponse.json(
    {
      guest: {
        id: `gst-${crypto.randomBytes(6).toString("hex")}`,
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        email: parsed.data.email || null,
        groupLabel: parsed.data.groupLabel || "Family",
        greeting: parsed.data.greeting || `Dear ${parsed.data.name}`,
        maxPartySize: parsed.data.maxPartySize ?? 4,
        inviteToken: crypto.randomBytes(6).toString("hex"),
        status: "PENDING",
        visitCount: 0,
      },
      stateless: true,
    },
    { status: 201 }
  );
}
