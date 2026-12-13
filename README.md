# mandarjoshi.me

My personal site, built with Next.js and deployed on Vercel: the homepage, a page for each library
(`/stampede`, `/infusion`, `/twilio`) and a blog, plus a stylesheet and a small script that only
adds animations.

The open source section is built from the GitHub and Hex APIs. `lib/github.ts` fetches merged and
open PRs, issue counts, the contribution calendar and Stampede stats; Next.js caches the page and
rebuilds it at most once an hour. If GitHub can't be reached or rate-limits a request, that piece
falls back to `lib/data/snapshot.json`, so the page always renders.

## Writing a post

Add a Markdown file to `content/blog/`. Its name becomes the URL, so
`content/blog/my-post.md` is served at `/blog/my-post`. It starts with a frontmatter block:

```md
---
title: How I load tested one Phoenix server with 2 million concurrent users
description: One or two sentences. This is what search results and link previews show.
date: 2026-12-13
tags: Elixir, Phoenix, Load testing
project: stampede
---
```

`project` (optional) links the post and a library page both ways: `stampede`, `infusion` or
`twilio`. `updated: YYYY-MM-DD` marks an edit, and `draft: true` keeps a post out of the built
site while still showing it in `npm run dev`. Images go in `public/images/` and are linked as
`/images/...`.

The blog index, the homepage's "From the blog" section, `/blog/rss.xml`, `/sitemap.xml` and each
post's link preview image all pick the post up on the next deploy. The library pages' long-form
text lives the same way in `content/projects/`.

## Visitor log

`public/js/app.js` sends a small beacon on each page view to `/api/visit`, which records
the time, page, where the visit came from (referrer or `?ref=`/`utm_source` tag), city and
country (from Vercel's geolocation headers), the company or network behind the IP
(via ipapi.co), and the device and browser. Raw IP addresses are never stored; a salted
hash recognises repeat visitors. Bots are flagged and left out of the dashboard.

`/admin` shows the numbers and a "who visited" table. It's protected by `ADMIN_PASSWORD`,
and being signed in also stops your own visits from being counted. The table schema is in
`supabase/migrations/`.

The dashboard filters known internet, mobile, hosting, cloud and VPN providers out of
the company summary and visitor table, including existing visits. Company sections
appear only when a company name remains. This is a best-effort name filter, not a
verified employer lookup: unfamiliar providers may still appear, and companies that
also operate public networks may be hidden. The underlying visit log is unchanged.

## Running locally

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint && npm run typecheck
npm run snapshot   # refresh lib/data/snapshot.json (set GITHUB_TOKEN to avoid rate limits)
```

## Layout

| Path | What |
| --- | --- |
| `app/page.tsx` | The homepage |
| `app/stampede/`, `app/infusion/`, `app/twilio/` | Library pages, with their text in `content/projects/` |
| `app/blog/` | The blog index, posts and RSS feed, from `content/blog/` |
| `components/Libraries.tsx` | The library showcases, shared by the homepage and library pages |
| `lib/content.ts` | Reads and renders the Markdown in `content/` |
| `lib/seo.ts`, `lib/structured-data.ts`, `lib/og.tsx` | Page metadata, schema.org data and link preview images |
| `app/globals.css` | All styles, light and dark themes |
| `public/js/app.js` | Scroll reveals, count-ups, rotating phrase, clock, nav highlight |
| `lib/profile.ts` | Bio, experience, projects, the Stampede write-up |
| `lib/contributions.ts` | Project names, excluded repos, hand-picked highlight PRs |
| `lib/github.ts` | GitHub and Hex fetching, with the snapshot fallback |
| `lib/calendar.ts` | Contribution graph layout and streaks |
| `lib/visits.ts`, `app/api/visit/` | Recording visits |
| `app/admin/`, `lib/visit-stats.ts` | The private visitor dashboard |
| `resume/` | LaTeX sources for the resume and CV |

## Deploying

Pushes to `main` deploy on Vercel. Environment variables:

| Variable | |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | The Supabase project holding the visit log |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `VISITOR_SALT` | Any long random string, used to hash visitor IPs |
| `GITHUB_TOKEN` | Optional. GitHub allows 60 unauthenticated requests an hour per IP and Vercel's IPs are shared; a fine-grained token with no extra permissions is enough |
