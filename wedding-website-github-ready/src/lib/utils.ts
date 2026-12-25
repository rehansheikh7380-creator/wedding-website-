import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatCurrencyInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWeddingDateParts(dateInput: Date | string) {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const valid = !Number.isNaN(date.getTime());
  const d = valid ? date : new Date("2027-02-14T11:00:00+05:30");

  return {
    date: d,
    dayOfWeek: d.toLocaleDateString("en-IN", { weekday: "long" }),
    dayNumber: d.getDate(),
    monthName: d.toLocaleDateString("en-IN", { month: "long" }),
    year: d.getFullYear(),
    fullFormatted: d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    shortFormatted: d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  };
}

export function buildIcsContent(opts: {
  title: string;
  description: string;
  location: string;
  startDate: Date;
  durationHours?: number;
}): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const toIcsDate = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
      d.getUTCHours()
    )}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

  const endDate = new Date(
    opts.startDate.getTime() + (opts.durationHours ?? 4) * 60 * 60 * 1000
  );

  const escape = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vivaah Studio//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    `DTSTART:${toIcsDate(opts.startDate)}`,
    `DTEND:${toIcsDate(endDate)}`,
    `SUMMARY:${escape(opts.title)}`,
    `DESCRIPTION:${escape(opts.description)}`,
    `LOCATION:${escape(opts.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function buildGoogleCalendarUrl(opts: {
  title: string;
  description: string;
  location: string;
  startDate: Date;
  durationHours?: number;
}): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
      d.getUTCHours()
    )}${pad(d.getUTCMinutes())}00Z`;
  const endDate = new Date(
    opts.startDate.getTime() + (opts.durationHours ?? 4) * 60 * 60 * 1000
  );
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    dates: `${fmt(opts.startDate)}/${fmt(endDate)}`,
    details: opts.description,
    location: opts.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildWhatsAppShareUrl(opts: {
  message: string;
  phone?: string | null;
}): string {
  const cleanPhone = opts.phone ? opts.phone.replace(/[^\d]/g, "") : "";
  const encoded = encodeURIComponent(opts.message);
  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function buildGoogleMapsDirectionsUrl(opts: {
  rawUrl?: string | null;
  venueName?: string | null;
  address?: string | null;
  city?: string | null;
}): string {
  const trimmed = (opts.rawUrl || "").trim();
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^www\.|maps\.google|goo\.gl|google\.com\/maps/i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmed)}`;
  }
  const query = [opts.venueName, opts.address, opts.city]
    .map((s) => (s || "").trim())
    .filter(Boolean)
    .join(", ");
  if (!query) return "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}
