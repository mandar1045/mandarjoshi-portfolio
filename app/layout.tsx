import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { structuredData } from "@/lib/structured-data";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400", "500", "600", "700", "800"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500"] });

const description =
  "Mandar Joshi is a software engineer contributing to Supabase, FOSSology and Elixir, and the author of two Elixir libraries: Stampede, for load testing Phoenix, and Infusion, an SDK generator.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mandarjoshi.me"),
  title: "Mandar Joshi · Software Engineer",
  description,
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Mandar Joshi · Software Engineer",
    description: "Open source work on Supabase, FOSSology and Elixir, plus Stampede, a load-testing library for Phoenix, and Infusion, an Elixir SDK generator.",
    url: "https://mandarjoshi.me",
    type: "website",
    images: [{ url: "/images/profile.jpg", width: 400, height: 400, alt: "Mandar Joshi" }],
  },
  twitter: {
    card: "summary",
    creator: "@Mandarjoshi1045",
    title: "Mandar Joshi · Software Engineer",
    description,
    images: ["/images/profile.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        {children}
        <Script src="/js/app.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
