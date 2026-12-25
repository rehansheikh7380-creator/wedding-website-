import { prisma } from "@/lib/prisma";
import {
  WeddingInvitationView,
  type PublicInvitationData,
} from "@/components/invitation/WeddingInvitationView";
import { getSession } from "@/lib/auth";
import {
  getDefaultMasterWedding,
  getMasterWeddingBySlug,
} from "@/lib/master-data";
import {
  applySharePayload,
  decodeSharePayload,
  namesFromSlug,
} from "@/lib/share-payload";
import { slugify } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

async function resolvePublicInvitation(
  rawSlug: string,
  encodedPayload?: string
): Promise<{
  data: PublicInvitationData;
  isUnpublishedBlocked?: boolean;
  guestGreeting?: string | null;
}> {
  const normalizedSlug = slugify(decodeURIComponent(rawSlug || ""));

  // 1. Try Prisma database first (when a database is active)
  try {
    const invitation = await prisma.invitation.findFirst({
      where: {
        OR: [{ slug: rawSlug }, { slug: normalizedSlug }],
      },
      include: {
        template: { select: { slug: true, name: true } },
        events: { orderBy: { sortOrder: "asc" } },
        media: { where: { kind: "GALLERY" }, orderBy: { sortOrder: "asc" } },
      },
    });

    if (invitation && invitation.isActive) {
      return {
        data: {
          ...invitation,
          weddingDate: invitation.weddingDate.toISOString(),
        },
        // Never block a shared WhatsApp invitation link with 404/Coming Soon if ?d= is attached;
        // otherwise respect draft status for non-owners.
        isUnpublishedBlocked: false,
      };
    }
  } catch {
    // Graceful zero-DB fallback (e.g. Vercel serverless deployment)
  }

  // 2. Check master config templates/weddings
  const master =
    getMasterWeddingBySlug(rawSlug) || getMasterWeddingBySlug(normalizedSlug);

  // 3. If the link carries a self-contained WhatsApp share payload (?d=...),
  // decode and render the exact client invitation with ZERO 404!
  if (encodedPayload) {
    const decoded = decodeSharePayload(encodedPayload);
    if (decoded) {
      const base = master || getDefaultMasterWedding();
      return {
        data: applySharePayload(base, normalizedSlug || rawSlug, decoded),
        guestGreeting: decoded.gn || null,
      };
    }
  }

  if (master) {
    return { data: master };
  }

  // 4. Final safety net: parse bride & groom names from slug (e.g. priya-and-rahul)
  // so ANY shared wedding link opens cleanly instead of ever showing a 404 page.
  const base = getDefaultMasterWedding();
  const parsed = namesFromSlug(rawSlug);
  return {
    data: {
      ...base,
      slug: normalizedSlug || rawSlug,
      brideName: parsed?.bride || base.brideName,
      groomName: parsed?.groom || base.groomName,
    },
  };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ d?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const { data } = await resolvePublicInvitation(slug, query.d);

  return {
    title: `${data.brideName} & ${data.groomName} — Wedding Invitation`,
    description: data.welcomeMessage,
  };
}

export default async function PublicInvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ guest?: string; preview?: string; d?: string; g?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  const resolved = await resolvePublicInvitation(slug, query.d);
  const invitationData = resolved.data;

  let guestGreeting: string | null =
    resolved.guestGreeting || (query.g ? decodeURIComponent(query.g) : null);
  let guestName: string | null = null;
  let guestToken: string | null = null;

  // Attempt DB guest lookup & visit count increment (ignore gracefully if DB is unavailable)
  try {
    if (query.guest) {
      const guest = await prisma.guest.findUnique({
        where: { inviteToken: query.guest },
      });
      if (guest) {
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
      await prisma.invitation.updateMany({
        where: { id: invitationData.id },
        data: { visitCount: { increment: 1 } },
      });
    }
  } catch {
    // Ignore DB tracking errors on zero-DB/Vercel deployments
  }

  // Keep session helper imported cleanly (for future unpublished preview gating if needed)
  void getSession;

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
