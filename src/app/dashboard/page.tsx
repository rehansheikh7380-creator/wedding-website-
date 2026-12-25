import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  DashboardClient,
  type DashboardInvitation,
} from "@/components/dashboard/DashboardClient";
import { DashboardAuthGate } from "@/components/dashboard/DashboardAuthGate";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    return <DashboardAuthGate />;
  }

  let invitation = await prisma.invitation.findFirst({
    where: session.role === "ADMIN" ? {} : { userId: session.userId },
    include: {
      template: { select: { id: true, slug: true, name: true } },
      events: { orderBy: { sortOrder: "asc" } },
      media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
      guests: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "asc" },
  });

  const templates = await prisma.template.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      primaryColor: true,
      accentColor: true,
      bgColor: true,
      tagline: true,
    },
  });

  if (!invitation && templates[0]) {
    const weddingDate = new Date();
    weddingDate.setMonth(weddingDate.getMonth() + 4);
    invitation = await prisma.invitation.create({
      data: {
        userId: session.userId,
        templateId: templates[0].id,
        slug: `wedding-${session.userId.slice(-6)}`,
        brideName: "Bride",
        groomName: "Groom",
        weddingDate,
        heroImage: "/images/couple-hero.png",
      },
      include: {
        template: { select: { id: true, slug: true, name: true } },
        events: { orderBy: { sortOrder: "asc" } },
        media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
        guests: { orderBy: { createdAt: "desc" } },
        rsvps: { orderBy: { createdAt: "desc" } },
      },
    });
  }

  if (!invitation) {
    return (
      <div className="p-10 text-center">
        No templates available. Please run database seed.
      </div>
    );
  }

  const serialized: DashboardInvitation = {
    ...invitation,
    weddingDate: invitation.weddingDate.toISOString(),
    rsvps: invitation.rsvps.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <DashboardClient
      user={{ name: session.name, email: session.email, role: session.role }}
      initialInvitation={serialized}
      availableTemplates={templates}
    />
  );
}
