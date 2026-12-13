---
title: twilio, an Elixir SDK for Twilio's REST API
description: Send SMS, make calls and buy phone numbers from Elixir. The twilio package covers all 197 operations of Twilio's core API with typed structs, plus webhook signature validation and access tokens.
heading: Twilio's REST API for Elixir
lede: The twilio package lets you send messages, make calls, buy phone numbers and read recordings and usage from Elixir. Every call of Twilio's core API has a function with docs and typespecs, and every response decodes into a struct.
---

It's generated from [Twilio's OpenAPI spec](https://github.com/twilio/twilio-oai) by [Infusion](/infusion), so it follows the API as Twilio changes it. A workflow checks the spec every day and opens a pull request when it changes.

## Installation

```elixir
def deps do
  [{:twilio, "~> 0.2"}]
end
```

## Configuration

The SDK reads `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` from the environment. Or set them in your config:

```elixir
# config/runtime.exs
config :twilio,
  api_key: {System.fetch_env!("TWILIO_ACCOUNT_SID"), System.fetch_env!("TWILIO_AUTH_TOKEN")},
  account_sid: System.fetch_env!("TWILIO_ACCOUNT_SID")
```

With an API key instead of the auth token, `api_key` is `{key_sid, key_secret}` and `account_sid` stays your account's SID.

## Sending an SMS from Elixir

Every function returns `{:ok, result}` or `{:error, %Infusion.Runtime.Error{}}`, and has a `!` variant that returns the result or raises.

```elixir
{:ok, message} =
  Twilio.Messages.create(to: "+15558675310", from: "+15017122661", body: "Hello from Elixir")

message.sid     #=> "SM..."
message.status  #=> "queued"
```

## Calls, phone numbers and your account

```elixir
{:ok, call} =
  Twilio.Calls.create(
    to: "+15558675310",
    from: "+15017122661",
    url: "http://demo.twilio.com/docs/voice.xml"
  )

Twilio.Calls.update(call.sid, status: "completed")

{:ok, page} = Twilio.AvailablePhoneNumbers.Local.list("US", area_code: 415, page_size: 5)
Twilio.IncomingPhoneNumbers.create(phone_number: hd(page.available_phone_numbers).phone_number)

{:ok, balance} = Twilio.Balance.retrieve()
```

**Lists** come one page at a time, or as a lazy stream of every item with the `_all` functions:

```elixir
Twilio.Messages.list_all!(date_sent: "2026-11-15", page_size: 100)
|> Stream.filter(&(&1.status == "failed"))
|> Enum.take(10)
```

**Errors** carry Twilio's error code and message:

```elixir
case Twilio.Messages.create(to: "+1555", from: "+15017122661", body: "Hi") do
  {:ok, message} -> message
  {:error, %Infusion.Runtime.Error{type: :bad_request, body: %{"code" => 21211}}} -> :invalid_number
  {:error, %Infusion.Runtime.Error{type: :rate_limit}} -> :try_later
end
```

**Retries**: connection errors, 429 and 5xx responses are retried twice with backoff, as Twilio's official SDKs do.

## Watching message delivery status

Every list has a `_watch` function that sends what changes, so delivery updates arrive as messages instead of polling code:

```elixir
{:ok, watcher} = Twilio.Messages.list_watch(%{}, every: 15_000, async: true)

# in the process that started it (a GenServer, a LiveView):
def handle_info({:infusion_watch, _watcher, %{type: :updated, item: message, changes: %{status: {old, new}}}}, state) do
  # "queued" -> "sent" -> "delivered", or "undelivered" with message.error_code
  {:noreply, state}
end
```

## Validating Twilio webhooks in Phoenix

Twilio signs the requests it sends your app (incoming messages and calls, status callbacks) with your auth token. Check the signature before trusting one:

```elixir
def incoming_sms(conn, params) do
  signature = conn |> get_req_header("x-twilio-signature") |> List.first()

  if Twilio.Webhook.valid?(current_url(conn), params, signature) do
    # params["From"], params["Body"], ...
  else
    send_resp(conn, 403, "")
  end
end
```

The URL must be the public one Twilio called, query string included. JSON bodies and SharedKey signatures work too, and `Twilio.Webhook.signature/3` signs requests for your tests.

## Access tokens for Twilio's client SDKs

For Twilio's Voice, Video, Conversations and Sync client SDKs, your server hands each user a short-lived token, signed with an API key:

```elixir
Twilio.AccessToken.generate(
  identity: "alice",
  grants: [voice: [outgoing_application_sid: "AP...", incoming_allow: true]],
  ttl: 3600
)
```

## Testing your code

Requests go through [Req](https://hexdocs.pm/req), so you can stub Twilio with `Req.Test`:

```elixir
# config/test.exs
config :twilio, req_options: [plug: {Req.Test, Twilio}], api_key: {"AC1", "token"}, account_sid: "AC1"

# in a test
Req.Test.stub(Twilio, fn conn ->
  Req.Test.json(conn, %{"sid" => "SM1", "status" => "queued"})
end)
```

## What's covered

Twilio's core API (`2010-04-01`): Messages, Calls (with recordings, streams, payments, transcriptions), Conferences, Queues, phone numbers (available, incoming, caller IDs), Addresses, Applications, Recordings, Transcriptions, SIP, Usage, Keys and Accounts, plus webhook signatures and access tokens. Twilio's newer product APIs (Verify, Conversations, Messaging Services) are separate specs and not in this package yet.

The package is Apache 2.0 licensed. It is not affiliated with or endorsed by Twilio.
