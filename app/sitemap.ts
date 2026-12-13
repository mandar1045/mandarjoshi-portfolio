import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/content";
import { site } from "@/lib/seo";

// Served at /sitemap.xml. Posts are added from content/blog/ automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const newest = posts[0]?.updated ?? posts[0]?.date;
  return [
    { url: site, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/stampede`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site}/infusion`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site}/twilio`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/blog`, lastModified: newest, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({
      url: `${site}/blog/${p.slug}`,
      lastModified: p.updated ?? p.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
