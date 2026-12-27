import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { COMPANY, NAV_LINKS, SERVICES } from "@/lib/company";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#04192e] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a
              href="#home"
              aria-label="Maasati Services — Back to top"
              className="inline-flex items-center"
            >
              <BrandLogo variant="dark" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {COMPANY.description}
            </p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#ff9e33]">
              {COMPANY.tagline}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-slate-300 transition-colors hover:text-[#ff9e33]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Manpower Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <a
                    href="#services"
                    className="text-slate-300 transition-colors hover:text-[#ff9e33]"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {COMPANY.phones.map((phone) => (
                <li key={phone.display} className="flex items-center gap-2.5">
                  <a
                    href={phone.href}
                    className="inline-flex items-center gap-2.5 text-slate-200 transition-colors hover:text-[#ff9e33]"
                    aria-label={`Call ${phone.display}`}
                  >
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#ff8500]"
                      aria-hidden="true"
                    />
                    <span>{phone.display}</span>
                  </a>
                  {phone.whatsappEnabled ? (
                    <a
                      href={phone.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`WhatsApp chat link for ${phone.display} (if registered)`}
                      aria-label={`Open WhatsApp chat link for ${phone.display}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#25D366] transition-all hover:scale-110 hover:border-[#25D366]/60 hover:bg-[#25D366]/15"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </li>
              ))}
              <li>
                <a
                  href={COMPANY.email.href}
                  className="inline-flex items-center gap-2.5 break-all text-slate-200 transition-colors hover:text-[#ff9e33]"
                  aria-label={`Email ${COMPANY.email.display}`}
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#ff8500]"
                    aria-hidden="true"
                  />
                  <span>{COMPANY.email.display}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-300">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8500]"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <span className="block leading-relaxed">{COMPANY.address}</span>
                  <a
                    href={COMPANY.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff9e33] transition-colors hover:text-white"
                  >
                    <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Get Directions</span>
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {currentYear} {COMPANY.name}. All rights reserved.
          </p>
          <p>{COMPANY.shortLocation}, India</p>
        </div>
      </div>
    </footer>
  );
}
