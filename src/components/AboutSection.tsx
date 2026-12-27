"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { ABOUT_HIGHLIGHTS } from "@/lib/company";
import { Reveal, SectionHeading } from "./MotionPrimitives";

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-[#dbe2ea] bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-sm border border-[#dbe2ea] bg-[#f5f7fa]">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/about-team.jpg"
                    alt="Operations and staffing professionals collaborating inside a sunlit modern office"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div
                className="absolute -bottom-4 -right-4 -z-10 hidden h-full w-full rounded-sm border-2 border-[#ff8500]/60 sm:block"
                aria-hidden="true"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <SectionHeading
              eyebrow="About Maasati Services"
              title="Dedicated Manpower & Staffing Support for Growing Establishments"
              description="Maasati Services provides manpower supply, full-time staffing, and contractual workforce solutions tailored to commercial, industrial, and corporate establishments across Boisar, Palghar, and Maharashtra."
            />

            <p className="mt-4 text-base leading-relaxed text-[#4b5c6e]">
              Whether an establishment requires dependable floor-level manpower,
              skilled technical personnel, white-collar professionals, or senior
              management leadership, our focus is on aligning the right people
              and skills with each workplace requirement.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-sm border border-[#dbe2ea] bg-[#f5f7fa] p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#062442] text-white"
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5 text-[#ff8500]" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#062442]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#4b5c6e]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
