"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { TemplateTheme, fontFamilyCss } from "@/lib/templates";
import { FloralCorner, OrnamentalDivider } from "./FloralMotifs";

interface EnvelopeExperienceProps {
  theme: TemplateTheme;
  brideName: string;
  groomName: string;
  heroTitle: string;
  guestGreeting?: string | null;
  scriptFont: string;
  onOpened: () => void;
}

export function EnvelopeExperience({
  theme,
  brideName,
  groomName,
  heroTitle,
  guestGreeting,
  scriptFont,
  onOpened,
}: EnvelopeExperienceProps) {
  const [stage, setStage] = useState<"closed" | "opening" | "curtain" | "done">("closed");

  const brideInitial = (brideName.trim()[0] || "M").toUpperCase();
  const groomInitial = (groomName.trim()[0] || "I").toUpperCase();

  const handleOpen = () => {
    if (stage !== "closed") return;
    setStage("opening");
    setTimeout(() => {
      setStage("curtain");
      onOpened();
    }, 1150);
    setTimeout(() => {
      setStage("done");
    }, 2450);
  };

  if (stage === "done") return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Stage 1 & 2: Full-screen Envelope */}
        {stage !== "curtain" && (
          <motion.div
            key="envelope-layer"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center px-5 paper-texture"
            style={{ backgroundColor: theme.bgColor }}
          >
            {/* Ambient corner florals */}
            <FloralCorner
              primary={theme.floralPrimary}
              secondary={theme.floralSecondary}
              leaf={theme.floralLeaf}
              accent={theme.accentColor}
              className="pointer-events-none fixed left-0 top-0 h-44 w-44 sm:h-64 sm:w-64 opacity-85"
            />
            <FloralCorner
              primary={theme.floralPrimary}
              secondary={theme.floralSecondary}
              leaf={theme.floralLeaf}
              accent={theme.accentColor}
              className="pointer-events-none fixed bottom-0 right-0 h-44 w-44 sm:h-64 sm:w-64 rotate-180 opacity-85"
            />

            {/* Top heading */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="relative z-10 mb-7 text-center"
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.32em]"
                style={{ color: theme.accentColor }}
              >
                {guestGreeting ? guestGreeting : heroTitle}
              </p>
              <h1
                className="mt-2 text-3xl sm:text-5xl leading-tight"
                style={{
                  fontFamily: fontFamilyCss(scriptFont),
                  color: theme.primaryColor,
                }}
              >
                {brideName.split(" ")[0]} &amp; {groomName.split(" ")[0]}
              </h1>
            </motion.div>

            {/* Interactive 3D Envelope */}
            <motion.button
              type="button"
              onClick={handleOpen}
              aria-label="Tap to open wedding invitation envelope"
              whileHover={stage === "closed" ? { scale: 1.02 } : {}}
              whileTap={stage === "closed" ? { scale: 0.99 } : {}}
              className="group relative z-10 w-full max-w-[360px] sm:max-w-[430px] aspect-[1.45/1] cursor-pointer focus:outline-none"
              style={{ perspective: "1200px" }}
            >
              {/* Shadow under envelope */}
              <div
                className="absolute inset-x-4 -bottom-5 h-10 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: theme.primaryColor }}
              />

              {/* Back panel */}
              <div
                className="absolute inset-0 rounded-xl shadow-2xl border"
                style={{
                  backgroundColor: theme.envelopeBg,
                  borderColor: `${theme.accentColor}66`,
                }}
              />

              {/* Inner letter card rising up when opening */}
              <motion.div
                initial={{ y: 0, opacity: 0.95 }}
                animate={
                  stage === "opening"
                    ? { y: -78, opacity: 1, scale: 1.02 }
                    : { y: 0, opacity: 0.95 }
                }
                transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-4 top-3 bottom-3 rounded-lg bg-white p-5 flex flex-col items-center justify-center text-center shadow-lg border"
                style={{ borderColor: `${theme.accentColor}55` }}
              >
                <p
                  className="text-[10px] uppercase tracking-[0.28em]"
                  style={{ color: theme.accentColor }}
                >
                  Together With Their Families
                </p>
                <p
                  className="mt-1.5 text-2xl sm:text-3xl"
                  style={{
                    fontFamily: fontFamilyCss(scriptFont),
                    color: theme.primaryColor,
                  }}
                >
                  {brideName.split(" ")[0]} &amp; {groomName.split(" ")[0]}
                </p>
                <OrnamentalDivider
                  accent={theme.accentColor}
                  primary={theme.primaryColor}
                  className="mt-2 scale-75"
                />
              </motion.div>

              {/* Bottom & Side envelope flaps (SVG for razor sharp diagonal fold) */}
              <svg
                viewBox="0 0 400 276"
                className="pointer-events-none absolute inset-0 h-full w-full rounded-xl overflow-hidden"
                preserveAspectRatio="none"
              >
                <polygon
                  points="0,0 200,148 0,276"
                  fill={theme.envelopeBg}
                  stroke={`${theme.accentColor}40`}
                  strokeWidth="1"
                />
                <polygon
                  points="400,0 200,148 400,276"
                  fill={theme.envelopeBg}
                  stroke={`${theme.accentColor}40`}
                  strokeWidth="1"
                />
                <polygon
                  points="0,276 200,136 400,276"
                  fill={theme.envelopeFlap}
                  stroke={`${theme.accentColor}55`}
                  strokeWidth="1"
                />
              </svg>

              {/* Top triangular flap that swings open in 3D */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={stage === "opening" ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{ duration: 0.75, ease: [0.4, 0, 0.2, 1] }}
                style={{
                  transformOrigin: "top center",
                  transformStyle: "preserve-3d",
                  zIndex: stage === "opening" ? 5 : 20,
                }}
                className="absolute inset-x-0 top-0 h-[58%]"
              >
                <svg
                  viewBox="0 0 400 160"
                  className="h-full w-full drop-shadow-md"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points="0,0 400,0 200,158"
                    fill={theme.envelopeFlap}
                    stroke={`${theme.accentColor}77`}
                    strokeWidth="1.2"
                  />
                </svg>
              </motion.div>

              {/* Wax Seal */}
              <motion.div
                animate={
                  stage === "opening"
                    ? { scale: 0.7, opacity: 0, y: -14 }
                    : { scale: 1, opacity: 1, y: 0 }
                }
                transition={{ duration: 0.35 }}
                className="absolute left-1/2 top-[52%] z-30 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className="relative flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full shadow-xl ring-4 ring-white/40 transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundColor: theme.sealColor,
                    border: `2px solid ${theme.sealAccent}`,
                  }}
                >
                  <span
                    className="font-serif text-lg sm:text-xl font-semibold tracking-wider"
                    style={{ color: theme.sealAccent }}
                  >
                    {brideInitial}&amp;{groomInitial}
                  </span>
                </div>
              </motion.div>
            </motion.button>

            {/* Tap to Open hint */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: stage === "closed" ? 1 : 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="relative z-10 mt-9 flex flex-col items-center gap-2"
            >
              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-white shadow-lg transition hover:opacity-95 animate-pulse-soft"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: theme.sealAccent }} />
                Tap to Open Invitation
              </button>
              <p className="text-[11px] tracking-wide" style={{ color: theme.mutedColor }}>
                Best experienced with sound on
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* Stage 3: Royal Curtain Reveal Transition */}
        {stage === "curtain" && (
          <div className="pointer-events-none absolute inset-0 flex">
            <motion.div
              initial={{ x: 0 }}
              animate={{ x: "-100%" }}
              transition={{ duration: 1.15, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
              className="h-full w-1/2 shadow-2xl border-r-2"
              style={{
                background: theme.curtainGradient,
                borderColor: `${theme.accentColor}AA`,
              }}
            />
            <motion.div
              initial={{ x: 0 }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.15, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
              className="h-full w-1/2 shadow-2xl border-l-2"
              style={{
                background: theme.curtainGradient,
                borderColor: `${theme.accentColor}AA`,
              }}
            />
            {/* Center monogram flash */}
            <motion.div
              initial={{ opacity: 1, scale: 0.9 }}
              animate={{ opacity: 0, scale: 1.15 }}
              transition={{ duration: 0.85 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="text-center text-white px-6">
                <p
                  className="text-4xl sm:text-6xl drop-shadow-lg"
                  style={{ fontFamily: fontFamilyCss(scriptFont), color: theme.sealAccent }}
                >
                  {brideName.split(" ")[0]} &amp; {groomName.split(" ")[0]}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
}
