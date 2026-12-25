import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterPlans, getMasterTemplates } from "@/lib/master-data";

export async function GET() {
  try {
    const [templates, plans] = await Promise.all([
      prisma.template.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.pricingPlan.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
    if (templates.length > 0 && plans.length > 0) {
      return NextResponse.json({ templates, plans });
    }
  } catch {
    // Zero-DB fallback
  }
  return NextResponse.json({
    templates: getMasterTemplates(),
    plans: getMasterPlans(),
  });
}
