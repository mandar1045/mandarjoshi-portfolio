---
title: How I load tested one Phoenix server with 2 million concurrent users
description: A stock Phoenix app on one 16-core server held 2,000,000 active Channels users in a load test, for about $1.80 an hour on AWS. The setup, the limits that bite at this scale, and the numbers at every step.
date: 2026-12-13
tags: Elixir, Phoenix, Load testing, AWS
project: stampede
---

The best-known Phoenix number is the core team's 2 million connections from 2015. That ran on a 40-core machine, and each connection joined a channel and then sat idle. I wanted to know what a stock Phoenix app does today on a much smaller server when every user is active: joining, sending heartbeats and talking.

So I tested it with [Stampede](/stampede), the load-testing library I wrote for Phoenix. One 16-core server held **2,000,000 concurrent users** with no errors. This post is how the test was set up, what got in the way, and what the server looked like at each step. Every command, log and report is in [`bench/million`](https://github.com/mandar1045/stampede/tree/main/bench/million), so you can check the numbers or run it yourself.

![Stampede's dashboard at 2,000,000 users in the test, with the server's own CPU, memory and processes](/images/stampede/dashboard-2m.png)

## The app under test

A fresh `mix phx.new` app with one channel. The only change from stock Phoenix: it takes up to 65,536 connections per acceptor, with a listen backlog of 65,535.

Every simulated user behaves like Phoenix's JavaScript client. It joins `room:lobby`, sends a heartbeat every 30 seconds and a message every 30 to 60 seconds, and stays connected.

## The machines

Everything ran in one AWS zone in Mumbai:

| | Instance | vCPUs | Memory | On demand |
|---|---|---:|---:|---:|
| Server | r7g.4xlarge | 16 | 128 GB | about $0.60/h |
| Load, ×8 | r7g.xlarge | 4 | 32 GB | about $0.15/h each |

That's about $1.80 an hour, and the whole run took about an hour with setup. It uses 48 vCPUs, which is what my AWS account allows.

The sizes came from my laptop first. A held Channels connection took about 42 KB on the Phoenix side and 23 KB on Stampede's, so two million users needed around 100 GB on the server.

## Things that bite at this scale

None of these are Phoenix problems, but each one stops a test long before a million users:

- **Ports.** One source address only gets about 64,000 ports to the same server address and port. Each load machine got 14 extra private addresses, and every virtual user connects from one of them, through `transport_opts: [ip: ...]`.
- **File descriptors and processes.** Both sides raise `ulimit -n` and start the BEAM with `+P 10000000`. Each connection is two processes on each side, and the default limit is about a million processes.
- **AWS connection tracking.** A security group that only lets in some addresses tracks every connection, and each instance size has a cap that AWS doesn't publish. Past it, packets are dropped. The security group here lets in all TCP, which AWS doesn't track, and a firewall on each machine, which tracks nothing, closes SSH and Erlang distribution to outsiders. The run records the `conntrack_allowance_exceeded` counter, and it stayed at 0.
- **Idle schedulers that spin.** By default the BEAM keeps a scheduler spinning for a moment before it sleeps, which shows up as CPU use that isn't work. Both sides run with `+sbwt none`, so the CPU numbers are the work done.
- **The load test itself.** A load machine that's too busy delays its own heartbeats and timings, and from the outside that looks like the server failing. Stampede reports how busy each load machine is every second and warns when one passes 90%.

## Finding the limit

Rather than guess a number, the test uses Stampede's `--find-limit`. It starts at a million users and adds 250,000 at a time, holding each step for 60 seconds. A step only passes if joins and messages stay under 1 second at p95 with no errors:

```console
$ ZONE=ap-south-1a SERVER_TYPE=r7g.4xlarge LOADER_TYPE=r7g.xlarge LOADERS=8 SOURCE_IPS=14 ./up.sh
$ ./deploy.sh
$ PROOF=1 STEP_RAMP=250 ./run.sh channels 0 0 0 --find-limit --start 1000000 --step 250000 --up-to 3000000 --hold 60s
```

## The results

| Users | Server CPU | Server memory | |
|---:|---:|---:|---|
| 1,000,000 | 37–48% | 52 GB | held |
| 1,250,000 | 47–52% | 64 GB | held |
| 1,500,000 | 54–60% | 77 GB | held |
| 1,750,000 | 67–71% | 90 GB | held |
| **2,000,000** | **78–84%** | **103 GB** | **held** |
| 2,250,000 | out of CPU | | failed |

Every step up to 2,000,000 passed. The first error came at 2,067,672 users, while ramping to 2,250,000, as the server's CPU reached 96%.

Memory came to about 51 KB a user, everything on the machine included, so CPU was the limit, not memory. Two million active users send well over 100,000 heartbeats and messages a second, and that's what the 16 cores ran out of. The load machines were only 39% busy at 2,000,000, so the limit was the server, not the test.

## What this means for your app

This is an upper bound for Phoenix itself, not a number your app will reach. The users in this test barely touch anything but the channel. When I tested a chat app that keeps every message in Postgres, with each user reading and writing the database, it held 40,000 users on the same size of server, with Postgres on a machine of its own. Past that, the app's schedulers, the Ecto pool and Postgres's disk writes all hit their limits at once.

That gap is the whole reason to load test your own app rather than trust a benchmark. With Stampede it's one command against your real scenario:

```console
$ mix stampede.run loadtest/lobby.exs --find-limit --probe app@127.0.0.1
```

`--find-limit` tells you how many users held, and `--probe` tells you why the next step didn't: the schedulers, the database pool, or the database itself.

If you try it on your own Phoenix app, I'd like to hear what you find. Questions and results are welcome in [Stampede's discussions](https://github.com/mandar1045/stampede/discussions).
