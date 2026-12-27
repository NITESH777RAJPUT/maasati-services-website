"use client";

import { HardHat, BriefcaseBusiness, Landmark } from "lucide-react";
import { STAFFING_CATEGORIES } from "@/lib/company";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const categoryIcons = {
  "blue-collar": HardHat,
  "white-collar": BriefcaseBusiness,
  "senior-management": Landmark,
};

export function StaffingCategoriesSection() {
  return (
    <section
      id="staffing"
      className="border-b border-[#dbe2ea] bg-[#062442] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Staffing Categories"
            title="Coverage Across Every Organizational Level"
            description="Structured staffing support spanning operational floor teams, office professionals, and senior leadership positions."
            tone="dark"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {STAFFING_CATEGORIES.map((category, index) => {
            const Icon =
              categoryIcons[category.id as keyof typeof categoryIcons];
            const isHighlighted = category.id === "white-collar";

            return (
              <Reveal key={category.id} delay={index * 0.08}>
                <article
                  className={`flex h-full flex-col rounded-sm border p-7 transition-colors ${
                    isHighlighted
                      ? "border-[#ff8500]/70 bg-[#0b2f54]"
                      : "border-white/15 bg-white/[0.04] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-sm bg-[#ff8500] text-[#062442]"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-bold tracking-[0.16em] text-slate-400">
                      {category.tier}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold leading-snug text-white">
                    {category.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                    {category.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/15 pt-5">
                    {category.roles.map((role) => (
                      <li
                        key={role}
                        className="flex items-center gap-2.5 text-xs font-medium text-slate-200 sm:text-sm"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff8500]"
                          aria-hidden="true"
                        />
                        <span>{role}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
