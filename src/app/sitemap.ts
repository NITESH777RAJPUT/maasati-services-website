import type { MetadataRoute } from "next";
import { getConfiguredSiteUrl, isProductionIndexable } from "@/lib/site-url";

/**
 * Generates sitemap.xml containing only actual public indexable pages.
 * Same-page anchor sections (#about, #services, etc.) are intentionally excluded.
 * Empty outside explicitly configured production deployments.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isProductionIndexable()) {
    return [];
  }

  const siteUrl = getConfiguredSiteUrl();
  if (!siteUrl) {
    return [];
  }

  return [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
