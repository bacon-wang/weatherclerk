"""Ask Weatherclerk one question and pay for it.

    pip install "x402[httpx,evm]"
    BUYER_KEY_FILE=./buyer.key python ask.py "https://weatherclerk.pages.dev/v1/rain?location=Paris,%20FR&date=tomorrow"
"""
import asyncio, os, sys

from eth_account import Account
from x402 import x402Client
from x402.http.clients.httpx import x402HttpxClient
from x402.mechanisms.evm.exact.register import register_exact_evm_client

URL = sys.argv[1] if len(sys.argv) > 1 else "https://weatherclerk.pages.dev/v1/rain?location=London&date=tomorrow"
MOST = 10_000  # never sign for more than one cent (USDC has 6 decimals)


async def main():
    # Use a wallet that holds only a little USDC on Base. No ETH is needed.
    account = Account.from_key(open(os.environ["BUYER_KEY_FILE"]).read().strip())
    client = register_exact_evm_client(
        x402Client(), account, networks="eip155:8453",
        policies=[lambda version, offers: [o for o in offers if int(o.amount) <= MOST]],
    )
    async with x402HttpxClient(client, timeout=60) as http:
        response = await http.get(URL)
    print(response.status_code, response.json())  # 4xx and 503 are never charged


asyncio.run(main())
