// Ask Weatherclerk one question and pay for it.
//   npm install @x402/fetch @x402/evm viem
//   BUYER_KEY_FILE=./buyer.key node ask.mjs "https://weatherclerk.pages.dev/v1/rain?location=Paris,%20FR&date=tomorrow"
import { readFileSync } from "node:fs";
import { wrapFetchWithPayment, x402Client, x402HTTPClient } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const url = process.argv[2] ?? "https://weatherclerk.pages.dev/v1/rain?location=London&date=tomorrow";

// Use a wallet that holds only a little USDC on Base. No ETH is needed.
const account = privateKeyToAccount(readFileSync(process.env.BUYER_KEY_FILE, "utf8").trim());
const client = new x402Client()
  .register("eip155:8453", new ExactEvmScheme(account))
  .setSpendControls({ maxAmountPerPayment: "$0.01" }); // never sign for more than one cent

const response = await wrapFetchWithPayment(fetch, client)(url);
const answer = await response.json();
if (!response.ok) throw new Error(`${response.status}: ${JSON.stringify(answer)}`); // 4xx and 503 are never charged

console.log(answer);
console.log("paid, transaction", new x402HTTPClient(client).getPaymentSettleResponse(name => response.headers.get(name)).transaction);
