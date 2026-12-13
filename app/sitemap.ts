import type { MetadataRoute } from "next";

// Served at /sitemap.xml. Add a URL here for every new public page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://mandarjoshi.me", lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
