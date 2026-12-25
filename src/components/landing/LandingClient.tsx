"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MailOpen,
  Music2,
  Timer,
  CalendarHeart,
  MapPin,
  CheckCircle2,
  Images,
  Share2,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Check,
  Menu,
  X,
} from "lucide-react";
import { OrnamentalDivider } from "@/components/invitation/FloralMotifs";

export interface LandingTemplate {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  previewImage: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
}

export interface LandingPlan {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceInr: number;
  billingLabel: string;
  features: string[];
  isPopular: boolean;
}

const PREVIEW_SLUG_BY_TEMPLATE: Record<string, string> = {
  "royal-lavender": "mira-and-ishaan",
  "elegant-sage": "kavya-and-rohan",
  "luxury-peach": "ananya-and-aarav",
};

const FEATURES = [
  {
    icon: MailOpen,
    title: "Animated Envelope Opening",
    desc: "Guests tap a wax-sealed envelope that unfolds in 3D and parts royal curtains to reveal your names.",
  },
  {
    icon: Music2,
    title: "Background Music",
    desc: "Choose serene built-in royalty-free melodies or upload your own permitted MP3 soundtrack.",
  },
  {
    icon: Timer,
    title: "Live Wedding Countdown",
    desc: "Automatic real-time countdown showing days, hours, minutes, and seconds right to your muhurtham.",
  },
  {
    icon: CalendarHeart,
    title: "Multiple Wedding Events",
    desc: "Add Haldi, Mehendi, Sangeet, Ceremony, and Reception — reorder or edit anytime with ease.",
  },
  {
    icon: MapPin,
    title: "Google Maps Locations",
    desc: "Give every event its own venue card, embedded map preview, and one-tap Get Directions link.",
  },
  {
    icon: CheckCircle2,
    title: "Guest RSVP System",
    desc: "Collect attendance, party sizes, dietary notes, and heartfelt blessings right in your dashboard.",
  },
  {
    icon: Images,
    title: "Photo Gallery & Lightbox",
    desc: "Upload pre-wedding portraits in a crisp responsive grid with smooth click-to-expand viewing.",
  },
  {
    icon: Share2,
    title: "WhatsApp & Guest Links",
    desc: "Generate unique invitation URLs with personalized greetings and share effortlessly via WhatsApp.",
  },
];

export function LandingClient({
  templates,
  plans: _plans,
  isLoggedIn,
  userRole: _userRole,
}: {
  templates: LandingTemplate[];
  plans: LandingPlan[];
  isLoggedIn: boolean;
  userRole?: string;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(0);
  void _plans;
  void _userRole;

  return (
    <div className="min-h-screen bg-[#FCF9F5] text-[#2B2129] overflow-x-clip">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-[#FCF9F5]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-700 text-gold-200 font-serif text-lg font-semibold shadow-sm">
              V
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-lavender-900">
              Vivaah <span className="font-normal text-gold-600">Studio</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600">
            <a href="#templates" className="hover:text-lavender-700 transition">
              Templates
            </a>
            <a href="#features" className="hover:text-lavender-700 transition">
              Features
            </a>
            <a href="#previews" className="hover:text-lavender-700 transition">
              Live Previews
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-lavender-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-lavender-900 transition"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-xs font-semibold text-stone-700 hover:text-lavender-700 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-lavender-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-lavender-900 transition"
                >
                  Create Your Invitation
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden rounded-lg p-2 text-stone-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-stone-200 bg-white px-5 py-4 md:hidden space-y-3">
            <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-stone-700">Templates</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-stone-700">Features</a>
            <a href="#previews" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-stone-700">Live Previews</a>
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/login" className="rounded-full border border-stone-300 py-2.5 text-center text-xs font-semibold">Sign In</Link>
              <Link href="/register" className="rounded-full bg-lavender-700 py-2.5 text-center text-xs font-semibold text-white">Create Your Invitation</Link>
            </div>
          </div>
        )}
      </header>

      {/* SECTION 1: HERO */}
      <section className="relative paper-texture">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-lavender-200/40 blur-3xl" />
        <div className="pointer-events-none absolute top-20 right-0 h-96 w-96 rounded-full bg-peach-200/40 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/70 bg-white/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-gold-500" />
                Modern Indian Wedding Invitations
              </span>

              <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.1] tracking-tight text-lavender-900">
                Your Wedding. Your Story.{" "}
                <span className="font-script font-normal text-5xl sm:text-6xl lg:text-[74px] text-gold-600 block mt-1">
                  Your Beautiful Invitation.
                </span>
              </h1>

              <p className="mx-auto lg:mx-0 mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-stone-600">
                Craft an unforgettable digital wedding invitation with an animated wax-seal
                envelope opening, music, live countdown, multi-event itinerary, Google Maps,
                RSVP tracking, and one-tap WhatsApp sharing.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <a
                  href="#templates"
                  className="inline-flex items-center gap-2 rounded-full border border-lavender-700/30 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-lavender-900 shadow-sm transition hover:border-lavender-700 hover:shadow-md"
                >
                  Explore Templates
                </a>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-lavender-900/20 transition hover:bg-lavender-900"
                >
                  Create Your Invitation
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-stone-500">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-sage-500" /> Ready in 15 minutes
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-sage-500" /> Mobile-first perfection
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-sage-500" /> Unlimited edits
                </span>
              </div>
            </motion.div>
          </div>

          {/* Animated Phone Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15 }}
              className="relative w-full max-w-[330px]"
            >
              <div className="relative rounded-[2.6rem] border-[8px] border-stone-900 bg-white p-2 shadow-2xl">
                <div className="mx-auto mb-2 h-4 w-24 rounded-full bg-stone-900" />
                <div className="relative overflow-hidden rounded-[2rem] bg-lavender-50 aspect-[9/15.5] flex flex-col justify-between p-5 text-center">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-600">
                      You Are Invited
                    </p>
                    <p className="mt-1 font-script text-4xl text-lavender-700 leading-tight">
                      Mira &amp; Ishaan
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500 mt-1">
                      14 February 2027 · Udaipur
                    </p>
                  </div>

                  <div className="relative mx-auto my-3 h-52 w-40 overflow-hidden rounded-t-full border-4 border-white shadow-lg">
                    <img
                      src="/images/couple-hero.png"
                      alt="Mira and Ishaan Wedding Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/90 p-2.5 shadow-sm border border-lavender-200/70">
                      <div>
                        <p className="font-display text-base font-semibold text-lavender-700">51</p>
                        <p className="text-[9px] uppercase tracking-wider text-stone-500">Days</p>
                      </div>
                      <div>
                        <p className="font-display text-base font-semibold text-lavender-700">14</p>
                        <p className="text-[9px] uppercase tracking-wider text-stone-500">Hours</p>
                      </div>
                      <div>
                        <p className="font-display text-base font-semibold text-lavender-700">28</p>
                        <p className="text-[9px] uppercase tracking-wider text-stone-500">Mins</p>
                      </div>
                    </div>
                    <Link
                      href="/invite/mira-and-ishaan"
                      className="block rounded-full bg-lavender-700 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white shadow-md hover:bg-lavender-900 transition"
                    >
                      Open Envelope Demo
                    </Link>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <div className="animate-float absolute -left-6 bottom-20 rounded-2xl border border-gold-200 bg-white px-4 py-2.5 shadow-lg hidden sm:flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-stone-800">RSVP Confirmed</p>
                  <p className="text-[10px] text-stone-500">Sharma Family · 4 Guests</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-600">
            Simple &amp; Effortless
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-lavender-900">
            How It Works
          </h2>
          <OrnamentalDivider accent="#C8A252" primary="#4A2C5E" className="my-5" />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Choose a Design",
              desc: "Browse our luxury Indian wedding themes — Royal Lavender Floral, Elegant Sage Green, or Luxury Peach & Gold.",
            },
            {
              step: "02",
              title: "Customize Your Invitation",
              desc: "Use your personal dashboard to add couple details, dates, events, venues, music, photos, colors, and fonts.",
            },
            {
              step: "03",
              title: "Share With Loved Ones",
              desc: "Publish your unique URL, generate personalized family links, share via WhatsApp, and track RSVPs live.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-stone-200/80 bg-white p-8 shadow-sm transition hover:shadow-md"
            >
              <span className="font-display text-4xl font-semibold text-gold-400">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-2xl font-medium text-lavender-900">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: TEMPLATE GALLERY */}
      <section id="templates" className="bg-white py-20 border-y border-stone-200/70">
        <div className="mx-auto max-w-7xl px-5">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-600">
              Signature Collection
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-lavender-900">
              Luxury Invitation Templates
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600">
              Switch templates anytime from your dashboard without losing a single detail.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {templates.map((tpl) => {
              const demoSlug = PREVIEW_SLUG_BY_TEMPLATE[tpl.slug] || "mira-and-ishaan";
              return (
                <article
                  key={tpl.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-[#FCF9F5] shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-72 overflow-hidden" style={{ backgroundColor: tpl.bgColor }}>
                    <img
                      src={tpl.previewImage}
                      alt={tpl.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-5 w-5 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: tpl.primaryColor }}
                        />
                        <span
                          className="h-5 w-5 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: tpl.accentColor }}
                        />
                        <span
                          className="h-5 w-5 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: tpl.bgColor }}
                        />
                      </div>
                      <Link
                        href={`/invite/${demoSlug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-stone-800 shadow hover:bg-white"
                      >
                        Live Preview
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-medium text-lavender-900">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gold-600">
                      {tpl.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      {tpl.description}
                    </p>
                    <div className="mt-auto pt-6">
                      <Link
                        href={`/register?template=${tpl.slug}`}
                        className="block w-full rounded-full py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-sm transition hover:opacity-90"
                        style={{ backgroundColor: tpl.primaryColor }}
                      >
                        Use This Template
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-600">
            Crafted For Celebration
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-lavender-900">
            Everything Your Wedding Deserves
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm transition hover:border-gold-300 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender-50 text-lavender-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-lavender-900">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: LIVE PREVIEWS */}
      <section id="previews" className="bg-lavender-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
                Experience It Live
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
                Real Interactive Invitations
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {templates.map((tpl, i) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setActivePreview(i)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    activePreview === i
                      ? "bg-gold-400 text-lavender-900"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>

          {templates[activePreview] && (() => {
            const tpl = templates[activePreview];
            const demoSlug = PREVIEW_SLUG_BY_TEMPLATE[tpl.slug] || "mira-and-ishaan";
            return (
              <div className="mt-10 grid items-center gap-8 rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-10 lg:grid-cols-2 backdrop-blur-sm">
                <div className="overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl">
                  <img
                    src={tpl.previewImage}
                    alt={tpl.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-gold-400/20 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold-200">
                    Live Demo · /invite/{demoSlug}
                  </span>
                  <h3 className="mt-4 font-display text-3xl sm:text-4xl">{tpl.name}</h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/80">
                    {tpl.description}
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href={`/invite/${demoSlug}`}
                      target="_blank"
                      className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-lavender-900 shadow-lg hover:bg-gold-300 transition"
                    >
                      Open Envelope Demo
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/register?template=${tpl.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition"
                    >
                      Start With This Design
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* PERSONAL CTA */}
      <section className="mx-auto max-w-4xl px-5 py-20 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-10 sm:p-14 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-600">
            Personal Wedding Website
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-lavender-900">
            Ready to Personalize Your Invitation?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-stone-600">
            Create your account in one click to edit names, dates, events, photos, music,
            and share your personal wedding link with family and friends.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-lavender-900/20 transition hover:bg-lavender-900"
            >
              Create Your Invitation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-lavender-700/30 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-lavender-900 shadow-sm transition hover:border-lavender-700 hover:shadow-md"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-[#F5EFE6] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 sm:flex-row">
          <div>
            <p className="font-display text-xl font-semibold text-lavender-900">
              Vivaah <span className="font-normal text-gold-600">Studio</span>
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Personal Digital Wedding Invitation
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-stone-600">
            <a href="#templates" className="hover:text-lavender-700">Templates</a>
            <a href="#features" className="hover:text-lavender-700">Features</a>
            <a href="#previews" className="hover:text-lavender-700">Live Previews</a>
            <Link href="/register" className="hover:text-lavender-700">Create Invitation</Link>
          </div>
          <p className="text-xs text-stone-500">© {new Date().getFullYear()} Vivaah Studio</p>
        </div>
      </footer>
    </div>
  );
}
