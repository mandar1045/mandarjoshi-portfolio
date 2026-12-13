// Blog posts and the long-form library pages, written as Markdown in content/.
// Each file starts with a frontmatter block of `key: value` lines between `---` lines.

import fs from "node:fs";
import path from "node:path";
import { Marked, type Tokens } from "marked";

const root = path.join(process.cwd(), "content");

export type Post = {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  updated?: string;
  tags: string[];
  /** The library a post is about, such as "stampede", to link the two. */
  project?: string;
  draft: boolean;
  html: string;
  minutes: number;
};

export type Page = {
  slug: string;
  /** For the <title> and search results. */
  title: string;
  description: string;
  /** The page's own <h1> and the paragraph under it. */
  heading: string;
  lede: string;
  html: string;
};

function parse(file: string): { meta: Record<string, string>; body: string } {
  const text = fs.readFileSync(file, "utf8");
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) throw new Error(`${file} has no frontmatter block`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, "$1");
  }
  return { meta, body: text.slice(match[0].length) };
}

function required(meta: Record<string, string>, key: string, file: string): string {
  if (!meta[key]) throw new Error(`${file} needs a "${key}" in its frontmatter`);
  return meta[key];
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const marked = new Marked({
  gfm: true,
  renderer: {
    // Headings get ids so a section can be linked to.
    heading({ tokens, depth }: Tokens.Heading) {
      const inner = this.parser.parseInline(tokens);
      if (depth === 1) return `<h1>${inner}</h1>\n`;
      const id = slugify(inner);
      return `<h${depth} id="${id}"><a class="anchor" href="#${id}">${inner}</a></h${depth}>\n`;
    },
    image({ href, title, text }: Tokens.Image) {
      const attr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      const t = title ? ` title="${attr(title)}"` : "";
      return `<img src="${attr(href)}" alt="${attr(text)}"${t} loading="lazy" decoding="async">`;
    },
    // Tables scroll sideways on narrow screens instead of widening the page.
    table(token: Tokens.Table) {
      const cell = (c: Tokens.TableCell, tag: "th" | "td") => {
        const align = c.align ? ` style="text-align:${c.align}"` : "";
        return `<${tag}${align}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      };
      const head = `<tr>${token.header.map((c) => cell(c, "th")).join("")}</tr>`;
      const rows = token.rows.map((r) => `<tr>${r.map((c) => cell(c, "td")).join("")}</tr>`).join("");
      return `<div class="table-wrap"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>\n`;
    },
  },
});

const render = (markdown: string) => marked.parse(markdown, { async: false });

const minutes = (markdown: string) => Math.max(1, Math.round(markdown.split(/\s+/).length / 220));

function readPost(slug: string): Post {
  const file = path.join(root, "blog", `${slug}.md`);
  const { meta, body } = parse(file);
  return {
    slug,
    title: required(meta, "title", file),
    description: required(meta, "description", file),
    date: required(meta, "date", file),
    updated: meta.updated || undefined,
    tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
    project: meta.project || undefined,
    draft: meta.draft === "true",
    html: render(body),
    minutes: minutes(body),
  };
}

/** Published posts, newest first. Drafts show up only in `npm run dev`. */
export function getPosts(): Post[] {
  const dir = path.join(root, "blog");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => readPost(f.slice(0, -3)))
    .filter((p) => !p.draft || process.env.NODE_ENV === "development")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function postsAbout(project: string): Post[] {
  return getPosts().filter((p) => p.project === project);
}

/** A library page's long-form content, from content/projects/<slug>.md. */
export function getPage(slug: string): Page {
  const file = path.join(root, "projects", `${slug}.md`);
  const { meta, body } = parse(file);
  return {
    slug,
    title: required(meta, "title", file),
    description: required(meta, "description", file),
    heading: required(meta, "heading", file),
    lede: required(meta, "lede", file),
    html: render(body),
  };
}

/** "December 13, 2026" from "2026-12-13". */
export function longDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
