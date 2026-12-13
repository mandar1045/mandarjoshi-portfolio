---
title: My load test found an N+1 query and named the line of code
description: A Phoenix feed with an Ecto N+1 query held 140 users. Stampede's probe found the query, counted it running 20 times per request and pointed at line 16 of the controller. With one query instead, the same app held 220 users, 57% more.
date: 2026-12-13
tags: Elixir, Phoenix, Ecto, PostgreSQL, Performance
project: stampede
---

A load test usually tells you *when* your app got slow: at 160 users, the p95 went over 100ms. It doesn't tell you *why*. For that you open a profiler, guess, change something and run it again.

I wanted [Stampede](/stampede) to answer the second question too. So I wrote a Phoenix app with a classic performance bug, an N+1 query, and checked whether a load test alone could find it, name the query, and point at the line of code that runs it.

## The app

A fresh Phoenix 1.8 app with Ecto and Postgres, seeded with 500 posts with 10 comments each. `GET /api/feed` returns the latest 20 posts with their comments, and loads the comments one post at a time:

```elixir
def index(conn, _params) do
  posts = Repo.all(from p in Post, order_by: [desc: p.id], limit: 20)

  feed =
    for post <- posts do
      comments = Repo.all(from c in Comment, where: c.post_id == ^post.id, order_by: c.id)
      %{id: post.id, title: post.title, comments: Enum.map(comments, & &1.body)}
    end

  json(conn, feed)
end
```

That `Repo.all` inside the `for` is line 16 of the controller. It runs once per post: 1 query for the posts, then 20 more for their comments, 21 in all for each request.

Everything ran on one laptop with 12 cores, each part pinned to its own cores with `taskset` so they wouldn't steal CPU from each other: the app on 6 cores, Postgres on 3 and the load test on 3.

## The test

The scenario requests the feed in a loop, and `--find-limit` adds 20 users at a time until the p95 goes over 100ms. `--probe` connects to the app's node and watches it from the inside, with no changes to the app:

```console
$ elixir --name loader@127.0.0.1 --cookie secret -S mix stampede.run \
    loadtest/feed.exs --probe app@127.0.0.1 --html feed.html --out feed.json
```

## What it found

The feed held 140 users. This is the verdict for the step that failed, as Stampede printed it:

```
  limit
    Held 140 VUs. At 160 VUs, http.request p95 was 110.23ms, over 100.00ms. The busiest
    processes spent 33% of their work in :erlang.port_command/3, called from anonymous fn/1 in
    PostappWeb.FeedController.index/2 (lib/postapp_web/controllers/feed_controller.ex:16). The
    query SELECT c0."id", c0."body", c0."post_id", c0."inserted_at", c0."updated_at" FROM
    "comments" AS c0 WHERE (c0."post_id" = $..., from anonymous fn/1 in
    PostappWeb.FeedController.index/2 (lib/postapp_web/controllers/feed_controller.ex:16), ran
    20 times per request, which is often an N+1: a query for each row, where one query for all
    of them would do. It went from 871µs to 5.94ms at p95
```

It found three things at once:

- **Where the time went.** The profiler sampled the busiest processes' stacks and found a third of their work in `:erlang.port_command/3`, which is where a process writes to a socket: here, queries going out to Postgres.
- **Which query.** Every Ecto query is timed by its SQL, so the comments query stood out, and its p95 grew almost sevenfold under load, from 871µs to 5.94ms.
- **Why.** Comparing the query count to the request count, it ran 20 times per request. That's the shape of an N+1, and the verdict says so, with the file and line: `feed_controller.ex:16`.

![Stampede's report for the N+1 feed: the functions the busiest processes were in, each with the line of the app's code that called it, and a flame graph](/images/stampede/report-profile-feed.png)

## The query wasn't slow. The waiting was.

Stampede also reads Postgres's own statistics from `pg_stat_statements`, which gave a surprising answer. Postgres's mean time for the comments query was **0.025ms**. Ecto's was **2.6ms**, about a hundred times longer.

Nearly all of that difference was waiting for a connection from Ecto's pool of 10. Each request held a connection 21 times instead of twice, so under load, requests spent most of their time queueing for the pool rather than running SQL. That's why an N+1 hurts more under load than it does on your laptop: each query is cheap, but they crowd the pool.

As a check that these numbers are real: in an earlier run, Ecto timed the comments query 1,371,280 times and Postgres counted 1,372,200, 0.07% apart. The difference is the queries still running when the test ended.

## The fix

One query for all the comments, grouped by post in memory:

```elixir
def fixed(conn, _params) do
  posts = Repo.all(from p in Post, order_by: [desc: p.id], limit: 20)
  ids = Enum.map(posts, & &1.id)

  comments =
    Repo.all(from c in Comment, where: c.post_id in ^ids, order_by: c.id)
    |> Enum.group_by(& &1.post_id)

  feed =
    for post <- posts do
      bodies = comments |> Map.get(post.id, []) |> Enum.map(& &1.body)
      %{id: post.id, title: post.title, comments: bodies}
    end

  json(conn, feed)
end
```

Ecto's `Repo.preload/2` does the same thing for you when the association is defined: one extra query for every post's comments, not one per post.

Same machine, same test:

| | Held | Queries per request | Comments query, p95 at the first step |
|---|---:|---:|---:|
| `/api/feed`, one query per post | 140 users | 21 | 871µs, for 10 comments |
| `/api/feed_fixed`, one query | **220 users** | **2** | 1.79ms, for 200 comments |

**57% more users**, and the verdict no longer mentions an N+1. The single comments query is a little slower on its own, since it returns 200 rows instead of 10, but there's one of it instead of twenty.

## What watching costs

A probe that slows the app down would skew its own results, so I measured it. At a fixed 1,000 requests a second (21,000 queries a second), over 40 seconds, three times each:

| | App CPU | Change |
|---|---:|---:|
| No probe | 169.6s | |
| Probe | 171.6s | +1.2% |
| Probe, profiling half the time | 175.8s | +3.6% |

About 1% for watching, and about 5% more while a profile runs. Profiles run for 5 seconds at the end of each `--find-limit` step, and that step is judged without those seconds. Every query here is timed, so an app making 21 queries per request is close to the most the probe can cost.

## Try it on your app

The app only needs a node name and a cookie:

```console
$ elixir --name app@127.0.0.1 --cookie secret -S mix phx.server
$ elixir --name loader@127.0.0.1 --cookie secret -S mix stampede.run loadtest/home.exs --find-limit --probe app@127.0.0.1
```

When a step fails, the verdict tells you what the app was doing: a busy CPU, a full pool, a slow database, or a query that runs once for every row. The app and every run above are in [`bench/inside`](https://github.com/mandar1045/stampede/tree/main/bench/inside), and the [probe guide](https://stampede.hexdocs.pm/probe.html) covers running it against real deployments.
