---
title: Stampede, load testing for Phoenix Channels and LiveView
description: Stampede is an open source Elixir library for load testing Phoenix apps over Channels, LiveView, HTTP and WebSockets. Find how many users your app holds, see inside it under load, and fail CI when it gets slower.
heading: Load testing for Phoenix, Channels and LiveView
lede: Stampede is an open source Elixir library that load tests Phoenix apps the way real users use them. It speaks the Channels protocol and knows how a LiveView session starts, so a scenario is just what a user does.
---

## Why I built it

I wanted to see how a real-time Phoenix app held up with hundreds of people in one channel. Generic load testers see a channel as just another WebSocket, so the scripts end up building `phx_join` messages, refs and heartbeats by hand. And "how do I load test LiveView?" keeps coming up on Elixir Forum without a good answer.

So I wrote the tool I wanted. Every virtual user (VU) is a BEAM process, so one laptop holds thousands of connections, and when it can't, more machines join over Erlang distribution.

## Quick start

With [Igniter](https://hexdocs.pm/igniter), which also writes a first scenario to `loadtest/home.exs`:

```console
$ mix igniter.install stampede
```

Or add it yourself. You'll need Elixir 1.18 or newer:

```elixir
{:stampede, "~> 1.5", only: [:dev, :test]}
```

A scenario is a module with a `run/1`, which each VU calls over and over. `mix stampede.gen.scenario Lobby --channels` writes one for you (`--live`, `--websocket` and plain HTTP too). By hand, it looks like this:

```elixir
defmodule MyApp.Load.Lobby do
  use Stampede.Scenario

  @impl true
  def options do
    [
      stages: [{[second: 30], 500}, {[minute: 1], 500}, {[second: 10], 0}],
      thresholds: [{"channel.join", p95: 250}, {"iteration.errors", count: 0}]
    ]
  end

  @impl true
  def run(vu) do
    {:ok, socket} = Stampede.Channels.connect("ws://localhost:4000/socket")
    {:ok, _reply} = Stampede.Channels.join(socket, "room:lobby")

    for _ <- 1..10 do
      {:ok, _reply} = Stampede.Channels.push(socket, "room:lobby", "new_msg", %{body: "hi from #{vu.id}"})
      Process.sleep(1_000)
    end
  end
end
```

Run it with a live dashboard on http://127.0.0.1:4040:

```console
$ mix stampede.run loadtest/lobby.exs --dashboard
```

That ramps up to 500 VUs over 30 seconds, holds them for a minute and ramps down. A failed threshold makes the task exit with status 1, so it works in CI as it is.

## Find how many users your app can handle

The real question is usually "how many users can it handle?", so Stampede answers it directly:

```console
$ mix stampede.run loadtest/lobby.exs --find-limit
```

It adds users a step at a time and checks your thresholds over each step. The first step that breaks one ends the run, and you get the most users that held, and why the next step didn't. `--start`, `--step`, `--up-to` and `--hold` change the steps.

![The HTML report of a find-limit run that climbed to 600,000 users, with every step that held shaded green](/images/stampede/report-600k.png)

## See inside your app while it's under load

A load test tells you when your app got slow, not why. With `--probe`, Stampede watches the app from the inside while the test runs, with no changes to it. The app only needs a node name and a cookie:

```console
$ elixir --name app@127.0.0.1 --cookie secret -S mix phx.server
$ elixir --name loader@127.0.0.1 --cookie secret -S mix stampede.run loadtest/lobby.exs --probe app@127.0.0.1
```

You get the server's schedulers, memory, processes, run queue and longest message queues every second, and Phoenix requests, channel events, LiveView events and Ecto queries come back as metrics you can set thresholds on. When a `--find-limit` step fails, the verdict puts it together:

```
  limit
    Held 250 VUs. At 350 VUs, iteration.errors count was 64, over 0. Queries waited up to
    171.94ms for one of the database pool's 2 connections. Postgres was mostly busy running
    queries. The app's schedulers were only 16% busy, so the database was the limit, not the app.
```

With `--profile` it also samples the busiest processes' stacks and names the functions their work went to, with the line of your code that called them. Every Ecto query is timed by its SQL, so an N+1 query shows up as the query that ran 20 times per request. [My load test found an N+1 query and named the line of code](/blog/finding-an-n-plus-1-query-with-a-load-test) walks through one.

## Check every message arrived

Fast isn't enough for a chat: every message has to reach everyone. Add `track: true` to a push or cast, and every VU that gets it checks that each sender's messages arrive once and in order:

```elixir
:ok = Stampede.Channels.cast(socket, room, "shout", %{body: "hello"}, track: true)
```

`{"delivery.lost", count: 0}` as a threshold fails the run if one goes missing. With `--chaos`, Stampede also breaks parts of your app while it's under load, such as splitting two nodes or killing one, and says what users saw: [I broke my Phoenix cluster on purpose](/blog/chaos-testing-phoenix-cluster) has what it found.

![The HTML report of 100,000 users with every message checked: 78,550,968 messages, 0 lost, delivery p95 1.15ms](/images/stampede/report-delivery-100k.png)

## Record a LiveView session instead of writing it

Writing a LiveView scenario by hand means looking up event names and form fields. Instead, click through your app once and let Stampede write it:

```console
$ mix stampede.record SignIn
```

The scenario it writes has your clicks, forms, uploads, channels, navigation and pauses. Signing in goes through the real form, with a fresh CSRF token and session for each VU, and passwords and tokens become `"CHANGE_ME"` so they don't end up in a file you might commit.

## Load tests in CI

`Stampede.ExUnit` fails a test when a threshold fails:

```elixir
test "the lobby holds 200 users" do
  assert_load(MyApp.Load.Lobby, vus: 200, duration: [second: 30])
end
```

Stampede's GitHub Action load tests a pull request and the branch it goes into in the same job, comments with what got slower, and fails the job when a timing got more than 20% slower in every one of three runs. `mix stampede.gen.ci loadtest/home.exs` writes the workflow.

![Stampede's GitHub Action commenting on a pull request that made the home page 20ms slower, marked FAIL](/images/stampede/ci-comment.png)

## What I have tested with it

These ran on AWS with stock settings, and every user behaved like a real client: joining, sending heartbeats every 30 seconds and a message every 30 to 60. The commands, logs and reports are in [`bench/million`](https://github.com/mandar1045/stampede/tree/main/bench/million).

| What I load tested | Server | Held in the test |
|---|---|---|
| Stock Phoenix, with Channels | 16 cores, 128 GB | 2,000,000 concurrent users |
| Stock Phoenix, with Channels | 4 cores, 32 GB | 600,000 concurrent users |
| A real open source Phoenix product, 100 users in each channel | 4 cores, 32 GB | 50,000 users for 10 minutes, 80.9 million messages delivered |
| A chat app that keeps every message in Postgres | 16 cores, 128 GB, Postgres on 8 more | 40,000 users, each reading and writing the database |
| Stock Phoenix, rooms of 100, every message checked | 8 cores, 64 GB | 100,000 users, 78.5 million messages, none lost |

![The dashboard at 2,000,000 users in the test, with the server's own CPU, memory and processes](/images/stampede/dashboard-2m.png)

I wrote up the 2,000,000-user test, and what it took to get there, in [How I load tested one Phoenix server with 2 million concurrent users](/blog/load-testing-phoenix-2-million-concurrent-users). The chat app on Postgres went from 40,000 users to 300,000 once its pool and Postgres were tuned, which is in [From 40,000 to 300,000 chat users](/blog/phoenix-postgres-chat-40000-to-300000-users).

## What it speaks

- **Phoenix Channels**: `connect`, `join`, `push`, `leave`, `cast`, broadcasts, heartbeats and binary payloads, like the JavaScript client.
- **LiveView**: loads the page and joins the LiveView with its CSRF token and cookies, then `click`, `change`, `submit`, `navigate`, `patch` and `upload`.
- **HTTP**: connections kept open per VU, like a browser, with cookies.
- **Plain WebSockets**: for servers that don't use Channels, such as a `WebSock` handler or a GraphQL endpoint.
- **AI chat APIs**: anything with an OpenAI-style chat API, such as Ollama, vLLM or llama.cpp, with time to first token and tokens per second.

## Why not k6, Locust or Artillery?

They're good tools, especially for plain HTTP APIs. For Phoenix, though, they see a channel as just another WebSocket, so you end up writing the protocol yourself: joins, refs, replies and heartbeats. LiveView is harder still, since the socket needs tokens from a page load before it can connect. Stampede handles all of that, and because scenarios are Elixir, you can reuse your own modules and test data in them.

## Guides

- [Pages behind a login](https://stampede.hexdocs.pm/login.html)
- [Phoenix Presence](https://stampede.hexdocs.pm/presence.html)
- [Checking every message arrived](https://stampede.hexdocs.pm/delivery.html)
- [Breaking things on purpose](https://stampede.hexdocs.pm/chaos.html)
- [GraphQL subscriptions with Absinthe](https://stampede.hexdocs.pm/absinthe.html)
- [Load tests in CI](https://stampede.hexdocs.pm/ci.html)
- [Spreading the load over machines](https://stampede.hexdocs.pm/distributed.html)
- [Load testing AI chat APIs](https://stampede.hexdocs.pm/llm.html)
- [Seeing inside your app](https://stampede.hexdocs.pm/probe.html)
- [Recording a session](https://stampede.hexdocs.pm/recording.html)
- [Case study: Supabase Realtime](https://stampede.hexdocs.pm/supabase_realtime.html)

Stampede is Apache 2.0 licensed. Ideas and questions go in [GitHub Discussions](https://github.com/mandar1045/stampede/discussions), and bugs in the issues.
