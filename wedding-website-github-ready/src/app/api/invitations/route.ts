import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const invitations = await prisma.invitation.findMany({
    where: session.role === "ADMIN" ? {} : { userId: session.userId },
    include: {
      template: true,
      events: { orderBy: { sortOrder: "asc" } },
      media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
      guests: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
      _count: {
        select: { events: true, guests: true, rsvps: true, media: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ invitations });
}

/**
 * Create a new reusable wedding website (optionally duplicating an existing one).
 */
export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const brideName = String(body.brideName || "Bride").trim();
    const groomName = String(body.groomName || "Groom").trim();
    const baseSlug = slugify(body.slug || `${brideName}-and-${groomName}`) || `wedding-${Date.now()}`;

    // Ensure unique slug
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.invitation.findUnique({ where: { slug: uniqueSlug } })) {
      counter += 1;
      uniqueSlug = `${baseSlug}-${counter}`;
    }

    const template =
      (body.templateId
        ? await prisma.template.findUnique({ where: { id: String(body.templateId) } })
        : null) ||
      (await prisma.template.findFirst({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }));

    if (!template) {
      return NextResponse.json({ error: "No active template found" }, { status: 400 });
    }

    const weddingDate = body.weddingDate
      ? new Date(body.weddingDate)
      : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    const invitation = await prisma.invitation.create({
      data: {
        userId: session.userId,
        templateId: template.id,
        slug: uniqueSlug,
        isPublished: true,
        isActive: true,
        brideName,
        groomName,
        heroTitle: String(body.heroTitle || "You Are Invited"),
        welcomeMessage: String(
          body.welcomeMessage ||
            "Together with our families, we warmly invite you to celebrate our special day."
        ),
        familyMessage: String(
          body.familyMessage ||
            "Your presence and blessings are the greatest gift we could ask for."
        ),
        weddingDate,
        venueName: String(body.venueName || ""),
        venueAddress: String(body.venueAddress || ""),
        venueCity: String(body.venueCity || ""),
        heroImage: String(body.heroImage || "/images/couple-hero.png"),
        musicTitle: String(body.musicTitle || "Royal Harp Romance (Synth)"),
        musicUrl: String(body.musicUrl || "builtin://harp-romance"),
        musicEnabled: true,
      },
      include: {
        template: { select: { id: true, slug: true, name: true } },
        events: { orderBy: { sortOrder: "asc" } },
        media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
        guests: { orderBy: { createdAt: "desc" } },
        rsvps: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (err) {
    console.error("Create invitation error:", err);
    return NextResponse.json({ error: "Could not create invitation" }, { status: 500 });
  }
}
