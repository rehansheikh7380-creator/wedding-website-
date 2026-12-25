import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import crypto from "crypto";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  if (session.stateless) {
    return NextResponse.json({ media: [] });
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

    const media = await prisma.mediaUpload.findMany({
      where: { invitationId: id, kind: "GALLERY" },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ media });
  } catch {
    return NextResponse.json({ media: [] });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();

  if (!session.stateless) {
    try {
      const inv = await prisma.invitation.findUnique({
        where: { id },
        select: { userId: true },
      });
      if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
      if (session.role !== "ADMIN" && inv.userId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      if (Array.isArray(body?.orderedIds)) {
        await prisma.$transaction(
          body.orderedIds.map((mediaId: string, idx: number) =>
            prisma.mediaUpload.updateMany({
              where: { id: mediaId, invitationId: id },
              data: { sortOrder: idx + 1 },
            })
          )
        );
        const media = await prisma.mediaUpload.findMany({
          where: { invitationId: id, kind: "GALLERY" },
          orderBy: { sortOrder: "asc" },
        });
        return NextResponse.json({ media });
      }

      const url = String(body?.url || "").trim();
      if (!url) return NextResponse.json({ error: "Image URL required" }, { status: 400 });

      const maxSort = await prisma.mediaUpload.aggregate({
        where: { invitationId: id, kind: "GALLERY" },
        _max: { sortOrder: true },
      });

      const item = await prisma.mediaUpload.create({
        data: {
          invitationId: id,
          userId: session.userId,
          kind: "GALLERY",
          url,
          caption: body?.caption ? String(body.caption).slice(0, 160) : null,
          sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
        },
      });

      return NextResponse.json({ item }, { status: 201 });
    } catch {
      // Fall through to stateless response
    }
  }

  const url = String(body?.url || "").trim();
  if (!url) return NextResponse.json({ error: "Image URL required" }, { status: 400 });

  return NextResponse.json(
    {
      item: {
        id: `med-${crypto.randomBytes(6).toString("hex")}`,
        url,
        caption: body?.caption ? String(body.caption).slice(0, 160) : null,
        sortOrder: 99,
      },
      stateless: true,
    },
    { status: 201 }
  );
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  const mediaId = req.nextUrl.searchParams.get("mediaId");
  if (!mediaId) {
    return NextResponse.json({ error: "mediaId required" }, { status: 400 });
  }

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

    await prisma.mediaUpload.deleteMany({
      where: { id: mediaId, invitationId: id },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true, stateless: true });
  }
}
