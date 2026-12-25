"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Login failed");
        return;
      }
      if (json.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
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
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 sm:p-10 shadow-xl">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-700 text-gold-200 font-serif text-lg font-semibold">
              V
            </span>
            <span className="font-display text-2xl font-semibold text-lavender-900">
              Vivaah <span className="font-normal text-gold-600">Studio</span>
            </span>
          </Link>
          <h1 className="mt-6 font-display text-3xl font-semibold text-lavender-900">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Sign in to edit your wedding invitation or manage your platform.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-lavender-500 focus:ring-2 focus:ring-lavender-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-lavender-500 focus:ring-2 focus:ring-lavender-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-lavender-700 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md hover:bg-lavender-900 transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick One-Click Demo & Account Buttons */}
        <div className="mt-6 rounded-2xl border border-gold-200/80 bg-gold-50/60 p-4 text-xs text-stone-700 space-y-2.5">
          <p className="flex items-center gap-1.5 font-semibold text-gold-700">
            <Sparkles className="h-3.5 w-3.5" /> Forgot your login?
          </p>
          <button
            type="button"
            onClick={async () => {
              setLoading(true);
              setError("");
              try {
                const res = await fetch("/api/auth/demo", { method: "POST" });
                if (res.ok) {
                  router.push("/dashboard");
                  router.refresh();
                } else {
                  setError("Could not start demo session");
                }
              } finally {
                setLoading(false);
              }
            }}
            className="w-full rounded-xl bg-lavender-700 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-lavender-900 transition"
          >
            Continue to Demo Dashboard (No Password)
          </button>
          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setEmail("mira@example.com");
                setPassword("Couple@123");
              }}
              className="block w-full rounded-lg bg-white/80 px-3 py-1.5 text-left hover:bg-white transition border border-gold-200/50"
            >
              <strong>Couple Dashboard:</strong> mira@example.com / Couple@123
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@vivaah.studio");
                setPassword("Admin@123");
              }}
              className="block w-full rounded-lg bg-white/80 px-3 py-1.5 text-left hover:bg-white transition border border-gold-200/50"
            >
              <strong>Platform Admin:</strong> admin@vivaah.studio / Admin@123
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-stone-500">
          New to Vivaah Studio?{" "}
          <Link href="/register" className="font-semibold text-lavender-700 hover:underline">
            Create your invitation
          </Link>
        </p>
      </div>
    </main>
  );
}
