import type { Metadata } from "next";
import Link from "next/link";
import { ContributionGraph } from "@/components/ContributionGraph";
import { InfusionShowcase, Results, StampedeShowcase, TwilioCard } from "@/components/Libraries";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { PostList } from "@/components/PostList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SectionHead, Status } from "@/components/ui";
import { buildCalendar } from "@/lib/calendar";
import { getPosts } from "@/lib/content";
import { highlights as getHighlights, latest as getLatest, projectName, projects as getProjects } from "@/lib/contributions";
import {
  ago,
  cleanTitle,
  inlineCode,
  localTime,
  prRef,
  searchUrl,
  sentence,
  shortDate,
} from "@/lib/format";
import { getSnapshot } from "@/lib/github";
import { feed } from "@/lib/seo";
import { profilePageData } from "@/lib/structured-data";
import {
  education,
  experience,
  infusion,
  library,
  profile,
  projects as builds,
  skills,
} from "@/lib/profile";

export const metadata: Metadata = { alternates: { canonical: "/", types: feed } };

// Rebuilt at most once an hour with fresh GitHub and Hex data.
export const revalidate = 3600;

export default async function Home() {
  const snapshot = await getSnapshot();
  const projects = getProjects(snapshot);
  const highlights = getHighlights(snapshot);
  const latest = getLatest(snapshot);
  const calendar = buildCalendar(snapshot.calendar);
  const user = profile.githubUser;
  const fetched = snapshot.fetchedAt.slice(0, 10);
  // The library released most recently goes in the "Latest release" card.
  const releases = [
    { name: library.name, hex: library.hex, stats: snapshot.library },
    { name: infusion.name, hex: infusion.hex, stats: snapshot.infusion },
  ];
  const posts = getPosts().slice(0, 3);
  const newest = releases.reduce((a, b) => ((b.stats.releasedOn ?? "") > (a.stats.releasedOn ?? "") ? b : a));

  return (
    <>
      <JsonLd data={profilePageData} />
      <SiteHeader home />

      <main id="top">
        <section id="about" className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow-pill">
                <span className="logo-stack">
                  {projects
                    .slice(0, 3)
                    .filter((p) => p.logo)
                    .map((p) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={p.name} src={p.logo!} alt="" width={20} height={20} />
                    ))}
                </span>
                Contributing to {sentence(projects.slice(0, 3).map((p) => p.name))}
              </p>
              <h1>Mandar Joshi</h1>
              <p className="hero-title">
                Software engineer working on{" "}
                <span className="hl">backend systems</span>
                <br className="br-wide" /> and the <span className="hl">open source infrastructure</span> they run on.
              </p>
              <p className="hero-lede">
                I fix bugs in Supabase Realtime, the Elixir formatter and FOSSology, covering auth security, API
                performance, memory safety and developer tooling. I also wrote and maintain{" "}
                <a href="#stampede">Stampede</a>, a load-testing library for Phoenix, and{" "}
                <a href="#infusion">Infusion</a>, which generates Elixir SDKs from OpenAPI specs.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href={profile.github}>
                  <Icon name="github" /> View my GitHub
                </a>
                <a className="btn" href={profile.resume}>
                  <Icon name="file-text" /> Resume
                </a>
                <a className="icon-btn bordered" href={profile.linkedin} aria-label="LinkedIn">
                  <Icon name="linkedin" />
                </a>
                <a className="icon-btn bordered" href={profile.x} aria-label="X">
                  <Icon name="x" />
                </a>
                <a className="icon-btn bordered" href={`mailto:${profile.email}`} aria-label="Email">
                  <Icon name="mail" />
                </a>
              </div>
            </div>

            <figure className="hero-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/profile.jpg" alt="Mandar Joshi" width={400} height={400} />
              <figcaption>
                <span className="status-dot" />
                {profile.badge}
              </figcaption>
            </figure>
          </div>

          <div className="container">
            <section className="now" aria-label="What I'm up to">
              <a className="now-cell" href={newest.hex}>
                <span className="now-label">
                  <Icon name="package" /> Latest release
                </span>
                <span className="now-main">
                  {newest.name} v{newest.stats.version}
                </span>
                <span className="now-sub">
                  on Hex{newest.stats.releasedOn && <span> · {ago(newest.stats.releasedOn)}</span>}
                </span>
              </a>
              {latest.merged && (
                <a className="now-cell" href={latest.merged.url}>
                  <span className="now-label">
                    <Icon name="git-merge" /> Latest merge
                  </span>
                  <span className="now-main">{inlineCode(cleanTitle(latest.merged.title))}</span>
                  <span className="now-sub">
                    {projectName(latest.merged)} · {ago(latest.merged.date)}
                  </span>
                </a>
              )}
              {latest.open && (
                <a className="now-cell" href={latest.open.url}>
                  <span className="now-label">
                    <span className="live-dot" aria-hidden="true" /> In review
                  </span>
                  <span className="now-main">{inlineCode(cleanTitle(latest.open.title))}</span>
                  <span className="now-sub">
                    {projectName(latest.open)} · opened {ago(latest.open.date)}
                  </span>
                </a>
              )}
              <div className="now-cell">
                <span className="now-label">
                  <Icon name="clock" /> Local time
                </span>
                <span className="now-main now-clock" data-clock="Asia/Kolkata" suppressHydrationWarning>
                  {localTime()}
                </span>
                <span className="now-sub">{profile.timezone}</span>
              </div>
            </section>
          </div>
        </section>

        <section id="stampede" className="section">
          <div className="container">
            <SectionHead
              eyebrow="Library"
              title="Stampede"
              action={
                <Link className="project-link" href="/stampede">
                  Everything about Stampede <Icon name="arrow-up-right" />
                </Link>
              }
            >
              {library.tagline}
            </SectionHead>

            <StampedeShowcase snapshot={snapshot} />

            <Results results={library.results} />
          </div>
        </section>

        <section id="infusion" className="section">
          <div className="container">
            <SectionHead
              eyebrow="Library"
              title="Infusion"
              action={
                <Link className="project-link" href="/infusion">
                  Everything about Infusion <Icon name="arrow-up-right" />
                </Link>
              }
            >
              {infusion.tagline}
            </SectionHead>

            <InfusionShowcase snapshot={snapshot} />

            <Results results={infusion.results} />

            <div className="built" id="built-with-infusion">
              <h3 className="subhead">Built with Infusion</h3>
              <TwilioCard snapshot={snapshot} linkToPage />
            </div>
          </div>
        </section>

        <section id="open-source" className="section">
          <div className="container">
            <SectionHead
              eyebrow="Open source"
              title="Upstream contributions"
              action={
                <a className="btn btn-small" href={searchUrl(user)}>
                  All PRs on GitHub <Icon name="arrow-up-right" />
                </a>
              }
            >
              Bugs fixed in the projects other teams depend on. Numbers are pulled live from GitHub.
            </SectionHead>

            <ContributionGraph calendar={calendar} />

            <div className="highlights">
              {highlights.map((project) => (
                <article key={project.name} className="project-card">
                  <header className="project-head">
                    {project.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.logo} alt="" width={44} height={44} className="logo logo-lg" />
                    )}
                    <div className="project-id">
                      <h3>{project.name}</h3>
                      <p className="muted">{inlineCode(project.subtitle)}</p>
                    </div>
                    <div className="pills">
                      <span className="pill pill-merged">
                        <Icon name="git-merge" /> {project.merged} merged
                      </span>
                      {project.open > 0 && (
                        <span className="pill">
                          <Icon name="git-pull-request" /> {project.open} in review
                        </span>
                      )}
                      {project.issues > 0 && (
                        <span className="pill">
                          <Icon name="circle-dot" /> {project.issues} issues
                        </span>
                      )}
                    </div>
                  </header>

                  <ul className="picks">
                    {project.highlights.map((item) => (
                      <li key={item.pr.url}>
                        <a className="pick" href={item.pr.url}>
                          <span className="pick-meta">
                            <span className="pr-ref">{prRef(item.pr)}</span>
                            <Status state={item.state} />
                          </span>
                          <span className="pick-title">{inlineCode(item.headline)}</span>
                          <span className="pick-note">{inlineCode(item.note)}</span>
                          <span className="pick-go">
                            View pull request <Icon name="arrow-up-right" />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>

                  <footer className="project-foot">
                    {project.tech.length > 0 && (
                      <div className="chips chips-sm">
                        {project.tech.map((t) => (
                          <span key={t} className="chip">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <a className="project-link" href={searchUrl(user, project.owners)}>
                      All {project.name} PRs <Icon name="arrow-up-right" />
                    </a>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="section">
          <div className="container">
            <SectionHead eyebrow="Experience" title="Where I've worked" />
            <ol className="timeline">
              {experience.map((job) => (
                <li key={job.role} className="timeline-item">
                  <span className="timeline-dot" aria-hidden="true" />
                  <div className="card">
                    <header className="entry-head">
                      <div>
                        <h4>{job.role}</h4>
                        <p className="muted">{job.company}</p>
                      </div>
                      <span className="date-chip">{job.date}</span>
                    </header>
                    <ul className="bullets">
                      {job.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <div className="chips chips-sm">
                      {job.stack.map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="container">
            <SectionHead eyebrow="Projects" title="Things I've built" />
            <div className="project-grid">
              {builds.map((project) => (
                <article key={project.name} className="card build-card">
                  <header className="entry-head">
                    <div>
                      <h4>{project.name}</h4>
                      <p className="muted">{project.what}</p>
                    </div>
                    <div className="build-links">
                      {project.source && (
                        <a className="icon-btn bordered" href={project.source} aria-label={`${project.name} source`}>
                          <Icon name="github" />
                        </a>
                      )}
                      <a className="icon-btn bordered" href={project.url} aria-label={`Visit ${project.name}`}>
                        <Icon name="arrow-up-right" />
                      </a>
                    </div>
                  </header>
                  <ul className="bullets">
                    {project.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <div className="chips chips-sm">
                    {project.stack.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="background" className="section">
          <div className="container">
            <SectionHead eyebrow="Background" title="Education and skills" />
            <div className="background-grid">
              <article className="card edu-card">
                <p className="eyebrow">Education</p>
                <h4>{education.school}</h4>
                <p>{education.degree}</p>
                <p className="muted">
                  {education.date} · {education.location}
                </p>
                <p className="muted small">{education.coursework}</p>
              </article>
              <article className="card">
                {skills.map(([label, items]) => (
                  <div key={label} className="skill-group">
                    <p className="eyebrow">{label}</p>
                    <div className="chips">
                      {items.map((item) => (
                        <span key={item} className="chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </article>
            </div>
          </div>
        </section>

        {posts.length > 0 && (
          <section id="writing" className="section">
            <div className="container">
              <SectionHead
                eyebrow="Writing"
                title="From the blog"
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

        <section className="section">
          <div className="container">
            <div className="cta">
              <div>
                <h2>
                  Let&apos;s <span>talk</span>
                </h2>
                <p>For roles, collaborations, or a bug you can&apos;t pin down, email is the fastest way to reach me.</p>
              </div>
              <div className="hero-actions">
                <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                  <Icon name="mail" /> {profile.email}
                </a>
                <a className="btn" href={profile.linkedin}>
                  <Icon name="linkedin" /> LinkedIn
                </a>
                <a className="btn" href={profile.x}>
                  <Icon name="x" /> X
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter>
        GitHub data refreshed hourly, last on{" "}
        <time dateTime={snapshot.fetchedAt}>
          {shortDate(fetched)}, {fetched.slice(0, 4)}
        </time>
      </SiteFooter>
    </>
  );
}
