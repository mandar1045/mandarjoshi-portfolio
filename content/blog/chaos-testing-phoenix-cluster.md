---
title: "I broke my Phoenix cluster on purpose: a 15-second split silently lost 29,880 messages"
description: Chaos testing a clustered Phoenix chat under load with Stampede. A network split lost tens of thousands of messages with no errors and no dropped connections, and Supabase Realtime did the same. What node kills, PubSub crashes and kill -9 did to real users.
date: 2026-12-13
tags: Elixir, Phoenix, Chaos testing, Distributed systems, Supabase
project: stampede
---

A load test tells you how your app does when everything works. Your users find out what happens when something doesn't: a node goes down, two nodes lose sight of each other, a busy process crashes.

So I added chaos actions to [Stampede](/stampede), the load-testing library I wrote for Phoenix. While the load test runs, it breaks part of your app on purpose, and reports what the users saw: dropped connections, errors, how long they took to rejoin, and every message that never arrived.

The most useful result was the one where nothing looked wrong.

## The setup

A fresh Phoenix app running as two clustered nodes on my laptop, with a chat channel that broadcasts each message to its room. 200 users sit in 10 rooms, half connected to each node, so every room has people on both. Each user sends a message every second, and every message is tracked: each receiver checks that every sender's messages arrive once and in order.

When a user's node is down, the user connects to the other one, as a load balancer would send them. The chaos is three lines of the scenario's options, and only runs when you pass `--chaos`:

```elixir
chaos: [
  [at: [second: 20], split: {:"app@127.0.0.1", :"app2@127.0.0.1"}, for: [second: 15]],
  [at: [second: 50], kill: Postapp.PubSub.PIDPartition0, on: :"app@127.0.0.1"],
  [at: [second: 80], kill_node: :"app2@127.0.0.1"]
]
```

Two words matter in what follows. A message is **lost** when a user who stayed connected never got it. It's **missed** when it was sent while the receiver was disconnected.

## What users saw

| At | What broke | What users saw |
|---:|---|---|
| 20s | The two nodes split for 15 seconds | **29,880 messages lost**, 0 errors, every connection stayed up |
| 50s | One PubSub partition killed | 51 of the node's 100 channels went down, users rejoined in 0.69s at p95, 755 lost, 1,094 missed |
| 80s | A whole node killed | 100 connections dropped, users rejoined on the other node in 0.42s at p95, 0 lost, 1,357 missed |

To check the numbers another way, the users joined 351 times, 200 at the start and 151 after the chaos, and the app's own telemetry counted exactly 351 joins.

## The split nobody noticed

During the 15-second split, no user saw an error, every connection stayed up, and replies stayed fast. By every usual measure, the app was healthy.

But messages between the two halves of each room never arrived: 29,880 of them. They didn't even show as lost until the split ended, when each sender's next message got through and the gap became visible. Stampede reported everything back to how it was before within 16.2 seconds.

This isn't a Phoenix bug. Phoenix PubSub broadcasts are delivered at most once, to the nodes that are connected right now. A split is exactly the case that promise doesn't cover, and nothing in the app says so.

## The same split on Supabase Realtime

To see whether a real production system behaves differently, I ran the same kind of test on [Supabase Realtime](https://github.com/supabase/realtime), the open source Phoenix server behind Supabase's realtime features. It ran as two dev nodes on my laptop, from a checkout of its repository, so this says nothing about Supabase's hosted service.

400 users in rooms of 20, with people from each room on both nodes:

| At | What broke | Lost | Missed | Rejoined, p95 | Errors |
|---:|---|---:|---:|---:|---:|
| 25s | The two nodes split for 15 seconds | 40,130 | 0 | | 0 |
| 60s | 20 channel processes killed on each node | 688 | 928 | 2.55s | 0 |
| 85s | One PubSub partition killed | 260 | 575 | 2.60s | 0 |

The split did the same thing: **40,130 messages lost, with no error and no dropped connection.** That's almost exactly every message that had to cross between the nodes during those 15 seconds. Delivery was back 2.3 seconds after the split ended. Realtime's broadcasts also promise at most once, so it was doing what it's designed to do. The test just made the cost visible.

![Stampede's report of chaos on a two-node Supabase Realtime cluster: the split lost 40,130 tracked messages with no errors](/images/stampede/report-chaos-realtime.png)

Two other things stood out:

- **A killed channel told its users straight away.** Realtime sends `phx_error`, and users rejoined about 1.5 seconds later at the median. The 688 lost were roughly one message from each of the 40 affected users, sent to the channel just as it died.
- **Killing one PubSub partition dropped 23 whole connections**, not just their channels. A `Registry` links whoever registers in it to its partition, so Realtime's connection processes went down with it. They reconnected, and the node was fine.

## Killing PubSub itself takes the whole app down

In an earlier run, I killed the PubSub's registry, `MyApp.PubSub`, instead of one of its partitions. The whole node stopped within 50 milliseconds. In fresh Phoenix apps on Elixir 1.18 and 1.20, this happened every time, with or without load.

The registry's partitions trap exits, so they outlive it by about a millisecond. Its supervisor restarts it at once, and the new partitions find their names still taken. Each restart fails, the supervisors above give up one after another, and the application stops. With `Process.exit(pid, :shutdown)` instead of `:kill`, it restarts as it should.

This is unlikely to happen to you in production: supervisors don't get killed out of nowhere. So Stampede now says so when a chaos action kills a supervisor, and the chaos guide suggests killing a partition instead, which is closer to a real failure.

## `kill -9` with 2,000 users connected

Last, the bluntest test: 2,000 users chatting in 20 rooms of a fresh Phoenix app, every message tracked. A minute in, I killed the app with `kill -9` and started it again 5 seconds later:

```
delivery
  5,188,582 tracked messages received: 0 lost, 7,787 missed while disconnected,
  rejoined in 10.33s at p95, 0 duplicates, 0 out of order
```

All 1,993 users who were connected lost their connection, and every one came back. They were gone 6.92 seconds at the median and 10.33 at p95: the 5 seconds the app was down, the time it took to start, and the clients' backoff between retries. The 7,787 missed messages were sent by people who were already back while others in their room weren't yet. Nobody who stayed connected lost anything.

## What I took from it

- **A split is silent.** Errors, connection counts and latency all look healthy while messages between nodes disappear. If a message matters, it needs to be stored, numbered or acknowledged, not just broadcast.
- **Reconnects are fast; what's missed while away is the real cost.** Users came back in under a second from a node kill, and in about 10 seconds from a full restart. Clients need a way to fetch what they missed, like a chat loading its recent history on rejoin.
- **Break the thing that would really break.** Killing a supervisor tests something production rarely does. Kill a partition, a channel, a node, or split the network.
- **Measure what users get, not just what the server says.** None of these losses showed up as an error. They only showed because every message was tracked end to end.

To try it on your own app, add a `chaos:` list to your scenario and run it with `--chaos --probe`. Stampede's [chaos guide](https://stampede.hexdocs.pm/chaos.html) has every action and what it does, and the runs above, with their scripts and reports, are in [`bench/inside`](https://github.com/mandar1045/stampede/tree/main/bench/inside) and [`bench/realtime`](https://github.com/mandar1045/stampede/tree/main/bench/realtime).
