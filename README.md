# SafeSwap Check

**Before you buy, check the token.** Paste a Solana token mint address (or ticker) and get a plain-language verdict — **Looks safer / Be careful / Avoid** — with the reasons explained for people who are new to crypto, in simple English or Indonesian.

Built for the Long Tail hackathon, Consumer Apps track. It is deliberately not a dashboard: one input, one verdict, one short list of reasons, and a checklist before any swap. No wallet connection, no trading, no financial advice.

A short narrated demo video (82 seconds, English voice-over with captions) is in [`docs/demo-narrated.mp4`](docs/demo-narrated.mp4).

![BONK verdict: Looks safer, safety score 93](docs/screenshot-verdict.png)

![A brand-new token verdict: Avoid, safety score 42](docs/screenshot-avoid.png)

![Fact cards, meaning and pre-swap checklist in Indonesian](docs/screenshot-checklist.png)

Screenshots captured 12 December 2026 with live CoinGecko data: BONK scored 93/100 ("Looks safer", $1,259,644 in pools, 1,015,308 holders) and a brand-new token from the newest Solana pools scored 42/100 ("Avoid", about $4,881 in its only pool).

## Features

- **One-screen check** — mint address or ticker, example chips, deep links (`?token=BONK`), recent checks stored locally in the browser.
- **Plain-language verdict + safety score (0–100)** with 3–5 reasons a beginner can understand, in English or Indonesian (toggle in the header).
- **Simple fact cards** — price, money in pools, 24h traded volume, pools found, holders, top-10 holder share, oldest pool age, 24h price change.
- **"What this means for you"** plus a pre-swap checklist (verify the official mint character by character, test with a tiny amount, ignore countdowns and DMs).
- **Solscan links** for the token and its biggest pool, so every verdict can be verified on Solana.
- **Mobile-friendly, accessible** — large type, labelled form, live status region, colour plus text (never colour alone).
- **Demo mode** — without an API key the app runs on clearly labelled invented example tokens covering all three verdicts (STEADY / HYPE / MOON1000).

## Setup

Requires Node.js ≥ 20.12. No dependencies to install.

```bash
cp env.example .env   # put your CoinGecko Analyst API key in .env
npm start             # http://localhost:3000
```

Without a key in `.env`, the app starts in clearly labelled demo mode. The key is read server-side only and is never sent to the browser or committed to this repo.

## How CoinGecko API is used

CoinGecko Analyst onchain data is the core of the product. For each check the server calls (all verified live on 12 December 2026, HTTP 200):

- `GET /onchain/search/pools?query=…&network=solana` — resolve a ticker to a mint when the user does not paste an address. The UI warns that tickers can match copycats and shows the matched token.
- `GET /onchain/networks/solana/tokens/{mint}` — price, market cap, total reserve (liquidity) and 24h volume.
- `GET /onchain/networks/solana/tokens/{mint}/info` — mint authority, freeze authority, honeypot flag, GT score/verified, holder count and top-10 holder distribution.
- `GET /onchain/networks/solana/tokens/{mint}/pools` — every pool for the token: DEX, reserve, volume, buys vs sells, pool age, price change.
- `GET /onchain/networks/solana/tokens/{mint}/top_holders` — largest holders and their share.

Every result shows its source endpoints and fetch time, with CoinGecko attribution in the footer. If an optional endpoint fails, the affected fact is shown as "not available from source" instead of being invented.

## How Solana is used

Everything checked is Solana onchain data: token mints, pools across Solana DEXes (Orca, Raydium, Meteora, …), liquidity, trades and holders, with Solscan links for verification. The app is read-only by design: it never connects a wallet, never signs, and cannot trade.

## Safety score methodology

The score is this project's own heuristic, labelled as such in the UI — it is not a CoinGecko field. Components (100 points): pool liquidity 30, pool age 15, 24h trading activity 15, buy/sell balance 10, holder concentration 15, mint/freeze authority and honeypot status 15. Hard caps keep thin-liquidity tokens (under $10k total reserve) out of the "safer" band and flagged honeypots near zero. Verdict bands: 70+ looks safer, 45–69 be careful, under 45 avoid. Reasons shown are the weakest and strongest components, translated into plain language.

## Guardrails

- Not financial advice; a high score never means a token cannot fall.
- No wallet connection, no signing, no trading, no promised returns.
- Ticker matches can be copycat tokens — the mint address is the certain path, and the checklist says so.
- Missing source data is shown as unavailable, never guessed.

## Limitations

- Pool list is the first page (20 pools); very deep pool sets are summarised from that page plus token-level totals.
- Holder and authority data depend on CoinGecko's token info coverage; unknown tokens may show several "not available" facts and score cautiously.
- The score is a heuristic warning light, not a security audit. It cannot detect every scam (for example, a social-engineering drainer site).

## Project structure

```
server.mjs          Zero-dependency Node server, /api/check, /api/health
src/checker.mjs     Payload normalization, safety score, plain-language reasons
src/coingecko.mjs   Server-side CoinGecko Analyst client
src/demo-data.mjs   Invented demo tokens (labelled demo mode)
public/             One-screen UI (English/Indonesian), recent checks, deep links
docs/               Screenshots, demo video, SCREENSHOTS.md
env.example         Empty COINGECKO_API_KEY placeholder
```
