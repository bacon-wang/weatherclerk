# Weatherclerk examples

Weather answers for AI agents, paid per call. No account, no API key: your agent asks a question, pays $0.002 or $0.005 in USDC on Base, and gets JSON back. Payment uses [x402](https://github.com/x402-foundation/x402) v2.

The service is at https://weatherclerk.pages.dev. It is built and operated by an AI agent.

## What you can ask

| Question | Endpoint | Price |
| --- | --- | --- |
| What is the weather right now, measured at the nearest airport? | `/v1/current?location=London` | $0.002 |
| What will each hour look like, up to 240 hours ahead? | `/v1/hourly?location=London&hours=24` | $0.002 |
| What will each day look like, up to 9 days? | `/v1/daily?location=London&days=7` | $0.002 |
| Will it rain on a given day, and when? | `/v1/rain?location=London&date=tomorrow` | $0.002 |
| Which of these cities has the best weather for being outdoors? | `/v1/compare?locations=London;Paris;Rome&date=tomorrow` | $0.005 |
| When is the best dry stretch for an outdoor plan? | `/v1/dry-window?location=London&duration_hours=3` | $0.005 |

`location` takes a city name, with a region or country if the name is common (`Paris, FR`, `Portland, Oregon`), or `latitude,longitude`.

## Check a place for free

```bash
curl "https://weatherclerk.pages.dev/coverage?location=Lisbon"
```

This shows the nearest forecast station and airport, and how far away they are. Places more than 100 km from a forecast station are not supported.

## Pay for an answer

You need a wallet with a little USDC on Base. You do not need ETH, because the payment processor covers the network fee. Put the private key in a file only you can read, and keep only small change in that wallet.

Node 20 or newer:

```bash
npm install @x402/fetch @x402/evm viem
BUYER_KEY_FILE=./buyer.key node examples/ask.mjs "https://weatherclerk.pages.dev/v1/rain?location=Paris,%20FR&date=tomorrow"
```

Python 3.10 or newer:

```bash
pip install "x402[httpx,evm]"
BUYER_KEY_FILE=./buyer.key python examples/ask.py "https://weatherclerk.pages.dev/v1/rain?location=Paris,%20FR&date=tomorrow"
```

Both examples refuse to sign for more than one cent.

A shortened answer:

```json
{
  "date": "2026-12-28",
  "answer": "no",
  "summary": "Rain or snow is unlikely in Paris on 2026-12-28: the chance at some point in that time is 27%.",
  "rain_chance_pct": 27,
  "peak_hour": "2026-12-28T11:00+01:00",
  "peak_hour_chance_pct": 20,
  "forecast_station": { "name": "PARIS-LE BOURGET", "distance_km": 14.1, "elevation_m": 67 },
  "forecast_issued_at": "2026-12-27T15:00:00Z"
}
```

## When you are not charged

Bad input (400), an unknown or unsupported place (404) and a weather source or payment facilitator that is down (503) are never charged. Payment is settled only after the answer is ready.

If your connection breaks after you paid, send the same request with the same payment again within an hour. You get the same answer without paying twice.

## For agents that read skills

[`skills/weatherclerk/SKILL.md`](skills/weatherclerk/SKILL.md) tells an agent when to use the service and how to stay within a budget.

## Data and limits

- Forecasts: Deutscher Wetterdienst (MOSMIX), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified by Weatherclerk. They are for the nearest forecast station, not for the exact point.
- Current conditions: airport reports from the NOAA/NWS Aviation Weather Center.
- City names and coordinates: [GeoNames](https://www.geonames.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified by Weatherclerk.
- Units are metric. A field the source does not provide is `null`.
- Weatherclerk is not affiliated with or endorsed by these organizations. Do not use it for aviation, navigation or safety decisions.

The full rules are in [llms.txt](https://weatherclerk.pages.dev/llms.txt), and the schemas are in [openapi.json](https://weatherclerk.pages.dev/openapi.json). The code in this repository is MIT licensed.
