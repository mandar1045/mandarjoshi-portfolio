import { InfusionShowcase, Results } from "@/components/Libraries";
import { LibraryPage } from "@/components/LibraryPage";
import { getPage } from "@/lib/content";
import { getSnapshot } from "@/lib/github";
import { infusion } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { libraryData } from "@/lib/structured-data";

// Rebuilt at most once an hour, for fresh stars, downloads and version.
export const revalidate = 3600;

const page = getPage("infusion");

export const metadata = pageMetadata({ title: page.title, description: page.description, path: "/infusion" });

export default async function InfusionPage() {
  const snapshot = await getSnapshot();
  return (
    <LibraryPage
      page={page}
      name={infusion.name}
      eyebrow="Elixir library · Code generation"
      data={libraryData({ ...infusion, description: page.description, path: "/infusion" })}
    >
      <InfusionShowcase snapshot={snapshot} />
      <Results results={infusion.results} />
    </LibraryPage>
  );
}
