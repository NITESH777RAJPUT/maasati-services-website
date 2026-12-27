/**
 * Shared site URL & indexing guard helpers.
 * Uses ONLY the explicitly configured NEXT_PUBLIC_SITE_URL environment variable.
 *
 * Indexing is kept DISABLED by default on localhost, preview, staging, test, and
 * temporary *.vercel.app deployments — even when VERCEL_ENV === "production".
 * Enable indexing ONLY after the confirmed custom domain (https://www.maasati.com)
 * is connected AND ALLOW_INDEXING=true is explicitly set.
 */
export function getConfiguredSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return null;

  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return parsed.origin;
  } catch {
    return null;
  }
}

export function isProductionIndexable(): boolean {
  if (process.env.ALLOW_INDEXING?.trim().toLowerCase() !== "true") {
    return false;
  }

  const siteUrl = getConfiguredSiteUrl();
  if (!siteUrl) return false;

  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  if (vercelEnv && vercelEnv !== "production") {
    return false;
  }

  try {
    const hostname = new URL(siteUrl).hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".vercel.app") ||
      hostname.includes("staging") ||
      hostname.includes("preview") ||
      hostname.includes("test")
    ) {
      return false;
    }
    return siteUrl.startsWith("https://");
  } catch {
    return false;
  }
}

export function getMetadataBase(): URL {
  const siteUrl = getConfiguredSiteUrl();
  if (siteUrl) {
    return new URL(siteUrl);
  }
  return new URL("http://localhost:3000");
}
