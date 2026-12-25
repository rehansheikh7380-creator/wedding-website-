import type { PublicInvitationData } from "@/components/invitation/WeddingInvitationView";

export interface SharePayload {
  b?: string; // brideName
  g?: string; // groomName
  bp?: string; // brideParents
  gp?: string; // groomParents
  ht?: string; // heroTitle
  wm?: string; // welcomeMessage
  fm?: string; // familyMessage
  st?: string; // storyText
  d?: string; // weddingDate ISO
  vn?: string; // venueName
  va?: string; // venueAddress
  vc?: string; // venueCity
  gm?: string; // googleMapsUrl
  me?: string; // mapEmbedUrl
  hi?: string; // heroImage (only non-data URLs to keep link short)
  mt?: string; // musicTitle
  mu?: string; // musicUrl (only non-data URLs)
  mn?: boolean; // musicEnabled
  t?: string; // template slug
  tn?: string; // template name
  pc?: string | null; // primaryColor
  ac?: string | null; // accentColor
  bc?: string | null; // bgColor
  hf?: string; // headingFont
  sf?: string; // scriptFont
  bf?: string; // bodyFont
  gn?: string; // guest greeting
  ev?: Array<{
    t: string; // title
    d: string; // date
    s: string; // startTime
    v: string; // venueName
    a?: string; // address
    ds?: string; // description
    dc?: string | null; // dressCode
    m?: string | null; // mapsUrl
    i?: string | null; // imageUrl (only non-data URLs)
  }>;
}

function isShortUrl(url?: string | null): boolean {
  if (!url) return false;
  return !url.startsWith("data:") && url.length < 300;
}

function toBase64Url(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const b64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(utf8Bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string | null {
  try {
    const pad = b64url.length % 4 === 0 ? "" : "=".repeat(4 - (b64url.length % 4));
    const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const binary =
      typeof atob === "function"
        ? atob(b64)
        : Buffer.from(b64, "base64").toString("binary");
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeSharePayload(
  invite: {
    brideName: string;
    groomName: string;
    brideParents?: string;
    groomParents?: string;
    heroTitle?: string;
    welcomeMessage?: string;
    familyMessage?: string;
    storyText?: string;
    weddingDate: string;
    venueName?: string;
    venueAddress?: string;
    venueCity?: string;
    googleMapsUrl?: string;
    mapEmbedUrl?: string;
    heroImage?: string;
    musicTitle?: string;
    musicUrl?: string;
    musicEnabled?: boolean;
    primaryColor?: string | null;
    accentColor?: string | null;
    bgColor?: string | null;
    headingFont?: string;
    scriptFont?: string;
    bodyFont?: string;
    template: { slug: string; name: string };
    events?: Array<{
      title: string;
      date: string;
      startTime: string;
      venueName: string;
      address?: string;
      description?: string;
      dressCode?: string | null;
      mapsUrl?: string | null;
      imageUrl?: string | null;
    }>;
  },
  guestGreeting?: string
): string {
  const payload: SharePayload = {
    b: invite.brideName,
    g: invite.groomName,
    bp: invite.brideParents || undefined,
    gp: invite.groomParents || undefined,
    ht: invite.heroTitle || undefined,
    wm: invite.welcomeMessage || undefined,
    fm: invite.familyMessage || undefined,
    st: invite.storyText || undefined,
    d: invite.weddingDate,
    vn: invite.venueName || undefined,
    va: invite.venueAddress || undefined,
    vc: invite.venueCity || undefined,
    gm: isShortUrl(invite.googleMapsUrl) ? invite.googleMapsUrl : undefined,
    me: isShortUrl(invite.mapEmbedUrl) ? invite.mapEmbedUrl : undefined,
    hi: isShortUrl(invite.heroImage) ? invite.heroImage : undefined,
    mt: invite.musicTitle || undefined,
    mu: isShortUrl(invite.musicUrl) ? invite.musicUrl : undefined,
    mn: invite.musicEnabled,
    t: invite.template.slug,
    tn: invite.template.name,
    pc: invite.primaryColor || undefined,
    ac: invite.accentColor || undefined,
    bc: invite.bgColor || undefined,
    hf: invite.headingFont || undefined,
    sf: invite.scriptFont || undefined,
    bf: invite.bodyFont || undefined,
    gn: guestGreeting || undefined,
    ev: invite.events?.slice(0, 8).map((e) => ({
      t: e.title,
      d: e.date,
      s: e.startTime,
      v: e.venueName,
      a: e.address || undefined,
      ds: e.description ? e.description.slice(0, 180) : undefined,
      dc: e.dressCode || undefined,
      m: isShortUrl(e.mapsUrl) ? e.mapsUrl : undefined,
      i: isShortUrl(e.imageUrl) ? e.imageUrl : undefined,
    })),
  };

  return toBase64Url(JSON.stringify(payload));
}

export function decodeSharePayload(encoded: string): SharePayload | null {
  const json = fromBase64Url(encoded);
  if (!json) return null;
  try {
    const parsed = JSON.parse(json) as SharePayload;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function applySharePayload(
  base: PublicInvitationData,
  slug: string,
  payload: SharePayload
): PublicInvitationData {
  return {
    ...base,
    slug,
    brideName: payload.b || base.brideName,
    groomName: payload.g || base.groomName,
    brideParents: payload.bp ?? base.brideParents,
    groomParents: payload.gp ?? base.groomParents,
    heroTitle: payload.ht ?? base.heroTitle,
    welcomeMessage: payload.wm ?? base.welcomeMessage,
    familyMessage: payload.fm ?? base.familyMessage,
    storyText: payload.st ?? base.storyText,
    weddingDate: payload.d || base.weddingDate,
    venueName: payload.vn ?? base.venueName,
    venueAddress: payload.va ?? base.venueAddress,
    venueCity: payload.vc ?? base.venueCity,
    googleMapsUrl: payload.gm ?? base.googleMapsUrl,
    mapEmbedUrl: payload.me ?? base.mapEmbedUrl,
    heroImage: payload.hi || base.heroImage,
    musicTitle: payload.mt ?? base.musicTitle,
    musicUrl: payload.mu ?? base.musicUrl,
    musicEnabled: payload.mn ?? base.musicEnabled,
    primaryColor: payload.pc ?? base.primaryColor,
    accentColor: payload.ac ?? base.accentColor,
    bgColor: payload.bc ?? base.bgColor,
    headingFont: payload.hf || base.headingFont,
    scriptFont: payload.sf || base.scriptFont,
    bodyFont: payload.bf || base.bodyFont,
    template: {
      slug: payload.t || base.template.slug,
      name: payload.tn || base.template.name,
    },
    events:
      Array.isArray(payload.ev) && payload.ev.length > 0
        ? payload.ev.map((e, idx) => ({
            id: `shared-ev-${idx + 1}`,
            title: e.t,
            date: e.d,
            startTime: e.s,
            venueName: e.v,
            address: e.a || "",
            description: e.ds || "",
            dressCode: e.dc || null,
            mapsUrl: e.m || null,
            imageUrl: e.i || null,
          }))
        : base.events,
  };
}

export function namesFromSlug(slug: string): { bride: string; groom: string } | null {
  const clean = decodeURIComponent(slug).toLowerCase().trim();
  const match = clean.match(/^([a-z0-9-]+?)-(?:and|weds)-([a-z0-9-]+?)(?:-[a-f0-9]{4})?$/);
  if (!match) return null;
  const titleCase = (s: string) =>
    s
      .split("-")
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");
  return {
    bride: titleCase(match[1]),
    groom: titleCase(match[2]),
  };
}
