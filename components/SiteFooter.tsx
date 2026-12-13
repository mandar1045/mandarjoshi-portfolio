import type { ReactNode } from "react";
import Link from "next/link";

export function SiteFooter({ children }: { children?: ReactNode }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          © {new Date().getFullYear()} Mandar Joshi · <Link href="/blog">Blog</Link> ·{" "}
          <a href="/blog/rss.xml">RSS</a>
        </p>
        <p>
          {children}
          {children && " · "}
          <a href="https://github.com/mandar1045/mandarjoshi-portfolio">Source</a>
        </p>
      </div>
    </footer>
  );
}
