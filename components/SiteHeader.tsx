import Link from "next/link";
import { Icon } from "@/components/Icon";
import { profile } from "@/lib/profile";

// On the homepage the section links scroll; elsewhere they lead back to it.
// `current` marks the page being shown, such as "/blog".
export function SiteHeader({ home = false, current }: { home?: boolean; current?: string }) {
  const section = (id: string) => (home ? `#${id}` : `/#${id}`);
  const links = [
    { href: home ? "#stampede" : "/stampede", label: "Stampede" },
    { href: home ? "#infusion" : "/infusion", label: "Infusion" },
    { href: section("open-source"), label: "Open source" },
    { href: section("experience"), label: "Experience" },
    { href: section("projects"), label: "Projects" },
    { href: "/blog", label: "Blog" },
  ];

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href={home ? "#top" : "/"} className="brand">
          <span className="brand-mark">MJ</span>
          <span className="brand-name">Mandar Joshi</span>
        </Link>
        <nav className="nav-links" aria-label={home ? "Sections" : "Site"}>
          {links.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              className={current && href.startsWith(current) ? "active" : undefined}
              aria-current={current && href.startsWith(current) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <a className="icon-btn" href={profile.github} aria-label="GitHub">
            <Icon name="github" />
          </a>
          <a className="icon-btn" href={profile.x} aria-label="X">
            <Icon name="x" />
          </a>
          <a className="btn btn-small" href={profile.resume}>
            <Icon name="file-text" /> Resume
          </a>
        </div>
      </div>
    </header>
  );
}
