"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, LogIn, UserPlus, ArrowRight } from "lucide-react";

export function DashboardAuthGate() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDemoEnter = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not open demo dashboard");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FCF9F5] px-5 py-12 paper-texture">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 sm:p-10 shadow-xl text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender-700 text-gold-200 font-serif text-lg font-semibold">
            V
          </span>
          <span className="font-display text-2xl font-semibold text-lavender-900">
            Vivaah <span className="font-normal text-gold-600">Studio</span>
          </span>
        </Link>

        <h1 className="mt-6 font-display text-3xl sm:text-4xl font-semibold text-lavender-900">
          Your Wedding Dashboard
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
          Log in to an existing account, sign up to create your own wedding
          invitation, or jump straight into the live editor demo — no password
          needed.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-lavender-700/30 bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-lavender-900 shadow-sm transition hover:bg-lavender-50"
          >
            <LogIn className="h-4 w-4" />
            Log In
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-lavender-700 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition hover:bg-lavender-900"
          >
            <UserPlus className="h-4 w-4" />
            Sign Up
          </Link>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
          <div className="h-px flex-1 bg-stone-200" />
          <span>or</span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <button
          type="button"
          onClick={handleDemoEnter}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-gold-300 bg-gold-50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-700 shadow-sm transition hover:bg-gold-100 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4 text-gold-500" />
          {loading ? "Opening Demo Editor..." : "Try Live Editor Demo (No Password)"}
          <ArrowRight className="h-4 w-4" />
        </button>

        <p className="mt-6 text-xs text-stone-500">
          Want to go back?{" "}
          <Link href="/" className="font-semibold text-lavender-700 hover:underline">
            Return to main website
          </Link>
        </p>
      </div>
    </main>
  );
}
