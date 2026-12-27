"use client";

import { motion, useReducedMotion } from "framer-motion";

interface VoiceWaveformProps {
  active: boolean;
  label?: string;
}

const barHeights = [0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.5];

export function VoiceWaveform({ active, label }: VoiceWaveformProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!active) return null;

  return (
    <div
      className="inline-flex items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <div className="flex h-4 items-center gap-[3px]" aria-hidden="true">
        {barHeights.map((height, index) => (
          <motion.span
            key={index}
            className="w-[3px] rounded-full bg-[#ff8500]"
            initial={{ height: 4 }}
            animate={
              prefersReducedMotion
                ? { height: Math.max(4, Math.round(height * 14)) }
                : {
                    height: [
                      4,
                      Math.max(8, Math.round(height * 16)),
                      5,
                    ],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: 0.72,
                    repeat: Infinity,
                    repeatType: "mirror",
                    delay: index * 0.08,
                    ease: "easeInOut",
                  }
            }
          />
        ))}
      </div>
      {label ? (
        <span className="text-[11px] font-medium text-[#ffbf73]">{label}</span>
      ) : null}
    </div>
  );
}
