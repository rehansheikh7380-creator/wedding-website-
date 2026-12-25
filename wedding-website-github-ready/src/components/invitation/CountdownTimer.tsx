"use client";

import React, { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetDate: string | Date;
  primaryColor: string;
  accentColor: string;
  mutedColor: string;
  borderColor: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calcTimeLeft(target: Date): TimeLeft {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

export function CountdownTimer({
  targetDate,
  primaryColor,
  accentColor,
  mutedColor,
  borderColor,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const target = typeof targetDate === "string" ? new Date(targetDate) : targetDate;
    setTimeLeft(calcTimeLeft(target));
    const timer = setInterval(() => {
      setTimeLeft(calcTimeLeft(target));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const items = [
    { label: "Days", value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { label: "Hours", value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  if (timeLeft?.isPast) {
    return (
      <div
        className="mx-auto max-w-md rounded-2xl border bg-white/80 px-6 py-5 text-center shadow-sm"
        style={{ borderColor }}
      >
        <p className="font-serif text-xl" style={{ color: primaryColor }}>
          Celebration Underway
        </p>
        <p className="mt-1 text-sm" style={{ color: mutedColor }}>
          Thank you for being a part of our joyous union.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto">
      {items.map((item) => (
        <div
          key={item.label}
          className="relative overflow-hidden rounded-2xl border bg-white/90 px-2 py-4 sm:py-5 text-center shadow-sm backdrop-blur-sm"
          style={{ borderColor }}
        >
          <div
            className="absolute inset-x-0 top-0 h-0.5 opacity-80"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="font-display text-2xl sm:text-4xl font-semibold tabular-nums"
            style={{ color: primaryColor }}
          >
            {item.value}
          </div>
          <div
            className="mt-1 text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: mutedColor }}
          >
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
