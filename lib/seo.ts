// Metadata shared by every page: canonical URL, social cards and the RSS feed.
import type { Metadata } from "next";

export const site = "https://mandarjoshi.me";
export const author = "Mandar Joshi";

export const feed = { "application/rss+xml": [{ url: "/blog/rss.xml", title: "Mandar Joshi's blog" }] };

export function pageMetadata({
  title,
  description,
  path,
  article,
}: {
  title: string;
  description: string;
  path: string;
  article?: { published: string; updated?: string; tags: string[] };
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: feed },
    openGraph: {
      title,
      description,
      url: path,
      siteName: author,
      ...(article
        ? {
            type: "article",
            publishedTime: article.published,
            modifiedTime: article.updated ?? article.published,
            authors: [site],
            tags: article.tags,
          }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", creator: "@Mandarjoshi1045", title, description },
  };
}
