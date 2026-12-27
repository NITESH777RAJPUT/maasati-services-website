"use client";

import { useCallback, useState } from "react";
import { MotionConfig } from "framer-motion";
import { TopContactBar } from "./TopContactBar";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { ServicesSection } from "./ServicesSection";
import { IndustriesSection } from "./IndustriesSection";
import { StaffingCategoriesSection } from "./StaffingCategoriesSection";
import { WorkforceSolutionsSection } from "./WorkforceSolutionsSection";
import { CtaBanner } from "./CtaBanner";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { BackToTop } from "./BackToTop";
import { FloatingWhatsAppButton } from "./FloatingWhatsAppButton";
import { MaasatiAiWidget } from "./ai/MaasatiAiWidget";

export function LandingPage() {
  const [selectedService, setSelectedService] = useState<string>("");
  const [assistantOpen, setAssistantOpen] = useState(false);

  const scrollToContact = useCallback(() => {
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    contactEl.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const handleSelectService = useCallback(
    (serviceTitle: string) => {
      if (serviceTitle) {
        setSelectedService(serviceTitle);
      }
      scrollToContact();
    },
    [scrollToContact]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-sm focus:bg-[#062442] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <TopContactBar />
        <Navbar onRequestManpower={scrollToContact} />

        <main id="main-content" className="flex-1">
          <HeroSection
            onRequestManpower={scrollToContact}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
          <AboutSection />
          <ServicesSection onSelectService={handleSelectService} />
          <IndustriesSection />
          <StaffingCategoriesSection />
          <WorkforceSolutionsSection />
          <CtaBanner onRequestManpower={scrollToContact} />
          <ContactSection
            selectedService={selectedService}
            onServiceChange={setSelectedService}
          />
        </main>

        <Footer />
        <BackToTop />
        <FloatingWhatsAppButton />
        <MaasatiAiWidget
          open={assistantOpen}
          onOpenChange={setAssistantOpen}
        />
      </div>
    </MotionConfig>
  );
}
