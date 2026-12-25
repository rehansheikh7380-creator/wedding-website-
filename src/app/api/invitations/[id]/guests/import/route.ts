import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import crypto from "crypto";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;

  const body = await req.json();
  const csvText = String(body?.csv || "").trim();
  if (!csvText) {
    return NextResponse.json({ error: "CSV content is empty" }, { status: 400 });
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return NextResponse.json({ error: "No valid rows found" }, { status: 400 });
  }

  // Detect header row
  const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes("name") ||
    firstCols.includes("guest name") ||
    firstCols.includes("phone");
  const startIdx = hasHeader ? 1 : 0;

  const nameIdx = hasHeader
    ? Math.max(0, firstCols.findIndex((c) => c.includes("name")))
    : 0;
  const phoneIdx = hasHeader ? firstCols.findIndex((c) => c.includes("phone")) : 1;
  const emailIdx = hasHeader ? firstCols.findIndex((c) => c.includes("email")) : 2;
  const groupIdx = hasHeader ? firstCols.findIndex((c) => c.includes("group")) : 3;
  const greetingIdx = hasHeader
    ? firstCols.findIndex((c) => c.includes("greeting"))
    : 4;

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

      const created = [];
      for (let i = startIdx; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const name = cols[nameIdx]?.trim();
        if (!name) continue;
        const guest = await prisma.guest.create({
          data: {
            invitationId: id,
            name,
            phone: phoneIdx >= 0 ? cols[phoneIdx]?.trim() || null : null,
            email: emailIdx >= 0 ? cols[emailIdx]?.trim() || null : null,
            groupLabel: (groupIdx >= 0 ? cols[groupIdx]?.trim() : "") || "Family",
            greeting:
              (greetingIdx >= 0 ? cols[greetingIdx]?.trim() : "") || `Dear ${name}`,
            inviteToken: crypto.randomBytes(6).toString("hex"),
            status: "PENDING",
          },
        });
        created.push(guest);
      }

      return NextResponse.json({ count: created.length, guests: created }, { status: 201 });
    } catch {
      // Fall through to stateless import
    }
  }

  const created = [];
  for (let i = startIdx; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const name = cols[nameIdx]?.trim();
    if (!name) continue;
    created.push({
      id: `gst-${crypto.randomBytes(6).toString("hex")}`,
      name,
      phone: phoneIdx >= 0 ? cols[phoneIdx]?.trim() || null : null,
      email: emailIdx >= 0 ? cols[emailIdx]?.trim() || null : null,
      groupLabel: (groupIdx >= 0 ? cols[groupIdx]?.trim() : "") || "Family",
      greeting:
        (greetingIdx >= 0 ? cols[greetingIdx]?.trim() : "") || `Dear ${name}`,
      inviteToken: crypto.randomBytes(6).toString("hex"),
      maxPartySize: 4,
      visitCount: 0,
      status: "PENDING",
    });
  }

  return NextResponse.json(
    { count: created.length, guests: created, stateless: true },
    { status: 201 }
  );
}
