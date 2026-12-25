"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Heart,
  Calendar,
  MapPin,
  Music2,
  Images,
  Palette,
  Type,
  Users,
  CheckCircle2,
  Eye,
  ExternalLink,
  LogOut,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Copy,
  Check,
  Share2,
  Save,
  Sparkles,
  FileSpreadsheet,
  Globe,
} from "lucide-react";
import {
  BODY_FONTS,
  HEADING_FONTS,
  PERMITTED_MUSIC_PRESETS,
  SCRIPT_FONTS,
  TEMPLATE_THEMES,
} from "@/lib/templates";
import { buildWhatsAppShareUrl, formatWeddingDateParts } from "@/lib/utils";
import { encodeSharePayload } from "@/lib/share-payload";
import { WeddingInvitationView, type PublicInvitationData } from "@/components/invitation/WeddingInvitationView";

export interface DashboardEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string | null;
  venueName: string;
  address: string;
  description: string;
  imageUrl: string | null;
  mapsUrl: string | null;
  dressCode: string | null;
  sortOrder: number;
}

export interface DashboardGuest {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  inviteToken: string;
  groupLabel: string | null;
  greeting: string | null;
  status: string;
  maxPartySize: number;
  visitCount: number;
}

export interface DashboardRsvp {
  id: string;
  guestName: string;
  phone: string | null;
  email: string | null;
  attendance: string;
  partySize: number;
  message: string | null;
  dietaryNote: string | null;
  createdAt: string;
}

export interface DashboardMedia {
  id: string;
  url: string;
  caption: string | null;
  sortOrder: number;
}

export interface DashboardInvitation {
  id: string;
  slug: string;
  isPublished: boolean;
  isActive: boolean;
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
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  bgColor: string | null;
  textColor: string | null;
  headingFont: string;
  scriptFont: string;
  bodyFont: string;
  allowPlusOnes: boolean;
  maxGuestsPerRsvp: number;
  visitCount: number;
  template: {
    id: string;
    slug: string;
    name: string;
  };
  events: DashboardEvent[];
  guests: DashboardGuest[];
  rsvps: DashboardRsvp[];
  media: DashboardMedia[];
}

type TabKey =
  | "overview"
  | "couple"
  | "date"
  | "events"
  | "venue"
  | "music"
  | "gallery"
  | "theme"
  | "fonts"
  | "guests"
  | "rsvps"
  | "preview";

const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "couple", label: "Bride & Groom", icon: Heart },
  { key: "date", label: "Date & Countdown", icon: Calendar },
  { key: "events", label: "Wedding Events", icon: Sparkles },
  { key: "venue", label: "Venue & Maps", icon: MapPin },
  { key: "music", label: "Background Music", icon: Music2 },
  { key: "gallery", label: "Photo Gallery", icon: Images },
  { key: "theme", label: "Theme & Colors", icon: Palette },
  { key: "fonts", label: "Typography", icon: Type },
  { key: "guests", label: "Guest List", icon: Users },
  { key: "rsvps", label: "RSVP Responses", icon: CheckCircle2 },
  { key: "preview", label: "Live Preview", icon: Eye },
];

export function DashboardClient({
  user,
  initialInvitation,
  availableTemplates,
}: {
  user: { name: string; email: string; role: string };
  initialInvitation: DashboardInvitation;
  availableTemplates: Array<{ id: string; slug: string; name: string; primaryColor: string; accentColor: string; bgColor: string; tagline: string }>;
}) {
  const router = useRouter();
  const [invite, setInvite] = useState<DashboardInvitation>(initialInvitation);
  const [tab, setTab] = useState<TabKey>("overview");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const draftStorageKey = `vivaah_draft_${user.email.toLowerCase()}`;

  // Helper to persist edits locally so changes survive refreshes even without a database
  const saveLocalDraft = (next: DashboardInvitation) => {
    try {
      localStorage.setItem(draftStorageKey, JSON.stringify(next));
    } catch {
      // Ignore quota errors (e.g. very large base64 images)
    }
  };

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DashboardInvitation>;
        if (parsed && parsed.id === initialInvitation.id && parsed.brideName) {
          setInvite((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore malformed draft
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New Event form
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    startTime: "11:00 AM",
    venueName: "",
    address: "",
    description: "",
    mapsUrl: "",
    dressCode: "",
    imageUrl: "",
  });
  const [uploadingEventId, setUploadingEventId] = useState<string | null>(null);
  const [uploadingNewEventImg, setUploadingNewEventImg] = useState(false);

  // New Guest form
  const [newGuest, setNewGuest] = useState({
    name: "",
    phone: "",
    email: "",
    groupLabel: "Family",
    greeting: "",
  });
  const [csvText, setCsvText] = useState("");
  const [showCsv, setShowCsv] = useState(false);

  // Gallery upload caption & upload indicators
  const [newCaption, setNewCaption] = useState("");
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const notify = (msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleAuthError = (status: number) => {
    if (status === 401) {
      notify("Your session expired — please log in again.", "err");
      setTimeout(() => router.refresh(), 900);
      return true;
    }
    return false;
  };

  const patchInvitation = async (payload: Record<string, unknown>, message = "Changes saved!") => {
    setSaving(true);
    try {
      const res = await fetch(`/api/invitations/${invite.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (handleAuthError(res.status)) return false;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not save changes", "err");
        return false;
      }
      if (json.invitation) {
        setInvite(json.invitation);
        saveLocalDraft(json.invitation);
      } else {
        setInvite((prev) => {
          const next = { ...prev, ...(json.patch || payload) } as DashboardInvitation;
          saveLocalDraft(next);
          return next;
        });
      }
      notify(message, "ok");
      return true;
    } catch {
      notify("Network error while saving", "err");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (
    file: File,
    kind: "images" | "audio"
  ): Promise<{ url: string; convertedFromVideo?: boolean } | null> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const res = await fetch("/api/upload", {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    if (handleAuthError(res.status)) return null;
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Upload failed", "err");
      return null;
    }
    return { url: json.url, convertedFromVideo: json.convertedFromVideo };
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const liveUrl = `${origin}/invite/${invite.slug}`;

  const buildShareUrl = (opts?: { guestToken?: string; guestGreeting?: string }) => {
    const encoded = encodeSharePayload(invite, opts?.guestGreeting);
    const params = new URLSearchParams();
    if (opts?.guestToken) params.set("guest", opts.guestToken);
    if (opts?.guestGreeting) params.set("g", opts.guestGreeting);
    params.set("d", encoded);
    return `${origin}/invite/${invite.slug}?${params.toString()}`;
  };

  const shareableLiveUrl = buildShareUrl();

  const copyText = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Events CRUD
  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/invitations/${invite.id}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newEvent),
      });
      if (handleAuthError(res.status)) return;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not add event", "err");
        return;
      }
      setInvite((prev) => {
        const next = { ...prev, events: [...prev.events, json.event] };
        saveLocalDraft(next);
        return next;
      });
      setNewEvent({
        title: "",
        date: "",
        startTime: "11:00 AM",
        venueName: "",
        address: "",
        description: "",
        mapsUrl: "",
        dressCode: "",
        imageUrl: "",
      });
      notify("Wedding event added!");
    } catch {
      notify("Network error while adding event", "err");
    }
  };

  const handleEventPhotoChange = async (eventId: string, file: File) => {
    setUploadingEventId(eventId);
    try {
      const uploaded = await uploadFile(file, "images");
      if (!uploaded) return;
      const res = await fetch(`/api/invitations/${invite.id}/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ imageUrl: uploaded.url }),
      });
      if (handleAuthError(res.status)) return;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not update event photo", "err");
        return;
      }
      setInvite((prev) => {
        const next = {
          ...prev,
          events: prev.events.map((ev) =>
            ev.id === eventId ? { ...ev, imageUrl: uploaded.url } : ev
          ),
        };
        saveLocalDraft(next);
        return next;
      });
      notify("Event photo updated!");
    } finally {
      setUploadingEventId(null);
    }
  };

  const handleRemoveEventPhoto = async (eventId: string) => {
    try {
      const res = await fetch(`/api/invitations/${invite.id}/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ imageUrl: null }),
      });
      if (handleAuthError(res.status)) return;
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        notify(json.error || "Could not remove event photo", "err");
        return;
      }
      setInvite((prev) => {
        const next = {
          ...prev,
          events: prev.events.map((ev) =>
            ev.id === eventId ? { ...ev, imageUrl: null } : ev
          ),
        };
        saveLocalDraft(next);
        return next;
      });
      notify("Event photo removed");
    } catch {
      notify("Network error while removing event photo", "err");
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      const res = await fetch(`/api/invitations/${invite.id}/events/${eventId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (handleAuthError(res.status)) return;
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        notify(json.error || "Could not remove event", "err");
        return;
      }
      setInvite((prev) => {
        const next = {
          ...prev,
          events: prev.events.filter((e) => e.id !== eventId),
        };
        saveLocalDraft(next);
        return next;
      });
      notify("Event removed");
    } catch {
      notify("Network error while removing event", "err");
    }
  };

  const handleMoveEvent = async (idx: number, dir: -1 | 1) => {
    const nextEvents = [...invite.events];
    const target = idx + dir;
    if (target < 0 || target >= nextEvents.length) return;
    [nextEvents[idx], nextEvents[target]] = [nextEvents[target], nextEvents[idx]];
    setInvite((prev) => {
      const next = { ...prev, events: nextEvents };
      saveLocalDraft(next);
      return next;
    });
    await fetch(`/api/invitations/${invite.id}/events/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ orderedIds: nextEvents.map((e) => e.id) }),
    });
    notify("Event order updated");
  };

  // Gallery CRUD
  const handleUploadGallery = async (file: File) => {
    try {
      const uploaded = await uploadFile(file, "images");
      if (!uploaded) return;
      const res = await fetch(`/api/invitations/${invite.id}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ url: uploaded.url, caption: newCaption }),
      });
      if (handleAuthError(res.status)) return;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not add photo to gallery", "err");
        return;
      }
      setInvite((prev) => {
        const next = { ...prev, media: [...prev.media, json.item] };
        saveLocalDraft(next);
        return next;
      });
      setNewCaption("");
      notify("Photo added to gallery!");
    } catch {
      notify("Network error while uploading photo", "err");
    }
  };

  const handleDeleteMedia = async (mediaId: string) => {
    try {
      const res = await fetch(
        `/api/invitations/${invite.id}/media?mediaId=${encodeURIComponent(mediaId)}`,
        { method: "DELETE", credentials: "include" }
      );
      if (handleAuthError(res.status)) return;
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        notify(json.error || "Could not delete photo", "err");
        return;
      }
      setInvite((prev) => {
        const next = {
          ...prev,
          media: prev.media.filter((m) => m.id !== mediaId),
        };
        saveLocalDraft(next);
        return next;
      });
      notify("Photo removed");
    } catch {
      notify("Network error while deleting photo", "err");
    }
  };

  // Guests CRUD
  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/invitations/${invite.id}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newGuest),
      });
      if (handleAuthError(res.status)) return;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not add guest", "err");
        return;
      }
      setInvite((prev) => {
        const next = { ...prev, guests: [json.guest, ...prev.guests] };
        saveLocalDraft(next);
        return next;
      });
      setNewGuest({ name: "", phone: "", email: "", groupLabel: "Family", greeting: "" });
      notify("Guest added with unique invite link!");
    } catch {
      notify("Network error while adding guest", "err");
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    try {
      const res = await fetch(`/api/invitations/${invite.id}/guests/${guestId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (handleAuthError(res.status)) return;
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        notify(json.error || "Could not remove guest", "err");
        return;
      }
      setInvite((prev) => {
        const next = {
          ...prev,
          guests: prev.guests.filter((g) => g.id !== guestId),
        };
        saveLocalDraft(next);
        return next;
      });
      notify("Guest removed");
    } catch {
      notify("Network error while removing guest", "err");
    }
  };

  const handleImportCsv = async () => {
    try {
      const res = await fetch(`/api/invitations/${invite.id}/guests/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ csv: csvText }),
      });
      if (handleAuthError(res.status)) return;
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Import failed", "err");
        return;
      }
      setInvite((prev) => {
        const next = { ...prev, guests: [...json.guests, ...prev.guests] };
        saveLocalDraft(next);
        return next;
      });
      setCsvText("");
      setShowCsv(false);
      notify(`Imported ${json.count} guests!`);
    } catch {
      notify("Network error while importing CSV", "err");
    }
  };

  // Stats
  const attendingCount = invite.rsvps
    .filter((r) => r.attendance === "ATTENDING")
    .reduce((sum, r) => sum + r.partySize, 0);
  const declinedCount = invite.rsvps.filter((r) => r.attendance === "DECLINED").length;
  const maybeCount = invite.rsvps.filter((r) => r.attendance === "MAYBE").length;
  const dateInputValue = invite.weddingDate ? invite.weddingDate.slice(0, 16) : "";

  return (
    <div className="min-h-screen bg-[#F7F3EE] text-stone-800">
      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-full px-5 py-3 text-xs font-semibold text-white shadow-xl ${
            toast.type === "err" ? "bg-red-600" : "bg-lavender-900"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender-700 text-gold-200 font-serif font-semibold">
              V
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-base sm:text-lg font-semibold text-lavender-900">
                {invite.brideName.split(" ")[0]} &amp; {invite.groomName.split(" ")[0]}
              </p>
              <p className="truncate text-[11px] text-stone-500">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center rounded-full border border-stone-300 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                Admin
              </Link>
            )}
            <a
              href={shareableLiveUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-lavender-200 bg-lavender-50 px-3.5 py-2 text-xs font-semibold text-lavender-800 hover:bg-lavender-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Live
            </a>
            <button
              type="button"
              onClick={() =>
                patchInvitation(
                  { isPublished: !invite.isPublished },
                  invite.isPublished
                    ? "Invitation unpublished (draft mode)"
                    : "Invitation is now LIVE!"
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm transition ${
                invite.isPublished
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-lavender-700 hover:bg-lavender-900"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              {invite.isPublished ? "Published" : "Publish Now"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid gap-6 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible rounded-2xl border border-stone-200 bg-white p-2 shadow-sm lg:sticky lg:top-20">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-lavender-700 text-white shadow-sm"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        invite.isPublished
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {invite.isPublished ? "Live & Accepting RSVPs" : "Draft — Not Published"}
                    </span>
                    <h1 className="mt-2 font-display text-3xl font-semibold text-lavender-900">
                      {invite.brideName} &amp; {invite.groomName}
                    </h1>
                    <p className="mt-1 text-sm text-stone-500">
                      {formatWeddingDateParts(invite.weddingDate).fullFormatted} · {invite.venueCity || invite.venueName}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(shareableLiveUrl, "live")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold hover:bg-stone-50"
                    >
                      {copiedId === "live" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedId === "live" ? "Copied" : "Copy Link"}
                    </button>
                    <a
                      href={buildWhatsAppShareUrl({
                        message: `You are invited to the wedding of ${invite.brideName} & ${invite.groomName}! Open your invitation: ${shareableLiveUrl}`,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-2 rounded-2xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Your URL:
                  </span>
                  <code className="text-lavender-800 font-medium break-all">{liveUrl}</code>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Visits", value: invite.visitCount },
                  { label: "Confirmed Guests", value: attendingCount },
                  { label: "Wedding Events", value: invite.events.length },
                  { label: "Guest List", value: invite.guests.length },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                    <p className="text-xs font-medium uppercase tracking-wider text-stone-500">{s.label}</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-lavender-900">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. BRIDE & GROOM */}
          {tab === "couple" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Bride &amp; Groom Information</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Bride&apos;s Name</label>
                  <input value={invite.brideName} onChange={(e) => setInvite({ ...invite, brideName: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Groom&apos;s Name</label>
                  <input value={invite.groomName} onChange={(e) => setInvite({ ...invite, groomName: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Bride&apos;s Parents</label>
                  <input value={invite.brideParents} onChange={(e) => setInvite({ ...invite, brideParents: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Groom&apos;s Parents</label>
                  <input value={invite.groomParents} onChange={(e) => setInvite({ ...invite, groomParents: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Invitation Header Title</label>
                  <input value={invite.heroTitle} onChange={(e) => setInvite({ ...invite, heroTitle: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Custom URL Slug</label>
                  <input value={invite.slug} onChange={(e) => setInvite({ ...invite, slug: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Welcome Message</label>
                <textarea rows={2} value={invite.welcomeMessage} onChange={(e) => setInvite({ ...invite, welcomeMessage: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Family Invitation Message</label>
                <textarea rows={2} value={invite.familyMessage} onChange={(e) => setInvite({ ...invite, familyMessage: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Our Love Story (Optional)</label>
                <textarea rows={3} value={invite.storyText} onChange={(e) => setInvite({ ...invite, storyText: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">Hero Couple Photograph</label>
                <div className="flex flex-wrap items-center gap-4">
                  {invite.heroImage && (
                    <img src={invite.heroImage} alt="Hero preview" className="h-24 w-20 rounded-xl object-cover border border-stone-200" />
                  )}
                  <label className={`inline-flex items-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold transition ${uploadingHero ? "opacity-60 cursor-wait" : "cursor-pointer hover:bg-stone-50"}`}>
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingHero ? "Uploading..." : "Upload New Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingHero}
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingHero(true);
                        try {
                          const uploaded = await uploadFile(file, "images");
                          if (uploaded) {
                            setInvite((prev) => ({ ...prev, heroImage: uploaded.url }));
                            await patchInvitation({ heroImage: uploaded.url }, "Hero photo updated!");
                          }
                        } finally {
                          setUploadingHero(false);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  patchInvitation({
                    brideName: invite.brideName,
                    groomName: invite.groomName,
                    brideParents: invite.brideParents,
                    groomParents: invite.groomParents,
                    heroTitle: invite.heroTitle,
                    slug: invite.slug,
                    welcomeMessage: invite.welcomeMessage,
                    familyMessage: invite.familyMessage,
                    storyText: invite.storyText,
                    heroImage: invite.heroImage,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-lavender-900"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Couple Details"}
              </button>
            </div>
          )}

          {/* 3. DATE & COUNTDOWN */}
          {tab === "date" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Wedding Date &amp; RSVP Settings</h2>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Wedding Date &amp; Start Time</label>
                <input
                  type="datetime-local"
                  value={dateInputValue}
                  onChange={(e) => setInvite({ ...invite, weddingDate: e.target.value })}
                  className="w-full max-w-sm rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
                />
                <p className="mt-1.5 text-xs text-stone-500">
                  The Save the Date calendar card and live countdown update automatically from this date.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <input
                  id="allowPlus"
                  type="checkbox"
                  checked={invite.allowPlusOnes}
                  onChange={(e) => setInvite({ ...invite, allowPlusOnes: e.target.checked })}
                  className="h-4 w-4 accent-lavender-700"
                />
                <label htmlFor="allowPlus" className="text-sm text-stone-700">
                  Allow accompanying guests / party size selection in RSVP form
                </label>
              </div>
              {invite.allowPlusOnes && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Max Guests Per RSVP</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={invite.maxGuestsPerRsvp}
                    onChange={(e) => setInvite({ ...invite, maxGuestsPerRsvp: Number(e.target.value) })}
                    className="w-28 rounded-xl border border-stone-200 px-4 py-2.5 text-sm"
                  />
                </div>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  patchInvitation({
                    weddingDate: invite.weddingDate,
                    allowPlusOnes: invite.allowPlusOnes,
                    maxGuestsPerRsvp: invite.maxGuestsPerRsvp,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-lavender-900"
              >
                <Save className="h-4 w-4" />
                Save Date Settings
              </button>
            </div>
          )}

          {/* 4. EVENTS MANAGER */}
          {tab === "events" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
                <h2 className="font-display text-2xl font-semibold text-lavender-900">Your Wedding Events ({invite.events.length})</h2>
                <div className="mt-5 space-y-3">
                  {invite.events.map((ev, idx) => (
                    <div key={ev.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-stone-50/60 p-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-white flex items-center justify-center">
                          {ev.imageUrl ? (
                            <img src={ev.imageUrl} alt={ev.title} className="h-full w-full object-cover" />
                          ) : (
                            <Images className="h-5 w-5 text-stone-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-lavender-900 truncate">{ev.title}</p>
                          <p className="text-xs text-stone-600">{ev.date} · {ev.startTime} · {ev.venueName}</p>
                          {ev.dressCode && <p className="mt-0.5 text-[11px] text-gold-700">Dress Code: {ev.dressCode}</p>}
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <label
                              className={`inline-flex items-center gap-1.5 rounded-full bg-lavender-700 px-3 py-1 text-[11px] font-semibold text-white transition ${
                                uploadingEventId === ev.id ? "opacity-60 cursor-wait" : "cursor-pointer hover:bg-lavender-900"
                              }`}
                            >
                              <Upload className="h-3 w-3" />
                              {uploadingEventId === ev.id ? "Uploading..." : ev.imageUrl ? "Change Photo" : "Add Photo"}
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingEventId === ev.id}
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleEventPhotoChange(ev.id, file);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                            {ev.imageUrl && (
                              <button
                                type="button"
                                onClick={() => handleRemoveEventPhoto(ev.id)}
                                className="rounded-full border border-red-200 bg-white px-2.5 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
                              >
                                Remove Photo
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        <button type="button" onClick={() => handleMoveEvent(idx, -1)} disabled={idx === 0} className="rounded-lg border border-stone-200 bg-white p-1.5 disabled:opacity-30" title="Move up">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => handleMoveEvent(idx, 1)} disabled={idx === invite.events.length - 1} className="rounded-lg border border-stone-200 bg-white p-1.5 disabled:opacity-30" title="Move down">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDeleteEvent(ev.id)} className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50" title="Delete event">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {invite.events.length === 0 && (
                    <p className="text-sm text-stone-500">No events yet. Add your first wedding event below!</p>
                  )}
                </div>
              </div>

              <form onSubmit={handleAddEvent} className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <h3 className="font-display text-xl font-semibold text-lavender-900 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-gold-600" /> Add New Event
                </h3>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <input required placeholder="Event Name (e.g. Haldi, Sangeet)" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                  <input required placeholder="Date (e.g. February 13, 2027)" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                  <input required placeholder="Start Time (e.g. 10:00 AM)" value={newEvent.startTime} onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                  <input required placeholder="Venue Name" value={newEvent.venueName} onChange={(e) => setNewEvent({ ...newEvent, venueName: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                  <input placeholder="Dress Code (Optional)" value={newEvent.dressCode} onChange={(e) => setNewEvent({ ...newEvent, dressCode: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                  <input placeholder="Google Maps Link (Optional)" value={newEvent.mapsUrl} onChange={(e) => setNewEvent({ ...newEvent, mapsUrl: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                </div>
                <textarea rows={2} placeholder="Event Description" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                <div className="flex flex-wrap items-center gap-3">
                  <label className={`inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold transition ${uploadingNewEventImg ? "opacity-60 cursor-wait" : "cursor-pointer hover:bg-stone-50"}`}>
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingNewEventImg ? "Uploading..." : newEvent.imageUrl ? "Change Event Photo" : "Upload Event Photo (Optional)"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingNewEventImg}
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingNewEventImg(true);
                        try {
                          const uploaded = await uploadFile(file, "images");
                          if (uploaded) {
                            setNewEvent((prev) => ({ ...prev, imageUrl: uploaded.url }));
                            notify("Event photo attached!");
                          }
                        } finally {
                          setUploadingNewEventImg(false);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                  {newEvent.imageUrl && (
                    <img src={newEvent.imageUrl} alt="New event preview" className="h-12 w-16 rounded-lg object-cover border border-stone-200" />
                  )}
                </div>
                <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-lavender-900">
                  <Plus className="h-4 w-4" /> Add Event
                </button>
              </form>
            </div>
          )}

          {/* 5. VENUE & MAPS */}
          {tab === "venue" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Venue &amp; Google Maps</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input placeholder="Main Venue Name" value={invite.venueName} onChange={(e) => setInvite({ ...invite, venueName: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
                <input placeholder="City & State" value={invite.venueCity} onChange={(e) => setInvite({ ...invite, venueCity: e.target.value })} className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              </div>
              <textarea rows={2} placeholder="Full Address" value={invite.venueAddress} onChange={(e) => setInvite({ ...invite, venueAddress: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              <input placeholder="Google Maps Directions URL" value={invite.googleMapsUrl} onChange={(e) => setInvite({ ...invite, googleMapsUrl: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              <input placeholder="Embedded Map Iframe URL (Optional)" value={invite.mapEmbedUrl} onChange={(e) => setInvite({ ...invite, mapEmbedUrl: e.target.value })} className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm" />
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  patchInvitation({
                    venueName: invite.venueName,
                    venueCity: invite.venueCity,
                    venueAddress: invite.venueAddress,
                    googleMapsUrl: invite.googleMapsUrl,
                    mapEmbedUrl: invite.mapEmbedUrl,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Save className="h-4 w-4" /> Save Venue
              </button>
            </div>
          )}

          {/* 6. MUSIC */}
          {tab === "music" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Background Music</h2>
              <label className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" checked={invite.musicEnabled} onChange={(e) => setInvite({ ...invite, musicEnabled: e.target.checked })} className="h-4 w-4 accent-lavender-700" />
                Enable floating background music player
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {PERMITTED_MUSIC_PRESETS.map((preset) => {
                  const active = invite.musicUrl === preset.url;
                  return (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => setInvite({ ...invite, musicTitle: preset.title, musicUrl: preset.url })}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active ? "border-lavender-700 bg-lavender-50" : "border-stone-200 hover:bg-stone-50"
                      }`}
                    >
                      <p className="font-semibold text-sm text-lavender-900">{preset.title}</p>
                      <p className="mt-0.5 text-xs text-stone-500">{preset.description}</p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-dashed border-stone-300 p-5">
                <p className="text-sm font-medium text-stone-700">
                  Or upload your own permitted audio (MP3/WAV/M4A, max 20MB) or video (MP4/MOV/WebM, max 50MB)
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  MP4 videos are automatically converted into an MP3 song for your invitation.
                </p>
                <label className={`mt-3 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold transition ${uploadingAudio ? "opacity-60 cursor-wait" : "cursor-pointer hover:bg-stone-50"}`}>
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingAudio ? "Converting & Uploading..." : "Upload Audio or MP4 Video"}
                  <input
                    type="file"
                    accept="audio/*,video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm"
                    disabled={uploadingAudio}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingAudio(true);
                      try {
                        const uploaded = await uploadFile(file, "audio");
                        if (uploaded) {
                          const title = file.name.replace(/\.[^/.]+$/, "");
                          setInvite((prev) => ({ ...prev, musicUrl: uploaded.url, musicTitle: title, musicEnabled: true }));
                          await patchInvitation(
                            { musicUrl: uploaded.url, musicTitle: title, musicEnabled: true },
                            uploaded.convertedFromVideo
                              ? "MP4 video converted to MP3 song!"
                              : "Audio track uploaded!"
                          );
                        }
                      } finally {
                        setUploadingAudio(false);
                        e.target.value = "";
                      }
                    }}
                  />
                </label>
                {invite.musicUrl && !invite.musicUrl.startsWith("builtin://") && (
                  <div className="mt-4 space-y-1.5">
                    <p className="text-xs font-medium text-lavender-900">
                      Current track: {invite.musicTitle}
                    </p>
                    <audio controls src={invite.musicUrl} className="w-full max-w-md h-9" />
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  patchInvitation({
                    musicEnabled: invite.musicEnabled,
                    musicTitle: invite.musicTitle,
                    musicUrl: invite.musicUrl,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Save className="h-4 w-4" /> Save Music Settings
              </button>
            </div>
          )}

          {/* 7. PHOTO GALLERY */}
          {tab === "gallery" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-lavender-900">Photo Gallery</h2>
                  <p className="text-sm text-stone-500">Upload photos that guests can expand in the lightbox.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Optional caption"
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="rounded-full border border-stone-200 px-4 py-2 text-xs"
                  />
                  <label className={`inline-flex items-center gap-1.5 rounded-full bg-lavender-700 px-4 py-2 text-xs font-semibold text-white transition ${uploadingGallery ? "opacity-60 cursor-wait" : "cursor-pointer hover:bg-lavender-900"}`}>
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingGallery ? "Uploading..." : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingGallery}
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingGallery(true);
                        try {
                          await handleUploadGallery(file);
                        } finally {
                          setUploadingGallery(false);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {invite.media.map((photo) => (
                  <div key={photo.id} className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
                    <img src={photo.url} alt={photo.caption || "Gallery"} className="h-44 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(photo.id)}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow hover:bg-white"
                      title="Delete photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {photo.caption && (
                      <p className="truncate px-2.5 py-2 text-xs text-stone-600">{photo.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. THEME & COLORS */}
          {tab === "theme" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Template &amp; Colors</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {availableTemplates.map((tpl) => {
                  const active = invite.template.slug === tpl.slug;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        patchInvitation(
                          {
                            templateSlug: tpl.slug,
                            primaryColor: null,
                            accentColor: null,
                            bgColor: null,
                          },
                          `Switched to ${tpl.name}!`
                        )
                      }
                      className={`rounded-2xl border p-5 text-left transition ${
                        active ? "border-lavender-700 bg-lavender-50 ring-1 ring-lavender-300" : "border-stone-200 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex gap-1.5 mb-3">
                        <span className="h-5 w-5 rounded-full border border-white shadow" style={{ backgroundColor: tpl.primaryColor }} />
                        <span className="h-5 w-5 rounded-full border border-white shadow" style={{ backgroundColor: tpl.accentColor }} />
                        <span className="h-5 w-5 rounded-full border border-stone-200" style={{ backgroundColor: tpl.bgColor }} />
                      </div>
                      <p className="font-semibold text-sm text-lavender-900">{tpl.name}</p>
                      <p className="mt-1 text-xs text-stone-500">{tpl.tagline}</p>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-stone-200 pt-5">
                <h3 className="text-sm font-semibold text-stone-800 mb-3">Custom Color Overrides (Optional)</h3>
                <div className="grid grid-cols-3 gap-4 max-w-md">
                  {[
                    { key: "primaryColor" as const, label: "Primary", fallback: TEMPLATE_THEMES[invite.template.slug as keyof typeof TEMPLATE_THEMES]?.primaryColor || "#4A2C5E" },
                    { key: "accentColor" as const, label: "Accent / Gold", fallback: TEMPLATE_THEMES[invite.template.slug as keyof typeof TEMPLATE_THEMES]?.accentColor || "#C8A252" },
                    { key: "bgColor" as const, label: "Background", fallback: TEMPLATE_THEMES[invite.template.slug as keyof typeof TEMPLATE_THEMES]?.bgColor || "#F8F4FC" },
                  ].map((c) => (
                    <div key={c.key}>
                      <label className="mb-1 block text-xs text-stone-500">{c.label}</label>
                      <input
                        type="color"
                        value={invite[c.key] || c.fallback}
                        onChange={(e) => setInvite({ ...invite, [c.key]: e.target.value })}
                        className="h-10 w-full cursor-pointer rounded-lg border border-stone-200"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patchInvitation({
                      primaryColor: invite.primaryColor,
                      accentColor: invite.accentColor,
                      bgColor: invite.bgColor,
                    })
                  }
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <Save className="h-4 w-4" /> Save Custom Colors
                </button>
              </div>
            </div>
          )}

          {/* 9. TYPOGRAPHY */}
          {tab === "fonts" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-display text-2xl font-semibold text-lavender-900">Typography Settings</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Script Font (Names)</label>
                  <select value={invite.scriptFont} onChange={(e) => setInvite({ ...invite, scriptFont: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
                    {SCRIPT_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Heading Font</label>
                  <select value={invite.headingFont} onChange={(e) => setInvite({ ...invite, headingFont: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
                    {HEADING_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Body Font</label>
                  <select value={invite.bodyFont} onChange={(e) => setInvite({ ...invite, bodyFont: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
                    {BODY_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  patchInvitation({
                    scriptFont: invite.scriptFont,
                    headingFont: invite.headingFont,
                    bodyFont: invite.bodyFont,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-lavender-700 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Save className="h-4 w-4" /> Save Fonts
              </button>
            </div>
          )}

          {/* 10. GUEST LIST */}
          {tab === "guests" && (
            <div className="space-y-6">
              <form onSubmit={handleAddGuest} className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-semibold text-lavender-900">Guest List Manager</h2>
                  <button
                    type="button"
                    onClick={() => setShowCsv(!showCsv)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold hover:bg-stone-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Import CSV
                  </button>
                </div>

                {showCsv && (
                  <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-2">
                    <p className="text-xs text-stone-600">
                      Paste CSV rows: <code>name,phone,email,group,greeting</code>
                    </p>
                    <textarea
                      rows={4}
                      value={csvText}
                      onChange={(e) => setCsvText(e.target.value)}
                      placeholder={"name,phone,email,group,greeting\nVerma Family,919820012345,,Family,Dearest Verma Family"}
                      className="w-full rounded-xl border border-stone-200 bg-white p-3 text-xs font-mono"
                    />
                    <button type="button" onClick={handleImportCsv} className="rounded-full bg-lavender-700 px-4 py-2 text-xs font-semibold text-white">
                      Import Guests
                    </button>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input required placeholder="Guest / Family Name" value={newGuest.name} onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                  <input placeholder="WhatsApp / Phone" value={newGuest.phone} onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                  <input placeholder="Group (Family, Friends)" value={newGuest.groupLabel} onChange={(e) => setNewGuest({ ...newGuest, groupLabel: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                  <input placeholder="Greeting (e.g. Dear Sharma Ji)" value={newGuest.greeting} onChange={(e) => setNewGuest({ ...newGuest, greeting: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                </div>
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-lavender-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">
                  <Plus className="h-4 w-4" /> Add Guest
                </button>
              </form>

              <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-5 py-3.5">Guest</th>
                      <th className="px-4 py-3.5">Group</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Visits</th>
                      <th className="px-5 py-3.5 text-right">Personalized Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {invite.guests.map((g) => {
                      const guestUrl = buildShareUrl({
                        guestToken: g.inviteToken,
                        guestGreeting: g.greeting || `Dear ${g.name}`,
                      });
                      const waUrl = buildWhatsAppShareUrl({
                        phone: g.phone,
                        message: `${g.greeting || `Dear ${g.name}`}, you are warmly invited to the wedding of ${invite.brideName} & ${invite.groomName}! Open your personalized invitation: ${guestUrl}`,
                      });
                      return (
                        <tr key={g.id} className="hover:bg-stone-50/70">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-stone-900">{g.name}</p>
                            {g.phone && <p className="text-xs text-stone-500">{g.phone}</p>}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-stone-600">{g.groupLabel}</td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-full bg-lavender-50 px-2.5 py-0.5 text-[11px] font-semibold text-lavender-800">
                              {g.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-stone-600">{g.visitCount}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyText(guestUrl, g.id)}
                                className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium hover:bg-stone-100"
                              >
                                {copiedId === g.id ? "Copied" : "Copy"}
                              </button>
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg bg-[#25D366] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
                              >
                                WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteGuest(g.id)}
                                className="rounded-lg p-1 text-red-500 hover:bg-red-50"
                                title="Remove guest"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {invite.guests.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-sm text-stone-500">
                          No guests added yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 11. RSVPS */}
          {tab === "rsvps" && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Attending (Headcount)</p>
                  <p className="mt-1 font-display text-3xl font-semibold text-emerald-900">{attendingCount}</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Maybe</p>
                  <p className="mt-1 font-display text-3xl font-semibold text-amber-900">{maybeCount}</p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Declined</p>
                  <p className="mt-1 font-display text-3xl font-semibold text-rose-900">{declinedCount}</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-5 py-3.5">Guest</th>
                      <th className="px-4 py-3.5">Response</th>
                      <th className="px-4 py-3.5">Guests</th>
                      <th className="px-4 py-3.5">Dietary</th>
                      <th className="px-5 py-3.5">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {invite.rsvps.map((r) => (
                      <tr key={r.id}>
                        <td className="px-5 py-3.5 font-medium text-stone-900">
                          {r.guestName}
                          {r.phone && <p className="text-xs font-normal text-stone-500">{r.phone}</p>}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              r.attendance === "ATTENDING"
                                ? "bg-emerald-50 text-emerald-700"
                                : r.attendance === "MAYBE"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {r.attendance}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-stone-700">{r.partySize}</td>
                        <td className="px-4 py-3.5 text-xs text-stone-600">{r.dietaryNote || "—"}</td>
                        <td className="px-5 py-3.5 text-xs text-stone-600 max-w-xs">{r.message || "—"}</td>
                      </tr>
                    ))}
                    {invite.rsvps.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-sm text-stone-500">
                          No RSVP responses yet. Share your invitation link to start receiving confirmations!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. LIVE PREVIEW */}
          {tab === "preview" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-3.5">
                <p className="text-sm font-medium text-stone-700">Live Preview (Envelope skipped for fast editing)</p>
                <a
                  href={shareableLiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-lavender-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Preview With Full Envelope Animation
                </a>
              </div>
              <div className="overflow-hidden rounded-3xl border-4 border-stone-800 shadow-2xl max-h-[780px] overflow-y-auto bg-white">
                <WeddingInvitationView
                  invitation={invite as unknown as PublicInvitationData}
                  skipEnvelope={true}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
