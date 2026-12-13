// schema.org data for search engines: the person behind the site, their
// libraries and their posts. Rendered with components/JsonLd.tsx.
import type { Post } from "@/lib/content";
import { education, profile } from "@/lib/profile";
import { author, site } from "@/lib/seo";

const personId = `${site}/#person`;

/** On every page, from the root layout. */
export const siteData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site}/#website`, url: site, name: author, publisher: { "@id": personId } },
    {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      url: site,
      image: `${site}/images/profile.jpg`,
      jobTitle: "Software Engineer",
      sameAs: [profile.github, profile.linkedin, profile.x],
      alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
      knowsAbout: ["Elixir", "Phoenix", "LiveView", "Go", "TypeScript", "PostgreSQL", "Load testing", "OpenAPI", "Open source"],
    },
  ],
};

/** The homepage is a profile of the person. */
export const profilePageData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: site,
  mainEntity: { "@id": personId },
};

export function libraryData(lib: { name: string; description: string; path: string; github: string; docs: string; hex: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: lib.name,
    description: lib.description,
    url: `${site}${lib.path}`,
    codeRepository: lib.github,
    programmingLanguage: "Elixir",
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    sameAs: [lib.hex, lib.docs],
    author: { "@id": personId },
  };
}

export function postData(post: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: `${site}/blog/${post.slug}`,
    mainEntityOfPage: `${site}/blog/${post.slug}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    keywords: post.tags.join(", "),
    image: `${site}/blog/${post.slug}/opengraph-image`,
    author: { "@type": "Person", "@id": personId, name: profile.name, url: site },
  };
}
