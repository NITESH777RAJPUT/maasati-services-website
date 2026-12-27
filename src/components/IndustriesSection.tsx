"use client";

import Image from "next/image";
import { Building2, Factory, Store } from "lucide-react";
import { INDUSTRIES } from "@/lib/company";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const industryIcons = {
  commercial: Store,
  industrial: Factory,
  corporate: Building2,
} as const;

export function IndustriesSection() {
  return (
    <section
      id="industries"
      className="border-b border-[#dbe2ea] bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Industries We Serve"
            title="Supporting Diverse Workplaces Across Sectors"
            description="Focused manpower supply and staffing solutions structured around the operating environments of commercial, industrial, and corporate establishments."
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
          {INDUSTRIES.map((industry, index) => {
            const Icon =
              industryIcons[industry.id as keyof typeof industryIcons] ??
              Building2;
            return (
              <Reveal key={industry.id} delay={index * 0.08}>
                <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#dbe2ea] bg-white transition-all duration-200 hover:border-[#062442]/35 hover:shadow-md">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f7fa]">
                    <Image
                      src={industry.image}
                      alt={industry.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      className="glass-light absolute left-3.5 top-3.5 inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#062442] shadow-sm transition-colors group-hover:bg-[#062442] group-hover:text-[#ff9e33]"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div
                      className="absolute inset-x-0 bottom-0 h-1 bg-[#ff8500] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-bold tracking-tight text-[#062442]">
                    {industry.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4b5c6e]">
                    {industry.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#eef2f6] pt-4">
                    {industry.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-sm bg-[#f5f7fa] px-2.5 py-1 text-xs font-medium text-[#062442]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          );
          })}
        </div>
      </div>
    </section>
  );
}
