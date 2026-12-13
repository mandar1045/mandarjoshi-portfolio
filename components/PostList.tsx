import Link from "next/link";
import { longDate, type Post } from "@/lib/content";

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="post-item">
            <span className="post-item-meta">
              <time dateTime={post.date}>{longDate(post.date)}</time> · {post.minutes} min read
            </span>
            <span className="post-item-title">{post.title}</span>
            <span className="post-item-desc">{post.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
