export type TemplateSlug = "royal-lavender" | "elegant-sage" | "luxury-peach";

export interface TemplateTheme {
  slug: TemplateSlug;
  name: string;
  tagline: string;
  description: string;
  bgColor: string;
  surfaceColor: string;
  envelopeBg: string;
  envelopeFlap: string;
  envelopeLiner: string;
  sealColor: string;
  sealAccent: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
  floralPrimary: string;
  floralSecondary: string;
  floralLeaf: string;
  curtainGradient: string;
  badgeBg: string;
  badgeText: string;
}

export const TEMPLATE_THEMES: Record<TemplateSlug, TemplateTheme> = {
  "royal-lavender": {
    slug: "royal-lavender",
    name: "Royal Lavender Floral",
    tagline: "Wisteria blooms, royal plum & antique gold",
    description:
      "Inspired by twilight palace courtyards with hand-drawn lavender botanicals, a wax-sealed envelope, and warm gilded serif typography.",
    bgColor: "#F8F4FC",
    surfaceColor: "#FFFFFF",
    envelopeBg: "#EFE6F8",
    envelopeFlap: "#E4D4F4",
    envelopeLiner: "#4A2C5E",
    sealColor: "#4A2C5E",
    sealAccent: "#D8B872",
    primaryColor: "#4A2C5E",
    secondaryColor: "#7E52A8",
    accentColor: "#C8A252",
    textColor: "#2E1A3D",
    mutedColor: "#6B577B",
    borderColor: "#DFCFE9",
    floralPrimary: "#9D75C4",
    floralSecondary: "#CDB5E5",
    floralLeaf: "#7C9082",
    curtainGradient: "linear-gradient(135deg, #3A1F4D 0%, #5B3675 50%, #3A1F4D 100%)",
    badgeBg: "#EFE6F8",
    badgeText: "#4A2C5E",
  },
  "elegant-sage": {
    slug: "elegant-sage",
    name: "Elegant Sage Green",
    tagline: "Eucalyptus wreaths, ivory linen & champagne gold",
    description:
      "A serene botanical celebration blending soft mist sage, deep eucalyptus typography, olive sprigs, and refined editorial minimalism.",
    bgColor: "#F3F7F4",
    surfaceColor: "#FFFFFF",
    envelopeBg: "#E3ECE5",
    envelopeFlap: "#D3E2D7",
    envelopeLiner: "#2E4A3E",
    sealColor: "#2E4A3E",
    sealAccent: "#D4B87E",
    primaryColor: "#2E4A3E",
    secondaryColor: "#4F755A",
    accentColor: "#BFA065",
    textColor: "#1C2F27",
    mutedColor: "#546A60",
    borderColor: "#CBDACD",
    floralPrimary: "#739B7E",
    floralSecondary: "#B4CCB9",
    floralLeaf: "#4F755A",
    curtainGradient: "linear-gradient(135deg, #1E332A 0%, #355748 50%, #1E332A 100%)",
    badgeBg: "#E3ECE5",
    badgeText: "#2E4A3E",
  },
  "luxury-peach": {
    slug: "luxury-peach",
    name: "Luxury Peach and Gold",
    tagline: "Blush lotus petals, rosewood & gilded warmth",
    description:
      "Opulent modern Indian warmth pairing soft blush peach silk, deep rosewood maroon headings, and luminous gold foil borders.",
    bgColor: "#FEF6F2",
    surfaceColor: "#FFFFFF",
    envelopeBg: "#FCEAE0",
    envelopeFlap: "#F8D8C6",
    envelopeLiner: "#6B2D38",
    sealColor: "#6B2D38",
    sealAccent: "#E2BA74",
    primaryColor: "#6B2D38",
    secondaryColor: "#B85C45",
    accentColor: "#C9974A",
    textColor: "#421A22",
    mutedColor: "#7E5358",
    borderColor: "#F0D1C0",
    floralPrimary: "#E08B6B",
    floralSecondary: "#F5C4AC",
    floralLeaf: "#85997E",
    curtainGradient: "linear-gradient(135deg, #4E1D27 0%, #7A3442 50%, #4E1D27 100%)",
    badgeBg: "#FCEAE0",
    badgeText: "#6B2D38",
  },
};

export function resolveTheme(
  slug: string,
  overrides?: {
    primaryColor?: string | null;
    secondaryColor?: string | null;
    accentColor?: string | null;
    bgColor?: string | null;
    textColor?: string | null;
  }
): TemplateTheme {
  const base =
    TEMPLATE_THEMES[slug as TemplateSlug] ?? TEMPLATE_THEMES["royal-lavender"];
  return {
    ...base,
    primaryColor: overrides?.primaryColor || base.primaryColor,
    secondaryColor: overrides?.secondaryColor || base.secondaryColor,
    accentColor: overrides?.accentColor || base.accentColor,
    bgColor: overrides?.bgColor || base.bgColor,
    textColor: overrides?.textColor || base.textColor,
    sealColor: overrides?.primaryColor || base.sealColor,
    envelopeLiner: overrides?.primaryColor || base.envelopeLiner,
  };
}

export const HEADING_FONTS = [
  "Playfair Display",
  "Cormorant Garamond",
  "Great Vibes",
] as const;

export const SCRIPT_FONTS = ["Great Vibes", "Cormorant Garamond", "Playfair Display"] as const;

export const BODY_FONTS = ["Plus Jakarta Sans", "Cormorant Garamond"] as const;

export function fontFamilyCss(name: string): string {
  switch (name) {
    case "Playfair Display":
      return "var(--font-playfair), 'Playfair Display', Georgia, serif";
    case "Cormorant Garamond":
      return "var(--font-cormorant), 'Cormorant Garamond', Georgia, serif";
    case "Great Vibes":
      return "var(--font-great-vibes), 'Great Vibes', cursive";
    default:
      return "var(--font-plus-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif";
  }
}

export const PERMITTED_MUSIC_PRESETS = [
  {
    title: "None / Silent",
    url: "",
    description: "No background music",
  },
  {
    title: "Shehnai & Tanpura Breeze (Synth)",
    url: "builtin://indian-dawn",
    description: "Built-in serene royalty-free melodic chime loop (Web Audio)",
  },
  {
    title: "Royal Harp Romance (Synth)",
    url: "builtin://harp-romance",
    description: "Built-in gentle arpeggiated wedding harp ambience (Web Audio)",
  },
  {
    title: "Golden Sitar Meditation (Synth)",
    url: "builtin://golden-sitar",
    description: "Built-in warm ambient plucked chord ambience (Web Audio)",
  },
] as const;
