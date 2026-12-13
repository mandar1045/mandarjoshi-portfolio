import { getPost, getPosts, longDate } from "@/lib/content";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "The post's title";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return ogImage({
    eyebrow: "Blog",
    title: post?.title ?? "Mandar Joshi's blog",
    footer: post ? `Mandar Joshi · ${longDate(post.date)}` : "Mandar Joshi",
  });
}
