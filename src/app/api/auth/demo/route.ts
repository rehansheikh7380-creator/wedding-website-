import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, createSessionToken } from "@/lib/auth";

export async function POST() {
  try {
    const demoUser = await prisma.user.findUnique({
      where: { email: "mira@example.com" },
    });

    if (!demoUser || !demoUser.isActive) {
      return NextResponse.json(
        { error: "Demo account is not available. Please sign up instead." },
        { status: 404 }
      );
    }

    const token = await createSessionToken({
      userId: demoUser.id,
      email: demoUser.email,
      name: demoUser.name,
      role: demoUser.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: demoUser.id,
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role,
      },
    });
    return attachSessionCookie(res, token);
  } catch (err) {
    console.error("Demo login error:", err);
    return NextResponse.json({ error: "Could not start demo session" }, { status: 500 });
  }
}
