import { Results, StampedeShowcase } from "@/components/Libraries";
import { LibraryPage } from "@/components/LibraryPage";
import { getPage } from "@/lib/content";
import { getSnapshot } from "@/lib/github";
import { library } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { libraryData } from "@/lib/structured-data";

// Rebuilt at most once an hour, for fresh stars, downloads and version.
export const revalidate = 3600;

const page = getPage("stampede");

export const metadata = pageMetadata({ title: page.title, description: page.description, path: "/stampede" });

export default async function StampedePage() {
  const snapshot = await getSnapshot();
  return (
    <LibraryPage
      page={page}
      name={library.name}
      eyebrow="Elixir library · Load testing"
      data={libraryData({ ...library, description: page.description, path: "/stampede" })}
    >
      <StampedeShowcase snapshot={snapshot} />
      <Results results={library.results} />
    </LibraryPage>
  );
}
