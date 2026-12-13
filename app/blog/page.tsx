import Link from "next/link";
import { PostList } from "@/components/PostList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Blog",
  description:
    "Mandar Joshi writes about Elixir, Phoenix, load testing, API SDKs and open source: what was built, how it was measured, and what broke on the way.",
  path: "/blog",
});

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <>
      <SiteHeader current="/blog" />
      <main>
        <section className="page-hero">
          <div className="container narrow">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>Blog</span>
            </nav>
            <p className="eyebrow">Writing</p>
            <h1>Blog</h1>
            <p className="page-lede">
              Notes on Elixir, Phoenix, load testing, API SDKs and open source: what I built, how I measured it, and what
              broke on the way. Follow along with the <a href="/blog/rss.xml">RSS feed</a>.
            </p>
          </div>
        </section>
        <section className="section section-tight">
          <div className="container narrow">
            {posts.length > 0 ? <PostList posts={posts} /> : <p className="muted">The first post is on its way.</p>}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
