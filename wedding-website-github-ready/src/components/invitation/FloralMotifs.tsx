"use client";

import React from "react";

interface FloralProps {
  primary: string;
  secondary: string;
  leaf: string;
  accent: string;
  className?: string;
}

export function FloralCorner({
  primary,
  secondary,
  leaf,
  accent,
  className = "",
}: FloralProps) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Flowing botanical stem */}
      <path
        d="M8 158 C24 115, 58 64, 152 14"
        stroke={leaf}
        strokeWidth="1.6"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M16 120 C12 72, 42 32, 108 16"
        stroke={accent}
        strokeWidth="1"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M42 98 C24 88, 18 68, 36 58 C48 70, 50 86, 42 98Z"
        fill={leaf}
        fillOpacity="0.42"
      />
      <path
        d="M72 68 C58 50, 62 30, 82 28 C88 44, 84 60, 72 68Z"
        fill={leaf}
        fillOpacity="0.36"
      />
      <path
        d="M106 44 C106 24, 122 14, 138 22 C132 36, 120 44, 106 44Z"
        fill={leaf}
        fillOpacity="0.38"
      />
      <path
        d="M52 118 C68 110, 84 118, 86 134 C70 136, 56 128, 52 118Z"
        fill={leaf}
        fillOpacity="0.34"
      />
      {/* Primary flower blossom */}
      <g transform="translate(52 68)">
        <ellipse cx="0" cy="-14" rx="8" ry="13" fill={primary} fillOpacity="0.72" />
        <ellipse
          cx="13"
          cy="-4"
          rx="8"
          ry="13"
          transform="rotate(72 13 -4)"
          fill={secondary}
          fillOpacity="0.82"
        />
        <ellipse
          cx="8"
          cy="11"
          rx="8"
          ry="13"
          transform="rotate(144 8 11)"
          fill={primary}
          fillOpacity="0.68"
        />
        <ellipse
          cx="-8"
          cy="11"
          rx="8"
          ry="13"
          transform="rotate(-144 -8 11)"
          fill={secondary}
          fillOpacity="0.82"
        />
        <ellipse
          cx="-13"
          cy="-4"
          rx="8"
          ry="13"
          transform="rotate(-72 -13 -4)"
          fill={primary}
          fillOpacity="0.68"
        />
        <circle cx="0" cy="0" r="5" fill={accent} fillOpacity="0.9" />
      </g>
      {/* Secondary bud blossom */}
      <g transform="translate(108 38) scale(0.68)">
        <ellipse cx="0" cy="-13" rx="7" ry="12" fill={secondary} fillOpacity="0.85" />
        <ellipse
          cx="12"
          cy="-4"
          rx="7"
          ry="12"
          transform="rotate(72 12 -4)"
          fill={primary}
          fillOpacity="0.65"
        />
        <ellipse
          cx="7"
          cy="10"
          rx="7"
          ry="12"
          transform="rotate(144 7 10)"
          fill={secondary}
          fillOpacity="0.85"
        />
        <ellipse
          cx="-7"
          cy="10"
          rx="7"
          ry="12"
          transform="rotate(-144 -7 10)"
          fill={primary}
          fillOpacity="0.65"
        />
        <ellipse
          cx="-12"
          cy="-4"
          rx="7"
          ry="12"
          transform="rotate(-72 -12 -4)"
          fill={secondary}
          fillOpacity="0.85"
        />
        <circle cx="0" cy="0" r="4.5" fill={accent} fillOpacity="0.9" />
      </g>
      {/* Gold accent dots */}
      <circle cx="28" cy="134" r="3" fill={accent} fillOpacity="0.7" />
      <circle cx="138" cy="22" r="2.5" fill={accent} fillOpacity="0.7" />
      <circle cx="88" cy="84" r="2.5" fill={primary} fillOpacity="0.55" />
      <circle cx="22" cy="40" r="2.2" fill={accent} fillOpacity="0.55" />
    </svg>
  );
}

export function OrnamentalDivider({
  accent,
  primary,
  className = "",
}: {
  accent: string;
  primary: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px w-14 sm:w-20" style={{ background: `linear-gradient(90deg, transparent, ${accent})` }} />
      <svg viewBox="0 0 36 20" className="h-4 w-9 shrink-0" fill="none">
        <path
          d="M18 2 C15 7, 10 10, 4 10 C10 10, 15 13, 18 18 C21 13, 26 10, 32 10 C26 10, 21 7, 18 2Z"
          fill={accent}
          fillOpacity="0.85"
        />
        <circle cx="18" cy="10" r="2.2" fill={primary} />
      </svg>
      <div className="h-px w-14 sm:w-20" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
    </div>
  );
}
