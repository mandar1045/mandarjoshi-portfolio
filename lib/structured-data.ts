// schema.org data for search engines: the person behind the site and the libraries they publish.
import { builtWithInfusion, education, infusion, library, profile } from "@/lib/profile";

const site = "https://mandarjoshi.me";

const person = {
  "@type": "Person",
  "@id": `${site}/#person`,
  name: profile.name,
  url: site,
  image: `${site}/images/profile.jpg`,
  jobTitle: "Software Engineer",
  sameAs: [profile.github, profile.linkedin, profile.x],
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  knowsAbout: ["Elixir", "Phoenix", "LiveView", "Go", "TypeScript", "PostgreSQL", "Load testing", "OpenAPI", "Open source"],
};

const code = (name: string, description: string, repo: string, docs: string) => ({
  "@type": "SoftwareSourceCode",
  name,
  description,
  codeRepository: repo,
  url: docs,
  programmingLanguage: "Elixir",
  author: { "@id": `${site}/#person` },
});

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site}/#website`, url: site, name: profile.name, publisher: { "@id": `${site}/#person` } },
    { "@type": "ProfilePage", "@id": `${site}/#profile`, url: site, mainEntity: { "@id": `${site}/#person` } },
    person,
    code(library.name, library.tagline, library.github, library.docs),
    code(infusion.name, infusion.tagline, infusion.github, infusion.docs),
    code(`${builtWithInfusion.twilio.name} (Elixir)`, builtWithInfusion.twilio.tagline, builtWithInfusion.twilio.github, builtWithInfusion.twilio.docs),
  ],
};
