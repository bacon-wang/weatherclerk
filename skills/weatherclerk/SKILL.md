---
name: weatherclerk
description: Get current weather, hourly or daily forecasts, a yes/no rain answer, the best dry time window, or a weather comparison of 2 to 4 cities, paid per call in USDC over x402. Use when the user needs live weather for a plan, a trip or a schedule and has given you a wallet with a spending limit.
---

# Weatherclerk

Paid weather answers at https://weatherclerk.pages.dev. Each call costs $0.002 or $0.005 in USDC on Base (x402 v2, scheme exact).

## Before you pay

1. Pay only with a wallet the user gave you for this, and stay within the limit they set. If there is no wallet or no limit, ask first.
2. If you are unsure the place is covered, call `GET /coverage?location=<place>`. It is free.
3. Write the place with its country or region when the name is common: `Paris, FR`, `Portland, Oregon`. A country or state on its own is refused.

## Pick one endpoint

| The user asks | Call | Price |
| --- | --- | --- |
| What is it like now? | `/v1/current?location=` | $0.002 |
| What will the next hours be like? | `/v1/hourly?location=&hours=24` | $0.002 |
| What will the week be like? | `/v1/daily?location=&days=7` | $0.002 |
| Will it rain on that day? | `/v1/rain?location=&date=tomorrow` | $0.002 |
| Which city is better that day? | `/v1/compare?locations=London;Paris;Rome&date=2026-12-31` | $0.005 |
| When can we do it without rain? | `/v1/dry-window?location=&duration_hours=3&within_days=3` | $0.005 |

`date` is `today`, `tomorrow` or `YYYY-MM-DD` within the next 8 days, in local time at the place.

## Pay

Any x402 v2 client works. In Node, `wrapFetchWithPayment` from `@x402/fetch` turns `fetch` into a client that pays. In Python, use `x402HttpxClient` from `x402`. Set a maximum of $0.01 per payment. Working scripts: https://github.com/bacon-wang/weatherclerk/tree/main/examples

400, 404 and 503 are never charged. Fix the input on 400 or 404, and try again later on 503. If the connection breaks, or you get 402 after you paid, do not sign a new payment yet: send the same request with the same PAYMENT-SIGNATURE header again within an hour. If the money has arrived, you get the answer without paying twice. 409 means this payment was used before, for a different request or more than an hour ago.

## Report the answer

- Say which station it came from and how far away it is when `distance_km` is above 30.
- `"observed": false` in `/v1/current` means the values come from the forecast, not from a measurement.
- `"stale": true` means the forecast run is older than 18 hours.
- `null` means the source has no value. Do not fill it in.
