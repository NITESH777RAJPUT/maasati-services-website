"use client";

import {
  ArrowRight,
  Award,
  Briefcase,
  FileCheck2,
  Users,
  Wrench,
} from "lucide-react";
import { SERVICES, type ServiceItem } from "@/lib/company";
import { Reveal, SectionHeading } from "./MotionPrimitives";

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const iconMap: Record<ServiceItem["iconName"], typeof Users> = {
  users: Users,
  wrench: Wrench,
  award: Award,
  briefcase: Briefcase,
  "file-check": FileCheck2,
};

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="border-b border-[#dbe2ea] bg-[#f5f7fa] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Manpower Supply Services"
              title="Structured Workforce Solutions for Every Requirement"
              description="Five core service lines covering general site operations, specialized technical roles, permanent staffing, and contractual manpower deployment."
            />
            <p className="text-sm font-medium text-[#4b5c6e] md:text-right">
              Select a service to prefill your enquiry.
            </p>
          </div>
        </Reveal>

        {/* Bento-grid layout */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {SERVICES.map((service, index) => {
            const Icon = iconMap[service.iconName];
            const isFeatured = index === 3 || index === 4;
            const spanClass =
              index < 3
                ? "lg:col-span-4"
                : index === 3
                  ? "lg:col-span-6"
                  : "md:col-span-2 lg:col-span-6";

            return (
              <Reveal key={service.id} delay={index * 0.06} className={spanClass}>
                <article
                  className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-md border p-7 transition-all duration-300 hover:-translate-y-1 ${
                    isFeatured
                      ? "border-[#062442]/15 bg-gradient-to-br from-white via-white to-[#eef3f8] shadow-xs hover:border-[#ff8500]/55 hover:shadow-lg"
                      : "border-[#dbe2ea] bg-white hover:border-[#062442]/35 hover:shadow-md"
                  }`}
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#062442] via-[#ff8500] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />

                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-sm border transition-all duration-200 ${
                          isFeatured
                            ? "border-[#062442] bg-[#062442] text-[#ff9e33] group-hover:bg-[#ff8500] group-hover:text-white group-hover:border-[#ff8500]"
                            : "border-[#dbe2ea] bg-[#f5f7fa] text-[#062442] group-hover:border-[#ff8500] group-hover:bg-[#ff8500] group-hover:text-white"
                        }`}
                        aria-hidden="true"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-bold tracking-[0.14em] text-[#94a3b8]">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-bold tracking-tight text-[#062442]">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#4b5c6e]">
                      {service.description}
                    </p>

                    <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#eef2f6] pt-4">
                      {service.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-center gap-2 text-xs font-medium text-[#334155]"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[#ff8500]"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#062442] transition-colors hover:text-[#e07500] cursor-pointer"
                    >
                      <span>Enquire for {service.shortLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#ff8500] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}

          {/* Full-width Bento Consultation Strip */}
          <Reveal delay={0.28} className="md:col-span-2 lg:col-span-12">
            <article className="relative overflow-hidden rounded-md bg-[#062442] p-7 text-white sm:p-8">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,133,0,0.22)_0%,transparent_70%)]"
                aria-hidden="true"
              />
              <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#ff9e33]">
                    <span className="h-0.5 w-5 bg-[#ff8500]" aria-hidden="true" />
                    <span>Tailored Manpower Consultation</span>
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-white">
                    Need a Combination of Staffing Services?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Share your establishment type, role categories, and workforce
                    requirements with Maasati Services to discuss a structured
                    staffing approach.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectService("")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-[#ff8500] px-6 py-3.5 text-sm font-semibold text-[#062442] transition-colors hover:bg-[#e07500] hover:text-white cursor-pointer"
                >
                  <span>Discuss Requirements</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
