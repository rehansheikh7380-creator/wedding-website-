"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  MailOpen,
  Palette,
  CreditCard,
  LifeBuoy,
  LayoutDashboard,
  LogOut,
  Plus,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Copy,
  Upload,
  Images,
} from "lucide-react";
import { buildWhatsAppShareUrl, formatCurrencyInr } from "@/lib/utils";

type AdminTab = "overview" | "customers" | "invitations" | "rsvps" | "templates" | "plans" | "purchases" | "support";

interface AdminData {
  stats: {
    totalCustomers: number;
    totalInvitations: number;
    publishedInvitations: number;
    totalRsvps: number;
    totalHeadcount: number;
    totalGuests: number;
    totalVisits: number;
    paidRevenueInr: number;
    openSupportRequests: number;
  };
  users: Array<{
    id: string;
    email: string;
    name: string;
    phone: string | null;
    role: string;
    isActive: boolean;
    createdAt: string;
    _count: { invitations: number; purchases: number };
  }>;
  invitations: Array<{
    id: string;
    slug: string;
    brideName: string;
    groomName: string;
    isPublished: boolean;
    isActive: boolean;
    visitCount: number;
    user: { name: string; email: string };
    template: { name: string };
    events: Array<{
      id: string;
      title: string;
      date: string;
      startTime: string;
      venueName: string;
      imageUrl: string | null;
    }>;
    _count: { events: number; guests: number; rsvps: number };
  }>;
  templates: Array<{
    id: string;
    slug: string;
    name: string;
    tagline: string;
    primaryColor: string;
    accentColor: string;
    isActive: boolean;
    _count: { invitations: number };
  }>;
  plans: Array<{
    id: string;
    slug: string;
    name: string;
    priceInr: number;
    isPopular: boolean;
    isActive: boolean;
    _count: { purchases: number };
  }>;
  purchases: Array<{
    id: string;
    amountInr: number;
    status: string;
    reference: string | null;
    createdAt: string;
    user: { name: string; email: string };
    plan: { name: string };
    invitation: { slug: string; brideName: string; groomName: string } | null;
  }>;
  supportRequests: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    status: string;
    adminNote: string | null;
    createdAt: string;
  }>;
  rsvps: Array<{
    id: string;
    guestName: string;
    phone: string | null;
    attendance: string;
    partySize: number;
    dietaryNote: string | null;
    message: string | null;
    createdAt: string;
    invitation: { slug: string; brideName: string; groomName: string };
  }>;
}

export function AdminClient({ adminName }: { adminName: string }) {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  // Create customer / Sell new invitation form
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    password: "Couple@123",
    brideName: "",
    groomName: "",
    templateSlug: "royal-lavender",
    planSlug: "royal-gold",
    paymentStatus: "PAID",
    paymentReference: "",
  });
  const [lastSale, setLastSale] = useState<{
    name: string;
    email: string;
    password: string;
    phone: string;
    slug: string;
  } | null>(null);
  const [expandedInviteId, setExpandedInviteId] = useState<string | null>(null);
  const [uploadingEventId, setUploadingEventId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.invitations?.length > 0) {
          setExpandedInviteId((prev) => prev || json.invitations[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const flash = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(""), 3000);
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCustomer),
    });
    const json = await res.json();
    if (!res.ok) {
      flash(json.error || "Could not create customer");
      return;
    }
    setLastSale({
      name: newCustomer.name,
      email: newCustomer.email,
      password: newCustomer.password,
      phone: newCustomer.phone,
      slug: json.invitationSlug || "",
    });
    setNewCustomer({
      name: "",
      email: "",
      phone: "",
      password: "Couple@123",
      brideName: "",
      groomName: "",
      templateSlug: "royal-lavender",
      planSlug: "royal-gold",
      paymentStatus: "PAID",
      paymentReference: "",
    });
    flash("New client sold & invitation created!");
    loadData();
  };

  const updateRsvpPartySize = async (id: string, partySize: number) => {
    await fetch(`/api/admin/rsvps/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partySize }),
    });
    flash("Guest count updated!");
    loadData();
  };

  const handleEventPhotoUpload = async (invitationId: string, eventId: string, file: File) => {
    setUploadingEventId(eventId);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "images");
      const upRes = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const upJson = await upRes.json();
      if (!upRes.ok) {
        flash(upJson.error || "Upload failed");
        return;
      }
      const patchRes = await fetch(`/api/invitations/${invitationId}/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ imageUrl: upJson.url }),
      });
      if (!patchRes.ok) {
        const errJson = await patchRes.json().catch(() => ({}));
        flash(errJson.error || "Could not update event photo");
        return;
      }
      flash("Wedding event photo updated!");
      loadData();
    } finally {
      setUploadingEventId(null);
    }
  };

  const handleRemoveEventPhoto = async (invitationId: string, eventId: string) => {
    const res = await fetch(`/api/invitations/${invitationId}/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl: null }),
    });
    if (res.ok) {
      flash("Event photo removed");
      loadData();
    }
  };

  const toggleUserActive = async (id: string, isActive: boolean) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    flash("Customer updated");
    loadData();
  };

  const toggleInviteField = async (id: string, field: "isActive" | "isPublished", current: boolean) => {
    await fetch(`/api/admin/invitations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !current }),
    });
    flash("Invitation status updated");
    loadData();
  };

  const updateTemplateActive = async (id: string, isActive: boolean) => {
    await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    flash("Template updated");
    loadData();
  };

  const updatePlanPrice = async (id: string, priceInr: number) => {
    await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, priceInr }),
    });
    flash("Plan price saved!");
    loadData();
  };

  const updateSupportStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/support/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    flash("Support request updated");
    loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const tabs: Array<{ key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "customers", label: "Sell / Customers", icon: Users },
    { key: "invitations", label: "Invitations", icon: MailOpen },
    { key: "rsvps", label: "RSVPs & Guest Count", icon: CheckCircle2 },
    { key: "templates", label: "Templates", icon: Palette },
    { key: "plans", label: "Pricing Plans", icon: CreditCard },
    { key: "purchases", label: "Orders", icon: CreditCard },
    { key: "support", label: "Support", icon: LifeBuoy },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2EE] text-stone-800">
      {msg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-lavender-900 px-5 py-3 text-xs font-semibold text-white shadow-xl">
          {msg}
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-900 text-gold-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-lavender-900">Vivaah Studio Admin</p>
              <p className="text-[11px] text-stone-500">Platform Owner · {adminName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold hover:bg-stone-50">
              Editor View
            </Link>
            <Link href="/" className="hidden sm:inline-block rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold hover:bg-stone-50">
              Main Site
            </Link>
            <button onClick={handleLogout} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" title="Sign Out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-6 space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === t.key
                    ? "bg-lavender-900 text-white shadow"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading || !data ? (
          <div className="rounded-3xl bg-white p-12 text-center text-sm text-stone-500 shadow-sm">
            Loading platform analytics...
          </div>
        ) : (
          <>
            {tab === "overview" && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Customers", value: data.stats.totalCustomers },
                  { label: "Live Invitations", value: `${data.stats.publishedInvitations} / ${data.stats.totalInvitations}` },
                  { label: "Total Revenue (Paid)", value: formatCurrencyInr(data.stats.paidRevenueInr) },
                  { label: "Total Visits", value: data.stats.totalVisits },
                  { label: "Total RSVPs", value: data.stats.totalRsvps },
                  { label: "Confirmed Guests", value: data.stats.totalHeadcount },
                  { label: "Total Guests Tracked", value: data.stats.totalGuests },
                  { label: "Active Templates", value: data.templates.filter((t) => t.isActive).length },
                  { label: "Open Support", value: data.stats.openSupportRequests },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">{s.label}</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-lavender-900">{s.value}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === "customers" && (
              <div className="space-y-6">
                <form onSubmit={handleCreateCustomer} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
                  <h2 className="font-display text-xl font-semibold text-lavender-900 flex items-center gap-2">
                    <Plus className="h-5 w-5 text-gold-600" /> Sell / Onboard New Client
                  </h2>
                  <p className="text-xs text-stone-500">
                    Each client gets their own isolated dashboard login, live invitation URL, and recorded order.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input required placeholder="Customer Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <input required type="email" placeholder="Client Email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <input placeholder="Client WhatsApp / Phone" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <input placeholder="Bride Name" value={newCustomer.brideName} onChange={(e) => setNewCustomer({ ...newCustomer, brideName: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <input placeholder="Groom Name" value={newCustomer.groomName} onChange={(e) => setNewCustomer({ ...newCustomer, groomName: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <input placeholder="Client Password" value={newCustomer.password} onChange={(e) => setNewCustomer({ ...newCustomer, password: e.target.value })} className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm" />
                    <select value={newCustomer.templateSlug} onChange={(e) => setNewCustomer({ ...newCustomer, templateSlug: e.target.value })} className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm">
                      {data.templates.map((t) => <option key={t.id} value={t.slug}>{t.name}</option>)}
                    </select>
                    <select value={newCustomer.planSlug} onChange={(e) => setNewCustomer({ ...newCustomer, planSlug: e.target.value })} className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm">
                      {data.plans.map((p) => <option key={p.id} value={p.slug}>{p.name} ({formatCurrencyInr(p.priceInr)})</option>)}
                    </select>
                    <select value={newCustomer.paymentStatus} onChange={(e) => setNewCustomer({ ...newCustomer, paymentStatus: e.target.value })} className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm">
                      <option value="PAID">Payment: PAID</option>
                      <option value="PENDING">Payment: PENDING</option>
                    </select>
                  </div>
                  <button type="submit" className="rounded-full bg-lavender-900 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">
                    Create Client &amp; Live Invite
                  </button>

                  {lastSale && (() => {
                    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    const inviteUrl = `${origin}/invite/${lastSale.slug}`;
                    const handover = `Hi ${lastSale.name}! Your Vivaah Studio wedding invitation is ready.\n\nLive Invitation: ${inviteUrl}\nEditor Dashboard: ${origin}/login\nEmail: ${lastSale.email}\nPassword: ${lastSale.password}`;
                    return (
                      <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-2.5">
                        <p className="text-xs font-semibold text-emerald-800">
                          Ready to Hand Over to {lastSale.name}
                        </p>
                        <p className="text-xs text-emerald-900 break-all">
                          Invite URL: <strong>{inviteUrl}</strong> · Login: <strong>{lastSale.email}</strong> / <strong>{lastSale.password}</strong>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(handover);
                              flash("Handover message copied!");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy Login Details
                          </button>
                          <a
                            href={buildWhatsAppShareUrl({ phone: lastSale.phone, message: handover })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-white"
                          >
                            <Share2 className="h-3.5 w-3.5" /> Send via WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })()}
                </form>

                <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                      <tr>
                        <th className="px-5 py-3.5">Name</th>
                        <th className="px-4 py-3.5">Email</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">Invites</th>
                        <th className="px-5 py-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-5 py-3.5 font-medium">{u.name}</td>
                          <td className="px-4 py-3.5 text-stone-600">{u.email}</td>
                          <td className="px-4 py-3.5 text-xs">{u.role}</td>
                          <td className="px-4 py-3.5 text-xs">{u._count.invitations}</td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleUserActive(u.id, u.isActive)}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                                u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                              }`}
                            >
                              {u.isActive ? "Active" : "Disabled"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "invitations" && (
              <div className="space-y-4">
                {data.invitations.map((inv) => {
                  const isOpen = expandedInviteId === inv.id;
                  return (
                    <div
                      key={inv.id}
                      className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4">
                        <div>
                          <p className="font-medium text-lavender-900">
                            {inv.brideName} &amp; {inv.groomName}
                          </p>
                          <p className="text-xs text-stone-500">
                            /invite/{inv.slug} · {inv.user.email} · {inv.template.name} · {inv.visitCount} visits · {inv._count.rsvps} RSVPs
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedInviteId(isOpen ? null : inv.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-lavender-200 bg-lavender-50 px-3 py-1 text-[11px] font-semibold text-lavender-800 hover:bg-lavender-100"
                          >
                            <Images className="h-3.5 w-3.5" />
                            {isOpen ? "Hide Event Photos" : `Event Photos (${inv.events.length})`}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleInviteField(inv.id, "isPublished", inv.isPublished)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                              inv.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {inv.isPublished ? "Published" : "Draft"}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleInviteField(inv.id, "isActive", inv.isActive)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                              inv.isActive ? "bg-stone-100 text-stone-700" : "bg-red-50 text-red-700"
                            }`}
                          >
                            {inv.isActive ? "Active" : "Deactivated"}
                          </button>
                          <a
                            href={`/invite/${inv.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-lavender-700 hover:bg-lavender-50 rounded-lg"
                            title="Open live invitation"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="border-t border-stone-200 bg-stone-50/60 px-6 py-5">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                            Wedding Events Photos
                          </h4>
                          {inv.events.length === 0 ? (
                            <p className="text-xs text-stone-500">
                              No events added yet for this invitation.
                            </p>
                          ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {inv.events.map((ev) => (
                                <div
                                  key={ev.id}
                                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
                                >
                                  <div className="relative h-36 bg-stone-100 flex items-center justify-center">
                                    {ev.imageUrl ? (
                                      <img
                                        src={ev.imageUrl}
                                        alt={ev.title}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-xs text-stone-400">No photo</span>
                                    )}
                                  </div>
                                  <div className="p-3.5 space-y-2.5">
                                    <div>
                                      <p className="text-sm font-semibold text-lavender-900 truncate">
                                        {ev.title}
                                      </p>
                                      <p className="text-[11px] text-stone-500 truncate">
                                        {ev.date} · {ev.startTime}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <label
                                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-lavender-700 px-3 py-1.5 text-[11px] font-semibold text-white transition ${
                                          uploadingEventId === ev.id
                                            ? "opacity-60 cursor-wait"
                                            : "cursor-pointer hover:bg-lavender-900"
                                        }`}
                                      >
                                        <Upload className="h-3 w-3" />
                                        {uploadingEventId === ev.id ? "Uploading..." : "Change Photo"}
                                        <input
                                          type="file"
                                          accept="image/*"
                                          disabled={uploadingEventId === ev.id}
                                          className="hidden"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                              handleEventPhotoUpload(inv.id, ev.id, file);
                                            }
                                            e.target.value = "";
                                          }}
                                        />
                                      </label>
                                      {ev.imageUrl && (
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveEventPhoto(inv.id, ev.id)}
                                          className="rounded-full border border-red-200 px-2.5 py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-50"
                                        >
                                          Remove
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "rsvps" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Total Confirmed Headcount</p>
                    <p className="mt-1 font-display text-3xl font-semibold text-emerald-900">{data.stats.totalHeadcount}</p>
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-white p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Total RSVP Responses</p>
                    <p className="mt-1 font-display text-3xl font-semibold text-lavender-900">{data.stats.totalRsvps}</p>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                      <tr>
                        <th className="px-5 py-3.5">Guest</th>
                        <th className="px-4 py-3.5">Invitation</th>
                        <th className="px-4 py-3.5">Attendance</th>
                        <th className="px-4 py-3.5">No. of Guests</th>
                        <th className="px-5 py-3.5">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.rsvps.map((r) => (
                        <tr key={r.id}>
                          <td className="px-5 py-3.5 font-medium text-stone-900">
                            {r.guestName}
                            {r.phone && <p className="text-xs font-normal text-stone-500">{r.phone}</p>}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-stone-600">
                            {r.invitation.brideName.split(" ")[0]} &amp; {r.invitation.groomName.split(" ")[0]}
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
                          <td className="px-4 py-3.5">
                            <input
                              type="number"
                              min={1}
                              max={50}
                              defaultValue={r.partySize}
                              onBlur={(e) => updateRsvpPartySize(r.id, Number(e.target.value))}
                              className="w-20 rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium"
                            />
                          </td>
                          <td className="px-5 py-3.5 text-xs text-stone-600 max-w-xs">{r.message || "—"}</td>
                        </tr>
                      ))}
                      {data.rsvps.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-sm text-stone-500">
                            No RSVP responses yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "templates" && (
              <div className="grid gap-5 md:grid-cols-3">
                {data.templates.map((tpl) => (
                  <div key={tpl.id} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="h-5 w-5 rounded-full" style={{ backgroundColor: tpl.primaryColor }} />
                      <span className="h-5 w-5 rounded-full" style={{ backgroundColor: tpl.accentColor }} />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-lavender-900">{tpl.name}</h3>
                    <p className="mt-1 text-xs text-stone-500">{tpl.tagline}</p>
                    <p className="mt-3 text-xs text-stone-600">{tpl._count.invitations} invitations using this template</p>
                    <button
                      type="button"
                      onClick={() => updateTemplateActive(tpl.id, tpl.isActive)}
                      className={`mt-4 rounded-full px-4 py-1.5 text-xs font-semibold ${
                        tpl.isActive ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {tpl.isActive ? "Visible in Gallery" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === "plans" && (
              <div className="grid gap-5 md:grid-cols-3">
                {data.plans.map((plan) => (
                  <div key={plan.id} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-3">
                    <h3 className="font-display text-xl font-semibold text-lavender-900">{plan.name}</h3>
                    <p className="text-xs text-stone-500">{plan._count.purchases} orders</p>
                    <div>
                      <label className="block text-xs text-stone-500 mb-1">Price (INR)</label>
                      <input
                        type="number"
                        defaultValue={plan.priceInr}
                        onBlur={(e) => updatePlanPrice(plan.id, Number(e.target.value))}
                        className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "purchases" && (
              <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Plan</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Reference</th>
                      <th className="px-5 py-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.purchases.map((p) => (
                      <tr key={p.id}>
                        <td className="px-5 py-3.5">{p.user.name}<p className="text-xs text-stone-500">{p.user.email}</p></td>
                        <td className="px-4 py-3.5 text-xs">{p.plan.name}</td>
                        <td className="px-4 py-3.5 font-medium">{formatCurrencyInr(p.amountInr)}</td>
                        <td className="px-4 py-3.5 text-xs text-stone-500">{p.reference || "—"}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${p.status === "PAID" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "support" && (
              <div className="space-y-4">
                {data.supportRequests.map((s) => (
                  <div key={s.id} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-lavender-900">{s.subject}</h3>
                        <p className="text-xs text-stone-500">{s.name} · {s.email} {s.phone ? `· ${s.phone}` : ""}</p>
                      </div>
                      <select
                        value={s.status}
                        onChange={(e) => updateSupportStatus(s.id, e.target.value)}
                        className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>
                    <p className="mt-3 text-sm text-stone-700">{s.message}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
