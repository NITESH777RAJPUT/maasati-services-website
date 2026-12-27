interface BrandLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Renders the supplied original Maasati Services logo preserving its exact
 * proportions, colors, and typography.
 */
export function BrandLogo({ variant = "light", className = "" }: BrandLogoProps) {
  const isDark = variant === "dark";

  if (isDark) {
    return (
      <span
        className={`inline-flex items-center rounded-sm bg-white px-3 py-1.5 shadow-xs ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/maasati-logo.jpg"
          alt="Maasati Services — Skilled Manpower Supply | Full-Time & Contractual Basis"
          className="h-10 w-auto object-contain sm:h-11"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/maasati-logo.jpg"
        alt="Maasati Services — Skilled Manpower Supply | Full-Time & Contractual Basis"
        className="h-11 w-auto object-contain mix-blend-multiply sm:h-12"
      />
    </span>
  );
}
