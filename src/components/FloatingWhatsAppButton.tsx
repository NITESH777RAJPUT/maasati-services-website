"use client";

import { MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

/**
 * Compact floating WhatsApp action button.
 * Intentionally renders ONLY when a company phone number has `whatsappConfirmed: true`.
 * Positioned bottom-left (above BackToTop) so it never overlaps Maasati AI bottom-right.
 */
export function FloatingWhatsAppButton() {
  const confirmedPhone = COMPANY.phones.find((p) => p.whatsappConfirmed);
  if (!confirmedPhone) return null;

  return (
    <a
      href={confirmedPhone.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with Maasati Services on WhatsApp (${confirmedPhone.display})`}
      title={`WhatsApp: ${confirmedPhone.display}`}
      className="fixed bottom-[70px] left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#1ebe5d]"
    >
      <WhatsAppIcon className="h-5 w-5" />
      <MessageCircle className="sr-only" aria-hidden="true" />
    </a>
  );
}
