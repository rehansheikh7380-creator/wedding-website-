import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { supportRequestSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = supportRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid support request" },
        { status: 400 }
      );
    }

    const session = await getSession();
    const item = await prisma.supportRequest.create({
      data: {
        userId: session?.userId || null,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });
    return NextResponse.json({ supportRequest: item }, { status: 201 });
  } catch (err) {
    console.error("Support request error:", err);
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 });
  }
}
