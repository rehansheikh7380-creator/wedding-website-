"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  Clock,
  Share2,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  ExternalLink,
  Download,
  Sparkles,
  Send,
} from "lucide-react";
import { resolveTheme, fontFamilyCss } from "@/lib/templates";
import {
  buildGoogleCalendarUrl,
  buildGoogleMapsDirectionsUrl,
  buildIcsContent,
  buildWhatsAppShareUrl,
  formatWeddingDateParts,
} from "@/lib/utils";
import { EnvelopeExperience } from "./EnvelopeExperience";
import { FloralCorner, OrnamentalDivider } from "./FloralMotifs";
import { CountdownTimer } from "./CountdownTimer";
import { MusicPlayer } from "./MusicPlayer";

export interface PublicInvitationData {
  id: string;
  slug: string;
  brideName: string;
  groomName: string;
  brideParents: string;
  groomParents: string;
  heroTitle: string;
  welcomeMessage: string;
  familyMessage: string;
  storyText: string;
  weddingDate: string;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  googleMapsUrl: string;
  mapEmbedUrl: string;
  heroImage: string;
  backgroundImage: string;
  musicTitle: string;
  musicUrl: string;
  musicEnabled: boolean;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
  bgColor?: string | null;
  textColor?: string | null;
  headingFont: string;
  scriptFont: string;
  bodyFont: string;
  allowPlusOnes: boolean;
  maxGuestsPerRsvp: number;
  template: {
    slug: string;
    name: string;
  };
  events: Array<{
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime?: string | null;
    venueName: string;
    address: string;
    description: string;
    imageUrl?: string | null;
    mapsUrl?: string | null;
    dressCode?: string | null;
  }>;
  media: Array<{
    id: string;
    url: string;
    caption?: string | null;
  }>;
}

interface WeddingInvitationViewProps {
  invitation: PublicInvitationData;
  guestGreeting?: string | null;
  guestName?: string | null;
  guestToken?: string | null;
  skipEnvelope?: boolean;
}

export function WeddingInvitationView({
  invitation,
  guestGreeting,
  guestName,
  guestToken,
  skipEnvelope = false,
}: WeddingInvitationViewProps) {
  const theme = useMemo(
    () =>
      resolveTheme(invitation.template.slug, {
        primaryColor: invitation.primaryColor,
        secondaryColor: invitation.secondaryColor,
        accentColor: invitation.accentColor,
        bgColor: invitation.bgColor,
        textColor: invitation.textColor,
      }),
    [invitation]
  );

  const dateParts = useMemo(
    () => formatWeddingDateParts(invitation.weddingDate),
    [invitation.weddingDate]
  );

  const [envelopeOpened, setEnvelopeOpened] = useState(skipEnvelope);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName || "");
  const [rsvpPhone, setRsvpPhone] = useState("");
  const [rsvpAttendance, setRsvpAttendance] = useState<"ATTENDING" | "DECLINED" | "MAYBE">(
    "ATTENDING"
  );
  const [rsvpDietary, setRsvpDietary] = useState("");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState("");

  const headingStyle = { fontFamily: fontFamilyCss(invitation.headingFont) };
  const scriptStyle = { fontFamily: fontFamilyCss(invitation.scriptFont) };
  const bodyStyle = { fontFamily: fontFamilyCss(invitation.bodyFont) };

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invite/${invitation.slug}`;

  const shareMessage = `With love and joy, you are warmly invited to the wedding of ${invitation.brideName} & ${invitation.groomName} on ${dateParts.shortFormatted}. Open your digital invitation here: ${shareUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${invitation.brideName} & ${invitation.groomName} — Wedding Invitation`,
          text: shareMessage,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    handleCopyLink();
  };

  const handleDownloadIcs = () => {
    const ics = buildIcsContent({
      title: `${invitation.brideName} & ${invitation.groomName} Wedding`,
      description: invitation.welcomeMessage,
      location: `${invitation.venueName}${invitation.venueAddress ? `, ${invitation.venueAddress}` : ""}`,
      startDate: dateParts.date,
      durationHours: 4,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invitation.slug}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const googleCalUrl = buildGoogleCalendarUrl({
    title: `${invitation.brideName} & ${invitation.groomName} Wedding`,
    description: invitation.welcomeMessage,
    location: `${invitation.venueName}${invitation.venueAddress ? `, ${invitation.venueAddress}` : ""}`,
    startDate: dateParts.date,
    durationHours: 4,
  });

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError("");
    setRsvpSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId: invitation.id,
          guestToken: guestToken || undefined,
          guestName: rsvpName,
          phone: rsvpPhone,
          attendance: rsvpAttendance,
          partySize: 1,
          dietaryNote: rsvpDietary,
          message: rsvpMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setRsvpError(json.error || "Could not submit RSVP");
      } else {
        setRsvpDone(true);
      }
    } catch {
      setRsvpError("Network error. Please try again.");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  return (
    <div
      className="relative min-h-screen overflow-x-clip paper-texture"
      style={{
        backgroundColor: theme.bgColor,
        color: theme.textColor,
        ...bodyStyle,
      }}
    >
      {/* Envelope & Curtain Opening */}
      {!skipEnvelope && (
        <EnvelopeExperience
          theme={theme}
          brideName={invitation.brideName}
          groomName={invitation.groomName}
          heroTitle={invitation.heroTitle}
          guestGreeting={guestGreeting}
          scriptFont={invitation.scriptFont}
          onOpened={() => setEnvelopeOpened(true)}
        />
      )}

      {/* Floating Music Player */}
      {invitation.musicEnabled && invitation.musicUrl && (
        <MusicPlayer
          musicUrl={invitation.musicUrl}
          musicTitle={invitation.musicTitle}
          accentColor={theme.accentColor}
          primaryColor={theme.primaryColor}
          autoPlaySignal={envelopeOpened && !skipEnvelope}
        />
      )}

      {/* Decorative top corner florals */}
      <FloralCorner
        primary={theme.floralPrimary}
        secondary={theme.floralSecondary}
        leaf={theme.floralLeaf}
        accent={theme.accentColor}
        className="pointer-events-none absolute left-0 top-0 h-40 w-40 sm:h-64 sm:w-64 opacity-80"
      />
      <FloralCorner
        primary={theme.floralPrimary}
        secondary={theme.floralSecondary}
        leaf={theme.floralLeaf}
        accent={theme.accentColor}
        className="pointer-events-none absolute right-0 top-0 h-40 w-40 sm:h-64 sm:w-64 -scale-x-100 opacity-80"
      />

      {/* SECTION 1: HERO / BRIDE & GROOM */}
      <section className="relative mx-auto max-w-4xl px-5 pt-20 pb-16 sm:pt-28 sm:pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={envelopeOpened ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {guestGreeting && (
            <div
              className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide bg-white/80 backdrop-blur-sm"
              style={{ borderColor: theme.borderColor, color: theme.primaryColor }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
              {guestGreeting}
            </div>
          )}

          <p
            className="text-xs sm:text-sm font-semibold uppercase tracking-[0.32em]"
            style={{ color: theme.accentColor }}
          >
            {invitation.heroTitle}
          </p>

          <h1
            className="mt-4 text-5xl sm:text-7xl lg:text-[82px] leading-[1.08]"
            style={{ ...scriptStyle, color: theme.primaryColor }}
          >
            {invitation.brideName.split(" ")[0]}
            <span
              className="mx-3 sm:mx-4 text-3xl sm:text-5xl align-middle"
              style={{ color: theme.accentColor }}
            >
              &amp;
            </span>
            {invitation.groomName.split(" ")[0]}
          </h1>

          <p
            className="mt-3 text-xs sm:text-sm uppercase tracking-[0.26em] font-medium"
            style={{ color: theme.mutedColor }}
          >
            {dateParts.fullFormatted}
          </p>

          <OrnamentalDivider
            accent={theme.accentColor}
            primary={theme.primaryColor}
            className="my-7"
          />

          {/* Framed Couple Hero Portrait */}
          {invitation.heroImage && (
            <div className="relative mx-auto mt-8 max-w-sm sm:max-w-md">
              <div
                className="absolute -inset-2.5 rounded-[2rem] border opacity-70"
                style={{ borderColor: theme.accentColor }}
              />
              <div
                className="relative overflow-hidden rounded-[1.6rem] shadow-2xl border-4 border-white aspect-[3/4]"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <img
                  src={invitation.heroImage}
                  alt={`${invitation.brideName} and ${invitation.groomName}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Full names & parents */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 max-w-2xl mx-auto">
            <div
              className="rounded-2xl border bg-white/75 px-5 py-4 backdrop-blur-sm"
              style={{ borderColor: theme.borderColor }}
            >
              <p className="text-xl sm:text-2xl font-medium" style={{ ...headingStyle, color: theme.primaryColor }}>
                {invitation.brideName}
              </p>
              {invitation.brideParents && (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.mutedColor }}>
                  {invitation.brideParents}
                </p>
              )}
            </div>
            <div
              className="rounded-2xl border bg-white/75 px-5 py-4 backdrop-blur-sm"
              style={{ borderColor: theme.borderColor }}
            >
              <p className="text-xl sm:text-2xl font-medium" style={{ ...headingStyle, color: theme.primaryColor }}>
                {invitation.groomName}
              </p>
              {invitation.groomParents && (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.mutedColor }}>
                  {invitation.groomParents}
                </p>
              )}
            </div>
          </div>

          <p
            className="mx-auto mt-8 max-w-xl text-base sm:text-lg leading-relaxed"
            style={{ color: theme.textColor }}
          >
            &ldquo;{invitation.welcomeMessage}&rdquo;
          </p>
          {invitation.familyMessage && (
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed" style={{ color: theme.mutedColor }}>
              {invitation.familyMessage}
            </p>
          )}
        </motion.div>
      </section>

      {/* Optional Love Story */}
      {invitation.storyText && (
        <section className="mx-auto max-w-3xl px-5 py-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="relative rounded-3xl border bg-white/85 px-6 py-10 sm:px-12 text-center shadow-sm"
            style={{ borderColor: theme.borderColor }}
          >
            <Heart
              className="mx-auto h-5 w-5"
              style={{ color: theme.accentColor }}
              fill={theme.accentColor}
            />
            <h2
              className="mt-3 text-3xl sm:text-4xl"
              style={{ ...headingStyle, color: theme.primaryColor }}
            >
              Our Story
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed" style={{ color: theme.mutedColor }}>
              {invitation.storyText}
            </p>
          </motion.div>
        </section>
      )}

      {/* SECTION 2: SAVE THE DATE & COUNTDOWN */}
      <section className="mx-auto max-w-4xl px-5 py-14 sm:py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-[0.3em]"
            style={{ color: theme.accentColor }}
          >
            Save The Date
          </p>
          <h2
            className="mt-2 text-3xl sm:text-5xl"
            style={{ ...headingStyle, color: theme.primaryColor }}
          >
            Counting Down to Forever
          </h2>

          {/* Luxury Calendar Card */}
          <div
            className="mx-auto mt-8 max-w-xs overflow-hidden rounded-3xl border bg-white shadow-lg"
            style={{ borderColor: theme.borderColor }}
          >
            <div
              className="px-6 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {dateParts.monthName} {dateParts.year}
            </div>
            <div className="px-6 py-6">
              <p
                className="text-xs uppercase tracking-[0.25em] font-medium"
                style={{ color: theme.accentColor }}
              >
                {dateParts.dayOfWeek}
              </p>
              <p
                className="mt-1 font-display text-6xl font-semibold leading-none"
                style={{ color: theme.primaryColor }}
              >
                {dateParts.dayNumber}
              </p>
              {invitation.venueCity && (
                <p className="mt-3 text-xs font-medium" style={{ color: theme.mutedColor }}>
                  {invitation.venueCity}
                </p>
              )}
            </div>
          </div>

          {/* Real-time Countdown */}
          <div className="mt-10">
            <CountdownTimer
              targetDate={invitation.weddingDate}
              primaryColor={theme.primaryColor}
              accentColor={theme.accentColor}
              mutedColor={theme.mutedColor}
              borderColor={theme.borderColor}
            />
          </div>

          {/* Add to Calendar Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:opacity-95"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Download className="h-3.5 w-3.5" />
              Save to Calendar (.ics)
            </button>
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:shadow-sm"
              style={{ borderColor: theme.borderColor, color: theme.primaryColor }}
            >
              <Calendar className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
              Google Calendar
            </a>
          </div>
        </motion.div>
      </section>

      {/* SECTION 3: WEDDING EVENTS */}
      {invitation.events.length > 0 && (
        <section className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
          <div className="text-center">
            <p
              className="text-xs font-semibold uppercase tracking-[0.3em]"
              style={{ color: theme.accentColor }}
            >
              Celebration Itinerary
            </p>
            <h2
              className="mt-2 text-3xl sm:text-5xl"
              style={{ ...headingStyle, color: theme.primaryColor }}
            >
              Wedding Events
            </h2>
            <OrnamentalDivider
              accent={theme.accentColor}
              primary={theme.primaryColor}
              className="my-6"
            />
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {invitation.events.map((ev, index) => (
              <motion.article
                key={ev.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.06 }}
                className="flex flex-col overflow-hidden rounded-3xl border bg-white/95 shadow-sm transition hover:shadow-md"
                style={{ borderColor: theme.borderColor }}
              >
                {ev.imageUrl && (
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className="text-2xl font-medium"
                      style={{ ...headingStyle, color: theme.primaryColor }}
                    >
                      {ev.title}
                    </h3>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                      style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
                    >
                      0{index + 1}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-sm" style={{ color: theme.mutedColor }}>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accentColor }} />
                      {ev.date}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accentColor }} />
                      {ev.startTime}
                      {ev.endTime ? ` — ${ev.endTime}` : ""}
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: theme.accentColor }} />
                      <span>
                        <strong className="font-medium" style={{ color: theme.textColor }}>
                          {ev.venueName}
                        </strong>
                        {ev.address ? `, ${ev.address}` : ""}
                      </span>
                    </p>
                  </div>

                  {ev.description && (
                    <p className="mt-4 text-sm leading-relaxed" style={{ color: theme.mutedColor }}>
                      {ev.description}
                    </p>
                  )}

                  {ev.dressCode && (
                    <p
                      className="mt-4 inline-block self-start rounded-full border px-3 py-1 text-[11px] font-medium"
                      style={{ borderColor: theme.borderColor, color: theme.primaryColor }}
                    >
                      Dress Code: {ev.dressCode}
                    </p>
                  )}

                  {(() => {
                    const eventDirectionsUrl = buildGoogleMapsDirectionsUrl({
                      rawUrl: ev.mapsUrl,
                      venueName: ev.venueName,
                      address: ev.address || invitation.venueAddress,
                      city: invitation.venueCity,
                    });
                    if (!eventDirectionsUrl) return null;
                    return (
                      <div className="mt-auto pt-5">
                        <a
                          href={eventDirectionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-80"
                          style={{ color: theme.primaryColor }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
                          View Directions
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: VENUE & MAP */}
      {(invitation.venueName || invitation.venueAddress) && (
        <section className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
          <div
            className="overflow-hidden rounded-3xl border bg-white shadow-lg"
            style={{ borderColor: theme.borderColor }}
          >
            <div className="grid md:grid-cols-2">
              <div className="p-7 sm:p-10 flex flex-col justify-center">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.28em]"
                  style={{ color: theme.accentColor }}
                >
                  The Venue
                </p>
                <h2
                  className="mt-2 text-3xl sm:text-4xl"
                  style={{ ...headingStyle, color: theme.primaryColor }}
                >
                  {invitation.venueName || "Wedding Venue"}
                </h2>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.mutedColor }}>
                  {invitation.venueAddress}
                  {invitation.venueCity && !invitation.venueAddress.includes(invitation.venueCity)
                    ? `, ${invitation.venueCity}`
                    : ""}
                </p>
                {(() => {
                  const mainDirectionsUrl = buildGoogleMapsDirectionsUrl({
                    rawUrl: invitation.googleMapsUrl,
                    venueName: invitation.venueName,
                    address: invitation.venueAddress,
                    city: invitation.venueCity,
                  });
                  if (!mainDirectionsUrl) return null;
                  return (
                    <div className="mt-6">
                      <a
                        href={mainDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:opacity-95"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        <MapPin className="h-4 w-4" />
                        Get Directions
                      </a>
                    </div>
                  );
                })()}
              </div>
              <div className="relative min-h-[260px] bg-stone-100">
                {invitation.mapEmbedUrl ? (
                  <iframe
                    src={invitation.mapEmbedUrl}
                    title={`Map for ${invitation.venueName}`}
                    className="h-full w-full min-h-[260px] border-0"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center">
                    <MapPin className="h-8 w-8" style={{ color: theme.accentColor }} />
                    <p className="mt-2 text-sm font-medium" style={{ color: theme.primaryColor }}>
                      {invitation.venueName}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: theme.mutedColor }}>
                      {invitation.venueCity}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: PHOTO GALLERY */}
      {invitation.media.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 py-14 sm:py-20">
          <div className="text-center">
            <p
              className="text-xs font-semibold uppercase tracking-[0.3em]"
              style={{ color: theme.accentColor }}
            >
              Cherished Moments
            </p>
            <h2
              className="mt-2 text-3xl sm:text-5xl"
              style={{ ...headingStyle, color: theme.primaryColor }}
            >
              Photo Gallery
            </h2>
            <OrnamentalDivider
              accent={theme.accentColor}
              primary={theme.primaryColor}
              className="my-6"
            />
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {invitation.media.map((photo, i) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(i)}
                className="group relative overflow-hidden rounded-2xl border bg-white aspect-[4/5] shadow-sm focus:outline-none"
                style={{ borderColor: theme.borderColor }}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || `Wedding photo ${i + 1}`}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition group-hover:opacity-100 flex items-end p-3">
                  {photo.caption && (
                    <span className="text-left text-xs text-white leading-snug">
                      {photo.caption}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 6: RSVP */}
      <section className="mx-auto max-w-2xl px-5 py-14 sm:py-20">
        <div
          className="relative overflow-hidden rounded-3xl border bg-white p-7 sm:p-11 shadow-lg"
          style={{ borderColor: theme.borderColor }}
        >
          <div className="text-center">
            <p
              className="text-xs font-semibold uppercase tracking-[0.3em]"
              style={{ color: theme.accentColor }}
            >
              Kindly Respond
            </p>
            <h2
              className="mt-2 text-3xl sm:text-4xl"
              style={{ ...headingStyle, color: theme.primaryColor }}
            >
              RSVP
            </h2>
            <p className="mt-2 text-sm" style={{ color: theme.mutedColor }}>
              Please let us know if you will be joining our celebration.
            </p>
          </div>

          {rsvpDone ? (
            <div className="mt-8 rounded-2xl border p-6 text-center" style={{ borderColor: theme.borderColor, backgroundColor: theme.bgColor }}>
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-2xl" style={{ ...headingStyle, color: theme.primaryColor }}>
                Thank You, {rsvpName}!
              </h3>
              <p className="mt-1.5 text-sm" style={{ color: theme.mutedColor }}>
                {rsvpAttendance === "ATTENDING"
                  ? "We have received your confirmation and cannot wait to celebrate together."
                  : rsvpAttendance === "MAYBE"
                  ? "Thank you for letting us know! We hope to see you there."
                  : "We will miss you deeply and appreciate your warm wishes."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="mt-8 space-y-4">
              {rsvpError && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">
                  {rsvpError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: theme.mutedColor }}>
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Full name or family name"
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: theme.borderColor }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: theme.mutedColor }}>
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={rsvpPhone}
                  onChange={(e) => setRsvpPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: theme.borderColor }}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider" style={{ color: theme.mutedColor }}>
                  Will you attend?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { value: "ATTENDING" as const, label: "Joyfully Accept" },
                    { value: "MAYBE" as const, label: "Maybe" },
                    { value: "DECLINED" as const, label: "Regretfully Decline" },
                  ].map((opt) => {
                    const active = rsvpAttendance === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRsvpAttendance(opt.value)}
                        className="rounded-xl border px-3 py-3 sm:py-2.5 text-xs font-semibold transition"
                        style={{
                          borderColor: active ? theme.primaryColor : theme.borderColor,
                          backgroundColor: active ? theme.primaryColor : "#FFFFFF",
                          color: active ? "#FFFFFF" : theme.textColor,
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: theme.mutedColor }}>
                  Dietary Preferences (Optional)
                </label>
                <input
                  type="text"
                  value={rsvpDietary}
                  onChange={(e) => setRsvpDietary(e.target.value)}
                  placeholder="Vegetarian, Jain, Gluten-free..."
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: theme.borderColor }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: theme.mutedColor }}>
                  Wishes &amp; Blessings (Optional)
                </label>
                <textarea
                  rows={3}
                  value={rsvpMessage}
                  onChange={(e) => setRsvpMessage(e.target.value)}
                  placeholder="Write a note for the bride & groom..."
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: theme.borderColor }}
                />
              </div>

              <button
                type="submit"
                disabled={rsvpSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <Send className="h-3.5 w-3.5" />
                {rsvpSubmitting ? "Sending..." : "Confirm RSVP"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* SECTION 7: SHARE INVITATION */}
      <section className="mx-auto max-w-3xl px-5 pb-20 text-center">
        <OrnamentalDivider
          accent={theme.accentColor}
          primary={theme.primaryColor}
          className="mb-8"
        />
        <p className="text-xs font-semibold uppercase tracking-[0.28em]" style={{ color: theme.accentColor }}>
          Spread The Joy
        </p>
        <h3 className="mt-2 text-2xl sm:text-3xl" style={{ ...headingStyle, color: theme.primaryColor }}>
          Share This Invitation
        </h3>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppShareUrl({ message: shareMessage })}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:opacity-95"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share on WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 rounded-full border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:shadow-sm"
            style={{ borderColor: theme.borderColor, color: theme.primaryColor }}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Link Copied" : "Copy Link"}
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-2 rounded-full border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:shadow-sm"
            style={{ borderColor: theme.borderColor, color: theme.primaryColor }}
          >
            <Share2 className="h-3.5 w-3.5" />
            More Options
          </button>
        </div>

        <footer className="mt-14 text-center">
          <p className="text-3xl" style={{ ...scriptStyle, color: theme.primaryColor }}>
            {invitation.brideName.split(" ")[0]} &amp; {invitation.groomName.split(" ")[0]}
          </p>
          <p className="mt-2 text-xs" style={{ color: theme.mutedColor }}>
            Crafted with love on{" "}
            <a href="/" className="underline underline-offset-4 hover:opacity-80">
              Vivaah Studio
            </a>
          </p>
        </footer>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && invitation.media[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-4 top-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Close gallery"
            >
              <X className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  (lightboxIdx - 1 + invitation.media.length) % invitation.media.length
                );
              }}
              className="absolute left-3 sm:left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <div className="max-h-[85vh] max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={invitation.media[lightboxIdx].url}
                alt={invitation.media[lightboxIdx].caption || "Wedding photo"}
                className="mx-auto max-h-[75vh] rounded-xl object-contain"
              />
              {invitation.media[lightboxIdx].caption && (
                <p className="mt-3 text-sm text-white/90">
                  {invitation.media[lightboxIdx].caption}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % invitation.media.length);
              }}
              className="absolute right-3 sm:right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
