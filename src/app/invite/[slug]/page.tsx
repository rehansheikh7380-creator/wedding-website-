import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  WeddingInvitationView,
  type PublicInvitationData,
} from "@/components/invitation/WeddingInvitationView";
import { getSession } from "@/lib/auth";
import { getMasterWeddingBySlug } from "@/lib/master-data";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const invite = await prisma.invitation.findUnique({
      where: { slug },
      select: { brideName: true, groomName: true, welcomeMessage: true },
    });
    if (invite) {
      return {
        title: `${invite.brideName} & ${invite.groomName} — Wedding Invitation`,
        description: invite.welcomeMessage,
      };
    }
  } catch {
    // Fallback to master config when DB is unavailable
  }

  const master = getMasterWeddingBySlug(slug);
  if (!master) return { title: "Invitation Not Found | Vivaah Studio" };
  return {
    title: `${master.brideName} & ${master.groomName} — Wedding Invitation`,
    description: master.welcomeMessage,
  };
}

export default async function PublicInvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ guest?: string; preview?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  let invitationData: PublicInvitationData | null = null;
  let guestGreeting: string | null = null;
  let guestName: string | null = null;
  let guestToken: string | null = null;

  try {
    const invitation = await prisma.invitation.findUnique({
      where: { slug },
      include: {
        template: { select: { slug: true, name: true } },
        events: { orderBy: { sortOrder: "asc" } },
        media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
      },
    });

    if (invitation && invitation.isActive) {
      // Allow unpublished preview only to owner or admin
      if (!invitation.isPublished) {
        const session = await getSession().catch(() => null);
        const isOwner =
          session && (session.userId === invitation.userId || session.role === "ADMIN");
        if (!isOwner) {
          return (
            <main className="flex min-h-screen items-center justify-center bg-[#FCF9F5] px-6 text-center">
              <div className="max-w-md rounded-3xl border border-stone-200 bg-white p-10 shadow-sm">
                <h1 className="font-display text-3xl text-lavender-900">Coming Soon</h1>
                <p className="mt-3 text-sm text-stone-600">
                  {invitation.brideName} &amp; {invitation.groomName}&apos;s digital wedding
                  invitation is currently being prepared. Please check back shortly!
                </p>
                <a
                  href="/"
                  className="mt-6 inline-block rounded-full bg-lavender-700 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Visit Vivaah Studio
                </a>
              </div>
            </main>
          );
        }
      }

      if (query.guest) {
        const guest = await prisma.guest.findUnique({
          where: { inviteToken: query.guest },
        });
        if (guest && guest.invitationId === invitation.id) {
          guestGreeting = guest.greeting || `Dear ${guest.name}`;
          guestName = guest.name;
          guestToken = guest.inviteToken;
          await prisma.guest.update({
            where: { id: guest.id },
            data: {
              visitCount: { increment: 1 },
              lastVisitedAt: new Date(),
              status: guest.status === "RESPONDED" ? "RESPONDED" : "OPENED",
            },
          });
        }
      }

      if (query.preview !== "1") {
        await prisma.invitation.update({
          where: { id: invitation.id },
          data: { visitCount: { increment: 1 } },
        });
      }

      invitationData = {
        ...invitation,
        weddingDate: invitation.weddingDate.toISOString(),
      };
    }
  } catch {
    // Graceful zero-DB fallback (works out of the box on GitHub + Vercel)
  }

  if (!invitationData) {
    const master = getMasterWeddingBySlug(slug);
    if (!master) {
      notFound();
    }
    invitationData = master;
  }

  return (
    <WeddingInvitationView
      invitation={invitationData}
      guestGreeting={guestGreeting}
      guestName={guestName}
      guestToken={guestToken}
      skipEnvelope={query.preview === "skip"}
    />
  );
}
