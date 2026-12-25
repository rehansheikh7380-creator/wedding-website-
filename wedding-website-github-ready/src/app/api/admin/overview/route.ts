import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const [
    users,
    invitations,
    templates,
    plans,
    purchases,
    supportRequests,
    rsvps,
    guestCount,
  ] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { invitations: true, purchases: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.invitation.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        template: { select: { id: true, name: true, slug: true } },
        events: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            title: true,
            date: true,
            startTime: true,
            venueName: true,
            imageUrl: true,
          },
        },
        _count: { select: { events: true, guests: true, rsvps: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.template.findMany({
      include: { _count: { select: { invitations: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.pricingPlan.findMany({
      include: { _count: { select: { purchases: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.purchase.findMany({
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { name: true } },
        invitation: { select: { slug: true, brideName: true, groomName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supportRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.rsvpResponse.findMany({
      include: {
        invitation: { select: { slug: true, brideName: true, groomName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.guest.count(),
  ]);

  const paidRevenue = purchases
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amountInr, 0);

  const totalVisits = invitations.reduce((sum, i) => sum + i.visitCount, 0);
  const totalHeadcount = rsvps
    .filter((r) => r.attendance === "ATTENDING")
    .reduce((sum, r) => sum + r.partySize, 0);

  return NextResponse.json({
    stats: {
      totalCustomers: users.filter((u) => u.role === "CUSTOMER").length,
      totalInvitations: invitations.length,
      publishedInvitations: invitations.filter((i) => i.isPublished && i.isActive).length,
      totalRsvps: rsvps.length,
      totalHeadcount,
      totalGuests: guestCount,
      totalVisits,
      paidRevenueInr: paidRevenue,
      openSupportRequests: supportRequests.filter((s) => s.status === "OPEN").length,
    },
    users,
    invitations,
    templates,
    plans,
    purchases,
    supportRequests,
    rsvps,
  });
}
