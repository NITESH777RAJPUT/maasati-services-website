"use client";

import { ArrowRight, Phone } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { Reveal } from "./MotionPrimitives";

interface CtaBannerProps {
  onRequestManpower: () => void;
}

export function CtaBanner({ onRequestManpower }: CtaBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#062442] py-14 sm:py-16">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[36px] border-[#ff8500]/10"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#ff9e33]">
                <span className="h-0.5 w-6 bg-[#ff8500]" aria-hidden="true" />
                <span>Start a Conversation</span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Looking for the Right Workforce?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                Connect with Maasati Services to discuss your manpower and
                staffing requirements.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={onRequestManpower}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#ff8500] px-6 py-3.5 text-sm font-semibold text-[#062442] transition-colors hover:bg-[#e07500] hover:text-white cursor-pointer"
              >
                <span>Request Manpower</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={COMPANY.phones[0].href}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/30 bg-transparent px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#062442]"
              >
                <Phone className="h-4 w-4 text-[#ff8500]" aria-hidden="true" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
