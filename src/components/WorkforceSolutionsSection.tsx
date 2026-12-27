"use client";

import { Building2, Compass, Layers, Repeat } from "lucide-react";
import { WORKFORCE_SOLUTIONS } from "@/lib/company";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const solutionIcons = {
  layers: Layers,
  repeat: Repeat,
  building: Building2,
  compass: Compass,
};

export function WorkforceSolutionsSection() {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="border-b border-[#dbe2ea] bg-[#f5f7fa] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="Workforce Solutions"
              title="Practical Staffing Aligned With Business Needs"
              description="Maasati Services structures its offerings around clear workforce categories, engagement types, and establishment environments."
            />
            <div className="mt-8 rounded-sm border-l-4 border-[#ff8500] bg-white p-5 shadow-xs">
              <p className="text-sm font-semibold text-[#062442]">
                Our Core Commitment
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4b5c6e]">
                Connecting businesses with the right people and right skills
                across industrial, commercial, and corporate workplaces.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {WORKFORCE_SOLUTIONS.map((solution, index) => {
              const Icon = solutionIcons[solution.iconName];
              return (
                <Reveal key={solution.title} delay={index * 0.06}>
                  <div className="flex h-full flex-col rounded-sm border border-[#dbe2ea] bg-white p-6">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#062442] text-[#ff8500]"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-[#062442]">
                      {solution.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4b5c6e]">
                      {solution.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
