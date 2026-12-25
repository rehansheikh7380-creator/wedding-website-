import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  DashboardClient,
  type DashboardInvitation,
} from "@/components/dashboard/DashboardClient";
import { DashboardAuthGate } from "@/components/dashboard/DashboardAuthGate";
import {
  getDefaultMasterWedding,
  getMasterTemplates,
} from "@/lib/master-data";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    return <DashboardAuthGate />;
  }

  const masterTemplates = getMasterTemplates().map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    primaryColor: t.primaryColor,
    accentColor: t.accentColor,
    bgColor: t.bgColor,
    tagline: t.tagline,
  }));

  if (!session.stateless) {
    try {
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

      if (invitation) {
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
            availableTemplates={templates.length > 0 ? templates : masterTemplates}
          />
        );
      }
    } catch {
      // Fall through to zero-DB master config dashboard
    }
  }

  // Zero-DB / Vercel fallback dashboard populated from master JSON + user session
  const base = getDefaultMasterWedding();
  const chosenTpl =
    masterTemplates.find((t) => t.slug === session.templateSlug) ||
    masterTemplates[0];
  const brideName = session.brideName || base.brideName;
  const groomName = session.groomName || base.groomName;

  const fallbackInvitation: DashboardInvitation = {
    id: base.id,
    slug: slugify(`${brideName}-and-${groomName}`) || base.slug,
    isPublished: true,
    isActive: true,
    brideName,
    groomName,
    brideParents: base.brideParents,
    groomParents: base.groomParents,
    heroTitle: base.heroTitle,
    welcomeMessage: base.welcomeMessage,
    familyMessage: base.familyMessage,
    storyText: base.storyText,
    weddingDate: base.weddingDate,
    venueName: base.venueName,
    venueAddress: base.venueAddress,
    venueCity: base.venueCity,
    googleMapsUrl: base.googleMapsUrl,
    mapEmbedUrl: base.mapEmbedUrl,
    heroImage: base.heroImage,
    backgroundImage: base.backgroundImage,
    musicTitle: base.musicTitle,
    musicUrl: base.musicUrl,
    musicEnabled: base.musicEnabled,
    primaryColor: null,
    secondaryColor: null,
    accentColor: null,
    bgColor: null,
    textColor: null,
    headingFont: base.headingFont,
    scriptFont: base.scriptFont,
    bodyFont: base.bodyFont,
    allowPlusOnes: base.allowPlusOnes,
    maxGuestsPerRsvp: base.maxGuestsPerRsvp,
    visitCount: 1,
    template: {
      id: chosenTpl.id,
      slug: chosenTpl.slug,
      name: chosenTpl.name,
    },
    events: base.events.map((ev, i) => ({
      id: ev.id,
      title: ev.title,
      date: ev.date,
      startTime: ev.startTime,
      endTime: ev.endTime ?? null,
      venueName: ev.venueName,
      address: ev.address,
      description: ev.description,
      imageUrl: ev.imageUrl ?? null,
      mapsUrl: ev.mapsUrl ?? null,
      dressCode: ev.dressCode ?? null,
      sortOrder: i + 1,
    })),
    media: base.media.map((m, i) => ({
      id: m.id,
      url: m.url,
      caption: m.caption ?? null,
      sortOrder: i + 1,
    })),
    guests: [],
    rsvps: [],
  };

  return (
    <DashboardClient
      user={{ name: session.name, email: session.email, role: session.role }}
      initialInvitation={fallbackInvitation}
      availableTemplates={masterTemplates}
    />
  );
}
