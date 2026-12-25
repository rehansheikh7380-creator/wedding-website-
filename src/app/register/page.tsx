"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [templateSlug, setTemplateSlug] = useState(
    searchParams.get("template") || "royal-lavender"
  );
  const planSlug = searchParams.get("plan") || "royal-gold";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          brideName,
          groomName,
          templateSlug,
          planSlug,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not create account");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Bride&apos;s Name
          </label>
          <input
            required
            type="text"
            value={brideName}
            onChange={(e) => setBrideName(e.target.value)}
            placeholder="e.g. Mira Kapoor"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Groom&apos;s Name
          </label>
          <input
            required
            type="text"
            value={groomName}
            onChange={(e) => setGroomName(e.target.value)}
            placeholder="e.g. Ishaan Malhotra"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Your Full Name
        </label>
        <input
          required
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Account holder name"
          className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
        />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Email Address
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            WhatsApp / Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Password
        </label>
        <input
          required
          minLength={6}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-lavender-500"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Starting Template
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { slug: "royal-lavender", label: "Lavender", color: "#4A2C5E" },
            { slug: "elegant-sage", label: "Sage Green", color: "#2E4A3E" },
            { slug: "luxury-peach", label: "Peach Gold", color: "#6B2D38" },
          ].map((tpl) => {
            const active = templateSlug === tpl.slug;
            return (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => setTemplateSlug(tpl.slug)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                  active
                    ? "border-lavender-700 bg-lavender-50 text-lavender-900"
                    : "border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: tpl.color }} />
                {tpl.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-lavender-700 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md hover:bg-lavender-900 transition disabled:opacity-60"
      >
        {loading ? "Creating Invitation..." : "Create My Invitation"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FCF9F5] px-5 py-12 paper-texture">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 sm:p-10 shadow-xl">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-700 text-gold-200 font-serif text-lg font-semibold">
              V
            </span>
            <span className="font-display text-2xl font-semibold text-lavender-900">
              Vivaah <span className="font-normal text-gold-600">Studio</span>
            </span>
          </Link>
          <h1 className="mt-5 font-display text-3xl font-semibold text-lavender-900">
            Create Your Invitation
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Set up your private editor dashboard in seconds.
          </p>
        </div>

        <Suspense fallback={<div className="py-10 text-center text-sm text-stone-400">Loading...</div>}>
          <RegisterForm />
        </Suspense>

        <p className="mt-6 text-center text-xs text-stone-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-lavender-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
