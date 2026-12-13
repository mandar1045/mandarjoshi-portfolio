import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { PostList } from "@/components/PostList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPost, getPosts, longDate } from "@/lib/content";
import { profile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { postData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

// Every post is built ahead of time; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    article: { published: post.date, updated: post.updated, tags: post.tags },
  });
}

// The library a post is about, for the box under it.
const libraries: Record<string, { name: string; href: string; blurb: string }> = {
  stampede: { name: "Stampede", href: "/stampede", blurb: "Load testing for Phoenix, Channels and LiveView." },
  infusion: { name: "Infusion", href: "/infusion", blurb: "Elixir SDKs, generated from any OpenAPI spec." },
  twilio: { name: "twilio", href: "/twilio", blurb: "Twilio's REST API for Elixir." },
};

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const lib = post.project ? libraries[post.project] : undefined;
  const more = getPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <>
      <JsonLd data={postData(post)} />
      <SiteHeader current="/blog" />
      <main>
        <article>
          <header className="page-hero post-hero">
            <div className="container narrow">
              <nav className="crumbs" aria-label="Breadcrumb">
                <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/blog">Blog</Link>
              </nav>
              <h1>{post.title}</h1>
              <p className="post-meta">
                <time dateTime={post.date}>{longDate(post.date)}</time> · {post.minutes} min read
                {post.updated && (
                  <>
                    {" "}
                    · updated <time dateTime={post.updated}>{longDate(post.updated)}</time>
                  </>
                )}
              </p>
              {post.tags.length > 0 && (
                <div className="chips chips-sm">
                  {post.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </header>

          <div className="container narrow">
            <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

            {lib && (
              <Link className="post-library" href={lib.href}>
                <span className="eyebrow">The library</span>
                <span className="post-library-name">
                  {lib.name} <Icon name="arrow-up-right" />
                </span>
                <span className="muted">{lib.blurb}</span>
              </Link>
            )}

            <aside className="author">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/profile.jpg" alt="" width={56} height={56} />
              <div>
                <p className="author-name">
                  <Link href="/">{profile.name}</Link>
                </p>
                <p className="muted">
                  Software engineer working on Elixir, backend systems and open source. Find me on{" "}
                  <a href={profile.github}>GitHub</a>, <a href={profile.linkedin}>LinkedIn</a> and{" "}
                  <a href={profile.x}>X</a>.
                </p>
              </div>
            </aside>
          </div>
        </article>

        {more.length > 0 && (
          <section className="section">
            <div className="container narrow">
              <h2 className="subhead">More posts</h2>
              <PostList posts={more} />
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
