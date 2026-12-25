import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { invitationUpdateSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { getMasterTemplates } from "@/lib/master-data";

async function checkAccess(invitationId: string, userId: string, role: string) {
  const invite = await prisma.invitation.findUnique({
    where: { id: invitationId },
    include: {
      template: true,
      events: { orderBy: { sortOrder: "asc" } },
      media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
      guests: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!invite) return { error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  if (role !== "ADMIN" && invite.userId !== userId) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { invite };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  const { invite, error } = await checkAccess(id, session.userId, session.role);
  if (error) return error;
  return NextResponse.json({ invitation: invite });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();

  // Stateless / Vercel fallback: echo validated changes so client state & localStorage save cleanly
  if (session.stateless) {
    const parsed = invitationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }
    const patch: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.templateSlug) {
      const tpl = getMasterTemplates().find((t) => t.slug === parsed.data.templateSlug);
      if (tpl) {
        patch.template = { id: tpl.id, slug: tpl.slug, name: tpl.name };
      }
    }
    if (typeof parsed.data.slug === "string") {
      patch.slug = slugify(parsed.data.slug);
    }
    return NextResponse.json({ stateless: true, patch });
  }

  const { invite, error } = await checkAccess(id, session.userId, session.role);
  if (error || !invite) return error!;

  try {
    const parsed = invitationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (data.slug !== undefined) {
      const cleanSlug = slugify(data.slug);
      if (cleanSlug.length < 3) {
        return NextResponse.json(
          { error: "URL slug must be at least 3 characters" },
          { status: 400 }
        );
      }
      const existingSlug = await prisma.invitation.findFirst({
        where: { slug: cleanSlug, NOT: { id: invite.id } },
      });
      if (existingSlug) {
        return NextResponse.json(
          { error: "This invitation URL is already taken" },
          { status: 409 }
        );
      }
      updateData.slug = cleanSlug;
    }

    if (data.templateSlug) {
      const tpl = await prisma.template.findUnique({
        where: { slug: data.templateSlug },
      });
      if (tpl) updateData.templateId = tpl.id;
    } else if (data.templateId) {
      updateData.templateId = data.templateId;
    }

    if (data.weddingDate !== undefined) {
      const parsedDate = new Date(data.weddingDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        updateData.weddingDate = parsedDate;
      }
    }

    const directFields = [
      "isPublished",
      "brideName",
      "groomName",
      "brideParents",
      "groomParents",
      "heroTitle",
      "welcomeMessage",
      "familyMessage",
      "storyText",
      "venueName",
      "venueAddress",
      "venueCity",
      "googleMapsUrl",
      "mapEmbedUrl",
      "heroImage",
      "backgroundImage",
      "musicTitle",
      "musicUrl",
      "musicEnabled",
      "primaryColor",
      "secondaryColor",
      "accentColor",
      "bgColor",
      "textColor",
      "headingFont",
      "scriptFont",
      "bodyFont",
      "allowPlusOnes",
      "maxGuestsPerRsvp",
    ] as const;

    for (const key of directFields) {
      if (data[key] !== undefined) {
        updateData[key] = data[key];
      }
    }

    const updated = await prisma.invitation.update({
      where: { id: invite.id },
      data: updateData,
      include: {
        template: true,
        events: { orderBy: { sortOrder: "asc" } },
        media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
        guests: { orderBy: { createdAt: "desc" } },
        rsvps: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json({ invitation: updated });
  } catch (err) {
    console.error("Update invitation error:", err);
    return NextResponse.json({ error: "Failed to save invitation" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  if (session.stateless) return NextResponse.json({ ok: true, stateless: true });
  const { invite, error } = await checkAccess(id, session.userId, session.role);
  if (error || !invite) return error!;

  await prisma.invitation.delete({ where: { id: invite.id } });
  return NextResponse.json({ ok: true });
}
