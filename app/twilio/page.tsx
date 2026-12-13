import { TwilioCard } from "@/components/Libraries";
import { LibraryPage } from "@/components/LibraryPage";
import { getPage } from "@/lib/content";
import { getSnapshot } from "@/lib/github";
import { builtWithInfusion } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { libraryData } from "@/lib/structured-data";

// Rebuilt at most once an hour, for fresh stars, downloads and version.
export const revalidate = 3600;

const page = getPage("twilio");
const twilio = builtWithInfusion.twilio;

export const metadata = pageMetadata({ title: page.title, description: page.description, path: "/twilio" });

export default async function TwilioPage() {
  const snapshot = await getSnapshot();
  return (
    <LibraryPage
      page={page}
      name={twilio.name}
      eyebrow="Elixir library · Built with Infusion"
      data={libraryData({ ...twilio, description: page.description, path: "/twilio" })}
    >
      <TwilioCard snapshot={snapshot} />
    </LibraryPage>
  );
}
