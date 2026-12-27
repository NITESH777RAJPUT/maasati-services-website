"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, ArrowRight, Mail, Navigation, Phone } from "lucide-react";
import { COMPANY, NAV_LINKS } from "@/lib/company";
import { BrandLogo } from "./BrandLogo";
import { MagneticWrap } from "./MotionPrimitives";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

interface NavbarProps {
  onRequestManpower: () => void;
}

export function Navbar({ onRequestManpower }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  const handleCtaClick = () => {
    setMobileOpen(false);
    onRequestManpower();
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-[#062442]/12 bg-white/88 shadow-[0_8px_30px_rgba(6,36,66,0.08)] backdrop-blur-xl"
          : "border-b border-[#dbe2ea]/75 bg-white/82 backdrop-blur-lg"
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={() => handleNavClick("home")}
          aria-label="Maasati Services — Go to Home"
          className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-offset-4"
        >
          <BrandLogo variant="light" />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => handleNavClick(link.id)}
                className={`relative rounded-sm px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#062442]"
                    : "text-[#4b5c6e] hover:text-[#062442]"
                }`}
              >
                {link.label}
                {isActive ? (
                  prefersReducedMotion ? (
                    <span
                      className="absolute inset-x-3.5 bottom-0.5 h-0.5 bg-[#ff8500]"
                      aria-hidden="true"
                    />
                  ) : (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-x-3.5 bottom-0.5 h-0.5 rounded-full bg-[#ff8500]"
                      aria-hidden="true"
                    />
                  )
                ) : null}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center lg:flex">
          <MagneticWrap strength={0.18}>
            <button
              type="button"
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2 rounded-sm bg-[#ff8500] px-5 py-2.5 text-sm font-semibold text-[#062442] shadow-xs transition-colors hover:bg-[#e07500] hover:text-white cursor-pointer"
            >
              <span>Request Manpower</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </MagneticWrap>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#dbe2ea] text-[#062442] transition-colors hover:bg-[#f5f7fa] lg:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile Navigation"
            initial={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            animate={
              prefersReducedMotion ? undefined : { opacity: 1, height: "auto" }
            }
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#dbe2ea] bg-white/95 backdrop-blur-lg lg:hidden"
          >
            <div className="px-4 pb-6 pt-3 shadow-lg">
              <ul className="flex flex-col divide-y divide-[#eef2f6]">
                {NAV_LINKS.map((link) => {
                  const isActive = activeId === link.id;
                  return (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        onClick={() => handleNavClick(link.id)}
                        className={`flex items-center justify-between py-3 text-base font-medium transition-colors ${
                          isActive
                            ? "text-[#062442]"
                            : "text-[#4b5c6e] hover:text-[#062442]"
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive ? (
                          <span
                            className="h-2 w-2 rounded-full bg-[#ff8500]"
                            aria-hidden="true"
                          />
                        ) : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={handleCtaClick}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#062442] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d355e] cursor-pointer"
              >
                <span>Request Manpower</span>
                <ArrowRight
                  className="h-4 w-4 text-[#ff8500]"
                  aria-hidden="true"
                />
              </button>

              <div className="mt-4 space-y-2.5 border-t border-[#eef2f6] pt-4 text-xs text-[#4b5c6e]">
                {COMPANY.phones.map((phone) => (
                  <div
                    key={phone.display}
                    className="flex items-center justify-between gap-2"
                  >
                    <a
                      href={phone.href}
                      className="inline-flex items-center gap-2 font-semibold text-[#062442]"
                    >
                      <Phone
                        className="h-3.5 w-3.5 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>{phone.display}</span>
                    </a>
                    {phone.whatsappEnabled ? (
                      <a
                        href={phone.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open WhatsApp chat link for ${phone.display}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#25D366]/35 bg-[#25D366]/10 px-2 py-0.5 font-semibold text-[#128C4B]"
                      >
                        <WhatsAppIcon className="h-3 w-3" />
                        <span>WhatsApp</span>
                      </a>
                    ) : null}
                  </div>
                ))}
                <a
                  href={COMPANY.email.href}
                  className="flex items-center gap-2 font-medium text-[#062442]"
                >
                  <Mail
                    className="h-3.5 w-3.5 text-[#ff8500]"
                    aria-hidden="true"
                  />
                  <span className="break-all">{COMPANY.email.display}</span>
                </a>
                <a
                  href={COMPANY.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-medium text-[#062442]"
                >
                  <Navigation
                    className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                    aria-hidden="true"
                  />
                  <span>Get Directions — {COMPANY.shortLocation}</span>
                </a>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
