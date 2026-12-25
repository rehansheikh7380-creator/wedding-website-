import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { LandingClient } from "@/components/landing/LandingClient";
import { getMasterPlans, getMasterTemplates } from "@/lib/master-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let templates = getMasterTemplates();
  let formattedPlans = getMasterPlans();
  let isLoggedIn = false;
  let userRole: string | undefined;

  try {
    const [dbTemplates, dbPlans, session] = await Promise.all([
      prisma.template.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.pricingPlan.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      getSession().catch(() => null),
    ]);

    if (dbTemplates.length > 0) {
      templates = dbTemplates;
    }

    if (dbPlans.length > 0) {
      formattedPlans = dbPlans.map((p) => {
        let features: string[] = [];
        try {
          features = JSON.parse(p.featuresJson);
        } catch {
          features = [];
        }
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          priceInr: p.priceInr,
          billingLabel: p.billingLabel,
          features,
          isPopular: p.isPopular,
        };
      });
    }

    isLoggedIn = Boolean(session);
    userRole = session?.role;
  } catch {
    // Graceful zero-DB fallback (e.g., one-click GitHub + Vercel deployment
    // without a configured database). Serves src/config/wedding.master.json.
  }

  return (
    <LandingClient
      templates={templates}
      plans={formattedPlans}
      isLoggedIn={isLoggedIn}
      userRole={userRole}
    />
  );
}
