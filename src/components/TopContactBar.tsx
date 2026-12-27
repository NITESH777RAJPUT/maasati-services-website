import { Mail, MapPin, Phone } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

export function TopContactBar() {
  return (
    <div className="border-b border-white/10 bg-[#04192e] text-xs text-slate-200">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-2 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:justify-start">
          {COMPANY.phones.map((phone) => (
            <span
              key={phone.display}
              className="inline-flex items-center gap-1.5"
            >
              <a
                href={phone.href}
                className="inline-flex items-center gap-1.5 text-slate-100 transition-colors hover:text-[#ff9e33]"
                aria-label={`Call Maasati Services on ${phone.display}`}
              >
                <Phone
                  className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                  aria-hidden="true"
                />
                <span className="font-medium tracking-wide">{phone.display}</span>
              </a>
              {phone.whatsappEnabled ? (
                <a
                  href={phone.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`WhatsApp chat link for ${phone.display} (if registered)`}
                  aria-label={`Open WhatsApp chat link for ${phone.display}`}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#25D366] transition-all hover:scale-110 hover:border-[#25D366]/60 hover:bg-[#25D366]/15"
                >
                  <WhatsAppIcon className="h-3 w-3" />
                </a>
              ) : null}
            </span>
          ))}

          <a
            href={COMPANY.email.href}
            className="inline-flex items-center gap-1.5 text-slate-100 transition-colors hover:text-[#ff9e33]"
            aria-label={`Email Maasati Services at ${COMPANY.email.display}`}
          >
            <Mail
              className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
              aria-hidden="true"
            />
            <span>{COMPANY.email.display}</span>
          </a>
        </div>

        <a
          href={COMPANY.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1.5 text-slate-300 transition-colors hover:text-[#ff9e33] md:inline-flex"
          aria-label="Open Maasati Services office location in Google Maps"
        >
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
            aria-hidden="true"
          />
          <span>{COMPANY.shortLocation}</span>
        </a>
      </div>
    </div>
  );
}
