// The layout of each library's page: a heading, the same showcase as the
// homepage, the long-form write-up from content/projects/, and related posts.
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { PostList } from "@/components/PostList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SectionHead } from "@/components/ui";
import { postsAbout, type Page } from "@/lib/content";

export function LibraryPage({
  page,
  name,
  eyebrow,
  data,
  children,
}: {
  page: Page;
  name: string;
  eyebrow: string;
  data: object;
  children: ReactNode;
}) {
  const posts = postsAbout(page.slug);
  return (
    <>
      <JsonLd data={data} />
      <SiteHeader current={`/${page.slug}`} />
      <main>
        <section className="page-hero">
          <div className="container">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>{name}</span>
            </nav>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{page.heading}</h1>
            <p className="page-lede">{page.lede}</p>
          </div>
        </section>

        <section className="section section-tight">
          <div className="container">{children}</div>
        </section>

        <section className="section">
          <div className="container narrow">
            <article className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
          </div>
        </section>

        {posts.length > 0 && (
          <section className="section">
            <div className="container narrow">
              <SectionHead
                eyebrow="Writing"
                title={`Posts about ${name}`}
                action={
                  <Link className="project-link" href="/blog">
                    All posts <Icon name="arrow-up-right" />
                  </Link>
                }
              />
              <PostList posts={posts} />
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
