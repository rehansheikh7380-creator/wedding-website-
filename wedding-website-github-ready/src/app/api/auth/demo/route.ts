import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, createSessionToken } from "@/lib/auth";

export async function POST() {
  try {
    try {
      const demoUser = await prisma.user.findUnique({
        where: { email: "mira@example.com" },
      });

      if (demoUser && demoUser.isActive) {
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
      }
    } catch {
      // Fall through to stateless demo session when DB is unavailable (Vercel)
    }

    const token = await createSessionToken({
      userId: "demo-mira-ishaan",
      email: "mira@example.com",
      name: "Mira & Ishaan",
      role: "CUSTOMER",
      brideName: "Mira Kapoor",
      groomName: "Ishaan Malhotra",
      templateSlug: "royal-lavender",
      stateless: true,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: "demo-mira-ishaan",
        email: "mira@example.com",
        name: "Mira & Ishaan",
        role: "CUSTOMER",
      },
      stateless: true,
    });
    return attachSessionCookie(res, token);
  } catch (err) {
    console.error("Demo login error:", err);
    return NextResponse.json({ error: "Could not start demo session" }, { status: 500 });
  }
}
