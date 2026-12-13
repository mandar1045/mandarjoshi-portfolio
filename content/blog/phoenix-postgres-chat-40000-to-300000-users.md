---
title: "From 40,000 to 300,000 chat users: tuning Phoenix and Postgres"
description: A Phoenix chat app with 100 million messages in Postgres held 40,000 users on default settings. With a bigger Ecto pool and Postgres tuned for its machine, the same setup held 300,000 in a load test, with zero errors.
date: 2026-12-13
tags: Elixir, Phoenix, PostgreSQL, Ecto, Load testing
project: stampede
---

After I [load tested a Phoenix server with 2 million concurrent users](/blog/load-testing-phoenix-2-million-concurrent-users), the question I got most was fair: those users barely touch a database. What happens with a real one?

So I built a chat app that stores every message in Postgres and tested it with [Stampede](/stampede). On default settings it held 40,000 users. With two changes suggested on Elixir Forum, the same setup held **300,000 users with zero errors**. Here's the setup, where it broke, and what changed.

## The app and the data

A fresh `mix phx.new` app with Ecto and Postgres, and nothing tuned. Postgres 17 runs on a machine of its own, seeded with 1 million users, 10,000 rooms and **100 million messages**, 18 GB in all.

The first run used these machines:

| | Instance | Cores | Memory |
|---|---|---:|---:|
| The Phoenix app | r7g.4xlarge | 16 | 128 GB |
| Postgres 17 | r7g.2xlarge | 8 | 64 GB |
| Load, ×6 | r7g.xlarge | 4 | 32 GB |

Every simulated user joins a room of about 100 people. Joining reads the room's latest 50 messages from Postgres and marks them read. Then, every 30 to 60 seconds, a user either sends a message, which is written to Postgres before the reply comes back, or, one time in five, scrolls up for the 50 messages before the oldest they have. Every message is broadcast to everyone in the room.

Stampede's `--find-limit` adds 20,000 users at a time and holds each step for 60 seconds. A step passes only with no errors and every operation under 1 second at p95.

## On defaults: 40,000 users, then three walls at once

| Users | Join p95 | Send p95 | Scroll up p95 | Errors | |
|---:|---:|---:|---:|---:|---|
| 20,000 | 4.58ms | 3.20ms | 38.96ms | 0 | pass |
| **40,000** | **6.31ms** | **178.14ms** | **167.77ms** | **0** | **pass** |
| 60,000 | 708.14ms | 640.75ms | 535.20ms | 110,576 | fail |

At 60,000 channels started crashing, and it wasn't one limit but three:

- **The app's schedulers** peaked at 96% busy.
- **The Ecto pool.** Ecto's default pool has 10 connections. Over the whole run, queries spent 299.65ms at p95 waiting for one, out of 305.70ms in total. The queries themselves were fast; they were queueing.
- **Postgres's disk writes.** Its active sessions were mostly waiting on `WALWrite` and `WalSync`, writing its log to disk before each commit, more often than they were running queries.

The data checks out: the run wrote 304,355 messages, counted in Postgres before and after, within 7 of the 304,348 sends Stampede counted as answered.

![Stampede's dashboard climbing to 40,000 users with 0 errors on the chat app with default settings](/images/stampede/dashboard-postgres-40k.gif)

## What Elixir Forum said

I posted the result on Elixir Forum and asked how people would tune it. The first answers were that a pool of 10 and Postgres's defaults say more about the defaults than about the hardware. Postgres's defaults are sized for a small machine: 128 MB of `shared_buffers` on a server with 64 GB of memory, holding an 18 GB table.

Before changing anything, I ran the defaults again to be sure of the baseline. It held 40,000 again and failed at 60,000. By then I had taught Stampede's probe to read Postgres's settings, so its verdict said what the forum did:

```
Held 40,000 VUs. At 60,000 VUs, iteration.errors count was 47846, over 0. The server's
schedulers were 95% busy at that step. Queries waited up to 1.76s for one of the database
pool's 10 connections. Postgres was mostly waiting on WALWrite, writing its log to disk
before each commit. Postgres allows 100 connections, so the pool can grow past 10. Postgres
still has its default shared_buffers (128MB), effective_cache_size (4GB), work_mem (4MB),
random_page_cost (4) and max_wal_size (1GB), which suit a small machine, so tuning them may
raise this limit
```

## The two changes

The app's Ecto pool went from 10 to 32 connections. Postgres got settings for a machine with 64 GB of memory and fast disks:

```console
-c shared_buffers=16GB -c effective_cache_size=48GB -c work_mem=16MB
-c maintenance_work_mem=2GB -c random_page_cost=1.1 -c effective_io_concurrency=200
-c max_wal_size=16GB -c min_wal_size=2GB -c checkpoint_completion_target=0.9
-c wal_buffers=64MB -c wal_compression=lz4
```

`synchronous_commit` stayed on, so every message is still on disk before its sender hears back. No durability was traded for speed. The app's code and the scenario stayed the same, and the tuned run started twelve minutes after the baseline rerun, against the same database, without seeding it again.

## Tuned: 300,000 users

| Users | Join p95 | Send p95 | Delivered p95 | Scroll up p95 | Errors |
|---:|---:|---:|---:|---:|---:|
| 20,000 | 3.83ms | 3.07ms | 3.13ms | 2.06ms | 0 |
| 40,000 | 3.83ms | 3.07ms | 3.13ms | 1.75ms | 0 |
| 60,000 | 3.91ms | 3.07ms | 3.20ms | 1.79ms | 0 |
| 100,000 | 4.40ms | 3.40ms | 3.53ms | 2.06ms | 0 |
| 160,000 | 5.17ms | 3.91ms | 4.15ms | 2.62ms | 0 |
| 200,000 | 6.31ms | 4.97ms | 5.38ms | 3.40ms | 0 |
| 260,000 | 10.41ms | 8.02ms | 9.23ms | 6.70ms | 0 |
| **300,000** | **56.97ms** | **33.87ms** | **55.84ms** | **49.53ms** | **0** |
| 320,000 | 15.41s | 167.77ms | 245.33ms | 217.59ms | 1,248,518 |

At 40,000 users, where sends had taken 178ms at p95, they now took 3.07ms. Every step up to 300,000 passed with no errors, and the run wrote 7.67 million messages to Postgres along the way.

![Stampede's dashboard at 281,114 users on the tuned chat app: 514,967 messages a second and 0 errors](/images/stampede/chat-281k.png)

Near the top, users received over 500,000 messages a second.

## Where it stopped this time

At 300,000 users the app server's CPU was 97% busy, using about 38 GB of memory. The load machines were also running at around 90%, and Stampede warned that its own timings at the top steps include some of its own delay. So 300,000 is close to the limit of this hardware rather than a precise number, and this time the limit is CPU, on both sides, not the database.

I changed two things at once, the pool and Postgres's settings, so this doesn't say how much each one was worth. The baseline's verdict points at both: queries queueing for 10 connections, and Postgres waiting on its write-ahead log with settings sized for a much smaller machine.

## What to take from it

- **Ecto's pool of 10 is a starting point, not a size.** If queries spend most of their time waiting for a connection, the pool is your limit. Postgres here allowed 100 connections.
- **Postgres's defaults assume a small machine.** On a dedicated database server, `shared_buffers`, `effective_cache_size` and `max_wal_size` are the first settings to look at.
- **Measure before tuning, and measure the same way after.** The baseline ran twice, eight days apart, and gave 40,000 both times, so the difference is the tuning, not luck.

Everything from these runs, including the commands, logs and reports, is in [Stampede's repository](https://github.com/mandar1045/stampede/tree/main/bench/million). To find your own app's limit and why it stops there:

```console
$ mix stampede.run loadtest/chat.exs --find-limit --probe app@127.0.0.1
```
