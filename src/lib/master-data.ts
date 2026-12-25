import masterConfig from "@/config/wedding.master.json";
import type { PublicInvitationData } from "@/components/invitation/WeddingInvitationView";

export interface MasterTemplate {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  previewImage: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  isActive: boolean;
  sortOrder: number;
}

export interface MasterPlan {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceInr: number;
  billingLabel: string;
  isPopular: boolean;
  features: string[];
}

export type MasterWedding = PublicInvitationData & {
  isPublished: boolean;
  isActive: boolean;
};

export function getMasterBrand() {
  return masterConfig.brand;
}

export function getMasterTemplates(): MasterTemplate[] {
  return masterConfig.templates.filter((t) => t.isActive);
}

export function getMasterPlans(): MasterPlan[] {
  return masterConfig.plans;
}

export function getMasterWeddings(): MasterWedding[] {
  return masterConfig.weddings as MasterWedding[];
}

export function getMasterWeddingBySlug(slug: string): MasterWedding | null {
  const found = (masterConfig.weddings as MasterWedding[]).find(
    (w) => w.slug === slug && w.isActive
  );
  return found ?? null;
}

export function getDefaultMasterWedding(): MasterWedding {
  const list = masterConfig.weddings as MasterWedding[];
  return (
    list.find((w) => w.slug === masterConfig.defaultInviteSlug) ?? list[0]
  );
}
