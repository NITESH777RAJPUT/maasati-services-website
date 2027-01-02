import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { COMPANY, SERVICES } from "@/lib/company";
import {
  getConfiguredSiteUrl,
  getMetadataBase,
  isProductionIndexable,
} from "@/lib/site-url";

const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#062442",
};

const siteUrl = getConfiguredSiteUrl();
const indexable = isProductionIndexable();
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

const SEO_TITLE = "Maasati Services | Manpower Supply & Staffing Solutions";
const SEO_DESCRIPTION =
  "Maasati Services provides reliable skilled, semi-skilled and unskilled manpower, contractual staffing, full-time staffing, and workforce solutions for industrial, commercial and corporate businesses in Boisar, Palghar, Maharashtra.";

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  applicationName: COMPANY.name,
  authors: [{ name: COMPANY.name }],
  alternates: siteUrl ? { canonical: "/" } : undefined,
  robots: {
    index: indexable,
    follow: indexable,
    googleBot: {
      index: indexable,
      follow: indexable,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: googleVerification
    ? { google: googleVerification }
    : undefined,
  openGraph: {
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    type: "website",
    locale: "en_IN",
    siteName: COMPANY.name,
    url: siteUrl ? `${siteUrl}/` : undefined,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Maasati Services — Manpower Supply & Staffing Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: COMPANY.name,
  description: SEO_DESCRIPTION,
  slogan: COMPANY.tagline,
  ...(siteUrl ? { url: `${siteUrl}/`, logo: `${siteUrl}/images/maasati-logo.jpg`, image: `${siteUrl}/opengraph-image` } : {}),
  email: COMPANY.email.display,
  telephone: COMPANY.phones.map((p) => p.display),
  address: {
    "@type": "PostalAddress",
    streetAddress: "K1 Shivam Apt, Ostwal Empire, Navapur Rd, Boisar West",
    addressLocality: "Palghar",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  areaServed: {
    "@type": "AdministrativeArea",
    name: "Palghar, Maharashtra, India",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Manpower Supply & Staffing Services",
    itemListElement: SERVICES.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
      },
    })),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="min-h-screen bg-white text-[#0f1f30] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
