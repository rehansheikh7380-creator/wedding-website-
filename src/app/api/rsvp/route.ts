import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rsvpSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RSVP details" },
        { status: 400 }
      );
    }

    try {
      const invitation = await prisma.invitation.findUnique({
        where: { id: parsed.data.invitationId },
        select: {
          id: true,
          isPublished: true,
          isActive: true,
          allowPlusOnes: true,
          maxGuestsPerRsvp: true,
        },
      });

      if (!invitation || !invitation.isActive) {
        return NextResponse.json(
          { error: "This invitation is no longer accepting RSVPs." },
          { status: 404 }
        );
      }

      let guestId: string | null = null;
      if (parsed.data.guestToken) {
        const guest = await prisma.guest.findUnique({
          where: { inviteToken: parsed.data.guestToken },
          select: { id: true, invitationId: true },
        });
        if (guest && guest.invitationId === invitation.id) {
          guestId = guest.id;
          await prisma.guest.update({
            where: { id: guest.id },
            data: { status: "RESPONDED" },
          });
        }
      }

      const partySize = invitation.allowPlusOnes
        ? Math.min(Math.max(1, parsed.data.partySize), invitation.maxGuestsPerRsvp)
        : 1;

      const rsvp = await prisma.rsvpResponse.create({
        data: {
          invitationId: invitation.id,
          guestId,
          guestName: parsed.data.guestName.trim(),
          phone: parsed.data.phone?.trim() || null,
          email: parsed.data.email?.trim() || null,
          attendance: parsed.data.attendance,
          partySize,
          message: parsed.data.message?.trim() || null,
          dietaryNote: parsed.data.dietaryNote?.trim() || null,
        },
      });

      return NextResponse.json({ rsvp }, { status: 201 });
    } catch {
      // Static / zero-DB deployment fallback (e.g. Vercel without DATABASE_URL)
      return NextResponse.json(
        {
          rsvp: {
            id: `static-${Date.now()}`,
            guestName: parsed.data.guestName.trim(),
            attendance: parsed.data.attendance,
            partySize: parsed.data.partySize,
            message: parsed.data.message?.trim() || null,
          },
          stored: false,
          note: "RSVP received in demo/static mode. Connect a database to persist responses.",
        },
        { status: 201 }
      );
    }
  } catch (err) {
    console.error("RSVP error:", err);
    return NextResponse.json({ error: "Could not save RSVP" }, { status: 500 });
  }
}
