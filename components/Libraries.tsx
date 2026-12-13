// The library showcases, shared by the homepage and each library's own page.
import type { CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ago, minorVersion, number } from "@/lib/format";
import { builtWithInfusion, infusion, library } from "@/lib/profile";
import type { Snapshot } from "@/lib/types";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

type Result = { target: string; machine: string; held: string; unit: string };

export function Results({ results }: { results: Result[] }) {
  return (
    <div className="results">
      {results.map((r) => (
        <div key={r.held} className="result">
          <p className="result-num">{r.held}</p>
          <p className="result-unit">{r.unit}</p>
          <p className="result-target">{r.target}</p>
          <p className="result-machine">{r.machine}</p>
        </div>
      ))}
    </div>
  );
}

export function StampedeShowcase({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="showcase">
      <div className="showcase-copy">
        <div className="meta-row">
          <span className="tag tag-accent">v{snapshot.library.version}</span>
          <span className="meta">
            <Icon name="star" /> {number(snapshot.library.stars)}
          </span>
          <span className="meta">
            <Icon name="download" /> {number(snapshot.library.downloads)} downloads
          </span>
          <span className="meta">
            <Icon name="package" /> Hex
          </span>
        </div>
        <p className="showcase-desc">{library.description}</p>
        <ul className="feature-list">
          {library.features.map(({ flag, what }) => (
            <li key={what}>
              <span className="check" aria-hidden="true" />
              <span>
                {flag && <code>{flag}</code>} {what}
              </span>
            </li>
          ))}
        </ul>
        <div className="chips">
          {library.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <div className="hero-actions">
          <a className="btn btn-primary" href={library.github}>
            <Icon name="github" /> Source
          </a>
          <a className="btn" href={library.docs}>
            <Icon name="book-open" /> Docs
          </a>
          <a className="btn" href={library.hex}>
            <Icon name="package" /> Hex
          </a>
        </div>
      </div>

      <div className="terminal" aria-label="Example Stampede run">
        <div className="terminal-bar">
          <span />
          <span />
          <span />
          <p>loadtest/lobby.exs</p>
        </div>
        <pre>
          <code>
            <span className="ln" style={v({ "--l": 0 })}>
              <span className="t-dim"># mix.exs</span>
            </span>
            <span className="ln" style={v({ "--l": 1 })}>
              {"{"}
              <span className="t-atom">:stampede</span>, <span className="t-str">{`"~> ${minorVersion(snapshot.library.version)}"`}</span>
              {"}"}
            </span>
            <span className="ln" style={v({ "--l": 2 })}>
              {" "}
            </span>
            <span className="ln cmd" style={v({ "--l": 3 })}>
              <span className="t-prompt">$</span> <span className="type">mix stampede.run loadtest/lobby.exs</span>
              <span className="caret" aria-hidden="true" />
            </span>
            <span className="ln out" style={v({ "--l": 4 })}>
              <span className="t-bold">Demo.Chat ran for 15.0s</span>
            </span>
            <span className="ln out" style={v({ "--l": 5 })}>
              <span className="t-dim">{"  metric          count   rate/s      p95"}</span>
            </span>
            <span className="ln out" style={v({ "--l": 6 })}>
              {"  channel.join     6000   399.89  31.90ms"}
            </span>
            <span className="ln out" style={v({ "--l": 7 })}>
              {"  channel.push   139348  9287.39  11.27ms"}
            </span>
            <span className="ln out" style={v({ "--l": 8 })}>
              {"  ws.connect       6000   399.89  35.25ms"}
            </span>
            <span className="ln out" style={v({ "--l": 9 })}>
              <span className="t-dim">{"  thresholds"}</span>
            </span>
            <span className="ln out" style={v({ "--l": 10 })}>
              {"    "}
              <span className="t-ok">pass</span>
              {"  channel.join p95 <= 500ms"}
            </span>
            <span className="ln out" style={v({ "--l": 11 })}>
              {"    "}
              <span className="t-ok">pass</span>
              {"  iteration.errors count <= 0"}
            </span>
          </code>
        </pre>
      </div>
    </div>
  );
}

export function InfusionShowcase({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="showcase">
      <div className="showcase-copy">
        <div className="meta-row">
          <span className="tag tag-accent">v{snapshot.infusion.version}</span>
          <span className="meta">
            <Icon name="star" /> {number(snapshot.infusion.stars)}
          </span>
          <span className="meta">
            <Icon name="package" /> 2 packages on Hex
          </span>
        </div>
        <p className="showcase-desc">{infusion.description}</p>
        <ul className="feature-list">
          {infusion.features.map(({ flag, what }) => (
            <li key={what}>
              <span className="check" aria-hidden="true" />
              <span>
                {flag && <code>{flag}</code>} {what}
              </span>
            </li>
          ))}
        </ul>
        <div className="chips">
          {infusion.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <div className="hero-actions">
          <a className="btn btn-primary" href={infusion.github}>
            <Icon name="github" /> Source
          </a>
          <a className="btn" href={infusion.docs}>
            <Icon name="book-open" /> Docs
          </a>
          <a className="btn" href={infusion.hex}>
            <Icon name="package" /> Hex
          </a>
          <a className="btn" href={infusion.runtime}>
            <Icon name="package" /> Runtime
          </a>
        </div>
      </div>

      <div className="terminal" aria-label="Generating and using a GitHub SDK with Infusion">
        <div className="terminal-bar">
          <span />
          <span />
          <span />
          <p>github_sdk</p>
        </div>
        <pre>
          <code>
            <span className="ln" style={v({ "--l": 0 })}>
              <span className="t-dim"># mix.exs</span>
            </span>
            <span className="ln" style={v({ "--l": 1 })}>
              {"{"}
              <span className="t-atom">:infusion</span>, <span className="t-str">{`"~> ${minorVersion(snapshot.infusion.version)}"`}</span>, only: <span className="t-atom">:dev</span>
              {"}"}
            </span>
            <span className="ln" style={v({ "--l": 2 })}>
              {" "}
            </span>
            <span className="ln cmd" style={v({ "--l": 3 })}>
              <span className="t-prompt">$</span> <span className="type">mix infusion.gen api.github.com.json --name GitHub</span>
              <span className="caret" aria-hidden="true" />
            </span>
            <span className="ln out" style={v({ "--l": 4 })}>
              <span className="t-bold">Generated GitHub in github_sdk/</span>
            </span>
            <span className="ln out" style={v({ "--l": 5 })}>
              {"  1281 operations, 1015 schemas, 3058 files"}
            </span>
            <span className="ln" style={v({ "--l": 6 })}>
              {" "}
            </span>
            <span className="ln out" style={v({ "--l": 7 })}>
              <span className="t-prompt">iex&gt;</span> GitHub.Repos.get(<span className="t-str">&quot;elixir-lang&quot;</span>, <span className="t-str">&quot;elixir&quot;</span>)
            </span>
            <span className="ln out" style={v({ "--l": 8 })}>
              {"{"}<span className="t-atom">:ok</span>, %GitHub.Schemas.FullRepository{"{...}"}{"}"}
            </span>
            <span className="ln out" style={v({ "--l": 9 })}>
              <span className="t-prompt">iex&gt;</span> GitHub.Repos.list_for_org_all!(<span className="t-str">&quot;erlang&quot;</span>) |&gt; Enum.count()
            </span>
            <span className="ln out" style={v({ "--l": 10 })}>
              <span className="t-ok">23</span>
              <span className="t-dim">{"  # 3 pages, fetched as the stream is read"}</span>
            </span>
          </code>
        </pre>
      </div>
    </div>
  );
}

export function TwilioCard({ snapshot, linkToPage = false }: { snapshot: Snapshot; linkToPage?: boolean }) {
  const twilio = builtWithInfusion.twilio;
  return (
    <article className="sdk-card">
      <div className="sdk-copy">
        <header className="sdk-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={twilio.logo} alt="" width={44} height={44} className="logo logo-lg" />
          <div>
            <h4>
              <a href={twilio.github}>{twilio.name}</a>
            </h4>
            <p className="muted">{twilio.tagline}</p>
          </div>
          <span className="tag tag-accent">v{snapshot.twilio.version}</span>
        </header>
        <div className="meta-row">
          <span className="meta">
            <Icon name="star" /> {number(snapshot.twilio.stars)}
          </span>
          <span className="meta">
            <Icon name="download" /> {number(snapshot.twilio.downloads)} downloads
          </span>
          {snapshot.twilio.releasedOn && (
            <span className="meta">
              <Icon name="package" /> released {ago(snapshot.twilio.releasedOn)}
            </span>
          )}
        </div>
        <p className="sdk-desc">{twilio.description}</p>
        <dl className="sdk-facts">
          {twilio.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
        <div className="chips chips-sm">
          {twilio.features.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <div className="hero-actions">
          <a className="btn btn-primary" href={twilio.github}>
            <Icon name="github" /> Source
          </a>
          <a className="btn" href={twilio.hex}>
            <Icon name="package" /> Hex
          </a>
          <a className="btn" href={twilio.docs}>
            <Icon name="book-open" /> Docs
          </a>
          {linkToPage && (
            <Link className="project-link" href="/twilio">
              Everything about it <Icon name="arrow-up-right" />
            </Link>
          )}
          <a className="project-link" href={twilio.spec}>
            Twilio&apos;s OpenAPI spec <Icon name="arrow-up-right" />
          </a>
        </div>
      </div>

      <div className="terminal sdk-terminal" aria-label="Sending a message with the Twilio SDK">
        <div className="terminal-bar">
          <span />
          <span />
          <span />
          <p>twilio</p>
        </div>
        <pre>
          <code>
            <span className="ln" style={v({ "--l": 0 })}>
              <span className="t-dim"># mix.exs</span>
            </span>
            <span className="ln" style={v({ "--l": 1 })}>
              {"{"}
              <span className="t-atom">:twilio</span>, <span className="t-str">{`"~> ${minorVersion(snapshot.twilio.version)}"`}</span>
              {"}"}
            </span>
            <span className="ln" style={v({ "--l": 2 })}>
              {" "}
            </span>
            <span className="ln" style={v({ "--l": 3 })}>
              <span className="t-prompt">iex&gt;</span> {"{"}<span className="t-atom">:ok</span>, message{"}"} =
            </span>
            <span className="ln" style={v({ "--l": 4 })}>
              {"...>   Twilio.Messages.create("}
            </span>
            <span className="ln" style={v({ "--l": 5 })}>
              {"...>     to: "}<span className="t-str">&quot;+15558675310&quot;</span>,
            </span>
            <span className="ln" style={v({ "--l": 6 })}>
              {"...>     from: "}<span className="t-str">&quot;+15017122661&quot;</span>,
            </span>
            <span className="ln" style={v({ "--l": 7 })}>
              {"...>     body: "}<span className="t-str">&quot;Hello from Elixir&quot;</span>
            </span>
            <span className="ln" style={v({ "--l": 8 })}>
              {"...>   )"}
            </span>
            <span className="ln" style={v({ "--l": 9 })}>
              <span className="t-prompt">iex&gt;</span> message.status
            </span>
            <span className="ln" style={v({ "--l": 10 })}>
              <span className="t-str">&quot;queued&quot;</span>
            </span>
          </code>
        </pre>
      </div>
    </article>
  );
}
