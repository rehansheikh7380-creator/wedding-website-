"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface MusicPlayerProps {
  musicUrl?: string;
  musicTitle?: string;
  accentColor: string;
  primaryColor: string;
  autoPlaySignal: boolean;
}

const SYNTH_SCALES: Record<string, number[]> = {
  "builtin://harp-romance": [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 587.33, 392.0],
  "builtin://indian-dawn": [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 329.63],
  "builtin://golden-sitar": [220.0, 277.18, 329.63, 440.0, 392.0, 329.63, 277.18, 246.94],
};

export function MusicPlayer({
  musicUrl = "",
  musicTitle = "Ambient Melody",
  accentColor,
  primaryColor,
  autoPlaySignal,
}: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef(0);

  const isBuiltin = musicUrl.startsWith("builtin://");

  const stopSynth = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  };

  const startSynth = () => {
    try {
      stopSynth();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const notes = SYNTH_SCALES[musicUrl] || SYNTH_SCALES["builtin://harp-romance"];

      const playNote = () => {
        if (!ctxRef.current) return;
        const now = ctx.currentTime;
        const freq = notes[stepRef.current % notes.length];
        stepRef.current += 1;

        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.008, now);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 2.3);
        overtone.stop(now + 2.3);
      };

      playNote();
      intervalRef.current = setInterval(playNote, 950);
      setIsPlaying(true);
      setAudioError(false);
    } catch {
      setAudioError(true);
      setIsPlaying(false);
    }
  };

  const startAudio = async () => {
    if (!musicUrl) return;
    if (isBuiltin) {
      startSynth();
      return;
    }
    try {
      if (!audioRef.current) return;
      await audioRef.current.play();
      setIsPlaying(true);
      setAudioError(false);
    } catch {
      setAudioError(true);
      setIsPlaying(false);
    }
  };

  const stopAudio = () => {
    if (isBuiltin) {
      stopSynth();
      setIsPlaying(false);
      return;
    }
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  useEffect(() => {
    if (autoPlaySignal && musicUrl && !isPlaying) {
      startAudio();
    }
    return () => {
      stopSynth();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlaySignal, musicUrl]);

  if (!musicUrl) return null;

  return (
    <>
      {!isBuiltin && (
        <audio
          ref={audioRef}
          src={musicUrl}
          loop
          preload="none"
          onError={() => setAudioError(true)}
        />
      )}
      <button
        type="button"
        onClick={() => (isPlaying ? stopAudio() : startAudio())}
        title={audioError ? "Audio unavailable" : isPlaying ? `Pause ${musicTitle}` : `Play ${musicTitle}`}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 flex items-center gap-2.5 rounded-full px-4 py-3 sm:py-2.5 text-white shadow-xl backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
        style={{
          backgroundColor: `${primaryColor}EB`,
          border: `1px solid ${accentColor}99`,
        }}
      >
        {isPlaying ? (
          <div className="flex h-4 items-end gap-[2.5px]">
            <span className="w-[3px] rounded-full bg-amber-200 animate-eq1" />
            <span className="w-[3px] rounded-full bg-amber-200 animate-eq2" />
            <span className="w-[3px] rounded-full bg-amber-200 animate-eq3" />
          </div>
        ) : (
          <VolumeX className="h-4 w-4 text-amber-100" />
        )}
        <span className="hidden sm:inline text-xs font-medium tracking-wide max-w-[140px] truncate">
          {audioError ? "Muted" : isPlaying ? musicTitle : "Play Music"}
        </span>
        {isPlaying && <Volume2 className="h-3.5 w-3.5 text-amber-100 sm:hidden" />}
      </button>
    </>
  );
}
