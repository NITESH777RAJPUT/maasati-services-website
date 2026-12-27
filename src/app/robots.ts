import type { MetadataRoute } from "next";
import { getConfiguredSiteUrl, isProductionIndexable } from "@/lib/site-url";

/**
 * Generates robots.txt.
 * Blocks crawling on localhost, preview, staging, and test deployments.
 * Excludes API routes on production deployments.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isProductionIndexable()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const siteUrl = getConfiguredSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: siteUrl ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
