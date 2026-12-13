---
title: Infusion, an OpenAPI to Elixir SDK generator
description: Infusion generates complete Elixir SDKs from any OpenAPI 3.0 or 3.1 spec, with typed structs, retries, streaming and pagination. Tested on the OpenAI, Stripe, GitHub, Twilio and Cloudflare specs.
heading: Elixir SDKs, generated from any OpenAPI spec
lede: Infusion turns an OpenAPI spec into a complete Elixir SDK, a Mix project with a struct for every schema, a function for every endpoint, retries, streaming and pagination, that compiles without a single warning.
---

## Why Elixir needed this

Most API companies no longer write their SDKs by hand. They generate them with Stainless, Fern or Speakeasy, and none of those support Elixir. So when a new API ships, Python, TypeScript, Go and Java developers get an official SDK on day one, and Elixir developers get nothing, or a community client that falls behind.

The open source generators that do target Elixir don't produce SDKs you can use for a modern API. Measured on OpenAI's published spec (OpenAPI 3.1, 388 operations, 2,272 schemas):

| | oapi_generator 0.4.0 | OpenAPI Generator 7.17 (elixir) | Infusion |
|---|---|---|---|
| Reads the spec | crashes | rejects it unless forced | yes, in about 6 s |
| HTTP client | not generated: you write it | yes (Tesla) | yes (Req), with retries |
| Union types | reduced to `[map]` | an empty struct | real unions, decoded |
| Compiler warnings | n/a | n/a | 0 |
| Streaming (SSE) | no | no | yes, as an Elixir `Stream` |

The goal is SDKs good enough that an API company could ship them as its official Elixir SDK.

## Tested on five real specs

Every SDK below is generated from the vendor's own published spec and compiles with zero warnings, checked by the test suite.

| API | Operations | Modules | Generated in | Compiled in |
|---|---:|---:|---:|---:|
| OpenAI | 388 | 2,750 | 4 s | 3 min |
| Stripe | 612 | 1,771 | 3 s | 1.6 min |
| GitHub | 1,281 | 3,054 | 9 s | 2.6 min |
| Twilio | 197 | 239 | 0.5 s | 7 s |
| Cloudflare | 3,778 | 10,253 | 13 s | 3.7 min |

Between them these specs cover OpenAPI 3.0 and 3.1, a 28 MB spec, thousands of `allOf`/`anyOf`/`oneOf`, form-encoded bodies, multipart uploads, per-operation servers and server variables.

## Try it

Add Infusion to any Mix project as a dev tool:

```elixir
def deps do
  [{:infusion, "~> 0.6", only: :dev, runtime: false}]
end
```

Then generate an SDK from a spec, by path or URL:

```console
$ mix deps.get
$ mix infusion.gen https://raw.githubusercontent.com/github/rest-api-description/main/descriptions/api.github.com/api.github.com.json --name GitHub
$ cd github_sdk && mix deps.get && mix compile
```

The generated SDK is its own Mix project, depending only on [`infusion_runtime`](https://hex.pm/packages/infusion_runtime). Use it from your app with a path dependency, or publish it. Anything in the spec Infusion can't represent is listed in `infusion_warnings.txt` instead of turning into broken code.

## Using a generated SDK

Path parameters are positional. Everything else the API takes is one map or keyword list, and options for the call come last:

```elixir
{:ok, completion} =
  OpenAI.Chat.Completions.create(
    model: "gpt-5.5",
    messages: [%{role: "user", content: "Say hello"}]
  )

# Typed structs in, typed errors out
case GitHub.Repos.get("elixir-lang", "elixir") do
  {:ok, %GitHub.Schemas.FullRepository{stargazers_count: stars}} -> stars
  {:error, %Infusion.Runtime.Error{type: :not_found}} -> nil
end
```

**Names follow the official SDKs.** When a spec shows the official call in its examples, as OpenAI's does, Infusion uses it. Otherwise it names operations by their path, the way the official SDKs nest resources: `Twilio.Accounts.Messages.list`, `Stripe.Customers.search`.

**Errors are one struct for every SDK**, so you handle them the same way everywhere: `{:error, %Infusion.Runtime.Error{type: :rate_limit, status: 429}}`.

**Retries work like the official SDKs**: 2 retries on connection errors, timeouts, 408, 409, 429 and 5xx, honouring `retry-after` headers, with capped exponential backoff and jitter.

**Streaming**: an operation that can answer with Server-Sent Events gets a `_stream` variant that returns a lazy `Stream` of decoded events:

```elixir
{:ok, events} = OpenAI.Responses.create_stream(model: "gpt-5.5", input: "Write a haiku")

for %OpenAI.Schemas.ResponseTextDeltaEvent{delta: delta} <- events, do: IO.write(delta)
```

**Pagination**: a list operation gets an `_all` variant, a lazy stream of every item that fetches the next page only when you read that far. Specs don't say how an API pages, so Infusion recognises the common styles: cursors, returned tokens, next-page URLs, page numbers, GitHub's `Link` header and offsets. Across the five specs that's 888 list operations.

**Testing**: point the SDK at a `Req.Test` stub in `config/test.exs`.

## Any list, live

Every paginated list function has a `_watch` variant that turns the list into a feed of changes. It's a process linked to the caller, so a LiveView that starts one in `mount` gets every change in `handle_info`. Every page is fetched with the `ETag` of the last poll, so a page that hasn't changed costs one empty `304 Not Modified`.

![A LiveView table of the top coins, updating live, fed by an SDK generated from CoinGecko's spec](/images/infusion/live-watch.gif)

## Keeping an SDK up to date

A generated SDK regenerates itself. When its spec is a URL, it comes with a GitHub workflow that fetches the spec every day, regenerates, compiles with warnings as errors, runs the tests, and opens a pull request when the API changed. Your own files are never touched, and a generated file you edited by hand stops the run instead of being overwritten. The [twilio](/twilio) package works this way.

## When the spec is wrong

Specs are written by hand and drift from the servers they describe. Turn on drift checking and a generated SDK compares each response with the spec it was generated from. `mix infusion.drift` turns what it saw into patches, traced to the exact place in the vendor's spec, that every regeneration applies on top of the vendor's latest spec. `--issue` drafts a report for the API's owners.

## How it's built

```
OpenAPI 3.0 / 3.1 spec (JSON or YAML, any size)
        │
        ▼
 load ─► resolve $refs ─► normalize ─► intermediate representation
                                      (operations, schemas, unions, auth)
        │
        ▼
 Elixir code generation ─► a complete, formatted Mix project
        │
        ▼
 every generated SDK depends on infusion_runtime
```

`infusion_runtime` is the small package every generated SDK depends on: HTTP (Req), auth, retries, encoding, decoding, streaming, pagination and errors. Keeping it out of the generated code means a fix there reaches every SDK, and generated code stays short and readable.

## Prior art

- [oapi_generator](https://github.com/aj-foster/open-api-generator): a configurable Elixir generator for typed modules, without a runtime.
- [OpenAPI Generator](https://openapi-generator.tech): many languages, including an Elixir target on Tesla.
- [Stainless](https://www.stainless.com), [Fern](https://buildwithfern.com) and [Speakeasy](https://www.speakeasy.com): commercial generators behind many official SDKs, with no Elixir support.

Infusion is Apache 2.0 licensed. Bug reports with the spec that broke it are very welcome on [GitHub](https://github.com/mandar1045/infusion/issues).
