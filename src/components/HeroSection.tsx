"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  MapPin,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { MagneticWrap } from "./MotionPrimitives";

interface HeroSectionProps {
  onRequestManpower: () => void;
  onOpenAssistant: () => void;
}

interface NetworkInformationLike {
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

const headlineLines = [
  "Right People.",
  "Right Skills.",
  "Reliable Workforce.",
];

export function HeroSection({
  onRequestManpower,
  onOpenAssistant,
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [allowVideo, setAllowVideo] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion) {
      setAllowVideo(false);
      return;
    }

    const nav = navigator as NavigatorWithConnection;
    if (nav.connection?.saveData) {
      setAllowVideo(false);
      return;
    }

    setAllowVideo(true);
  }, [prefersReducedMotion]);

  const handleCanPlay = () => {
    setVideoLoaded(true);
    setVideoFailed(false);
    const el = videoRef.current;
    if (!el) return;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      setIsPlaying(!el.paused);
    }
  };

  const handleVideoError = () => {
    setVideoFailed(true);
    setVideoLoaded(false);
    setIsPlaying(false);
  };

  const handleTogglePlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100svh-106px)] w-full flex-col justify-between overflow-hidden bg-[#04192e] text-white"
    >
      {/* Full-width Background Media Layer (Blur applied ONLY to background media) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Lightweight static poster & mobile/reduced-motion/data-saver fallback */}
        <Image
          src="/images/hero-workforce.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-[1.06] object-cover object-center blur-[4px]"
        />

        {/* Local cinematic background video (fades in smoothly when available) */}
        {allowVideo && !videoFailed ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-workforce.jpg"
            onCanPlay={handleCanPlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={handleVideoError}
            className={`absolute inset-0 h-full w-full scale-[1.06] object-cover object-center blur-[4px] transition-opacity duration-700 ${
              videoLoaded ? "opacity-100" : "opacity-0"
            }`}
          >
            <source src="/videos/hero-workforce.mp4" type="video/mp4" />
          </video>
        ) : null}

        {/* Dark navy overlay (~68% opacity for strong contrast) */}
        <div className="absolute inset-0 bg-[#04192e]/[0.68]" />

        {/* Left-to-right cinematic gradient for left-aligned text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#031324]/[0.92] via-[#04192e]/[0.68] to-[#062442]/[0.32]" />

        {/* Top & bottom subtle vignette for smooth section transitions */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#031324]/40 via-transparent to-[#04192e]/75" />

        {/* Subtle animated brand orange ambient lighting */}
        <div className="animate-ambient-drift absolute -right-24 top-1/4 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,133,0,0.22)_0%,rgba(255,133,0,0)_68%)]" />
      </div>

      {/* Main Left-Aligned Cinematic Hero Content (Zero blur on foreground) */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-10 pt-20 sm:px-6 sm:pb-12 sm:pt-24 lg:px-8 lg:pt-28">
        <div className="max-w-3xl">
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.08] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-100 backdrop-blur-md sm:text-xs"
          >
            <span
              className="h-2 w-2 rounded-full bg-[#ff8500]"
              aria-hidden="true"
            />
            <span>MANPOWER SUPPLY &amp; STAFFING SOLUTIONS</span>
          </motion.div>

          <h1 className="mt-7 text-[40px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[54px] lg:text-[64px]">
            {headlineLines.map((line, index) => (
              <motion.span
                key={line}
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, y: 22 }
                }
                animate={
                  prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                }
                transition={{
                  duration: 0.56,
                  delay: 0.1 + index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="block"
              >
                {index === 2 ? (
                  <span className="text-[#ff941a] drop-shadow-[0_2px_18px_rgba(255,133,0,0.22)]">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
          >
            Connecting businesses with the right talent through professional
            manpower supply, full-time staffing, and contractual workforce
            solutions.
          </motion.p>

          {/* Sequential CTA Entrance */}
          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.48 }}
            >
              <MagneticWrap strength={0.2}>
                <button
                  type="button"
                  onClick={onRequestManpower}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#ff8500] px-7 py-3.5 text-sm font-semibold text-[#062442] shadow-lg shadow-[#ff8500]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e07500] hover:text-white sm:w-auto cursor-pointer"
                >
                  <span>Request Manpower</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </MagneticWrap>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.56 }}
            >
              <a
                href="#services"
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/[0.08] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/[0.16] sm:w-auto"
              >
                <span>Explore Our Services</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.64 }}
            >
              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#ff8500]/50 bg-[#062442]/45 px-6 py-3.5 text-sm font-semibold text-[#ffcb8d] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ff8500] hover:bg-[#ff8500]/20 hover:text-white sm:w-auto cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#ff8500]" aria-hidden="true" />
                <span>Ask Maasati AI</span>
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Minimal Translucent Glass Strip + Scroll Indicator + Video Control */}
      <div className="relative z-10 border-t border-white/15 bg-[#031324]/45 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                aria-hidden="true"
              />
              <span>{COMPANY.shortLocation}</span>
            </span>
            <span
              className="hidden h-3.5 w-px bg-white/25 sm:inline-block"
              aria-hidden="true"
            />
            <span className="text-slate-300">
              Commercial · Industrial · Corporate
            </span>
          </div>

          <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
            <a
              href="#about"
              aria-label="Scroll to About Maasati Services"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-[#ff9e33]"
            >
              <span>Scroll to explore</span>
              <motion.span
                animate={
                  prefersReducedMotion ? undefined : { y: [0, 3, 0] }
                }
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                aria-hidden="true"
              >
                <ArrowDown className="h-3.5 w-3.5 text-[#ff8500]" />
              </motion.span>
            </a>

            {videoLoaded && !videoFailed ? (
              <button
                type="button"
                onClick={handleTogglePlayback}
                aria-label={
                  isPlaying
                    ? "Pause background video"
                    : "Play background video"
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#ff8500] hover:bg-white/20 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3 text-[#ff8500]" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-[#ff8500]" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
