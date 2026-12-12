# Screenshots

Captured 12 December 2026 at 1600×1000 with **live** CoinGecko Analyst data
(UI badge "Live · CoinGecko", no demo banner). Live payloads were fetched
through the project owner's CoinGecko connection and served to the app via a
local mock upstream; the app itself ran in live mode.

1. `screenshot-verdict.png` — BONK check (`?token=BONK`): verdict
   **Looks safer, safety score 93/100**, plain-language reasons visible,
   copycat warning for the ticker match.
2. `screenshot-avoid.png` — a real brand-new token (MoonGoat, MGOAT) taken
   from CoinGecko's newest Solana pools at capture time and checked by mint
   address: verdict **Avoid, safety score 42/100** — brand-new pool, about
   $4,881 of liquidity in its only pool, almost no trading. This is a genuine
   live verdict, not a staged example.
3. `screenshot-checklist.png` — BONK fact cards in the Indonesian UI
   (price $0.00000189, $1,259,644 in pools, $198,645 traded in 24h, 20 pools,
   1,015,308 holders, top-10 holders 40.4%, oldest pool 1,437 days),
   "Apa artinya buat kamu", biggest pool Bonk/SOL on Orca ($182,140), Solscan
   links, the pre-swap checklist, and the source endpoints with fetch time.

`demo-narrated.mp4` (82 seconds, 1920×1080) is built from these screenshots
with English captions and English voice narration.

## Recapture

1. Put a CoinGecko Analyst key in `.env` (see README setup) and run
   `npm start`.
2. Open `http://localhost:3000/?token=BONK` at a 1600×1000 viewport and
   capture the verdict.
3. For an honest "Avoid" example, take a mint from CoinGecko's newest Solana
   pools (`GET /onchain/networks/solana/new_pools`), check it by mint address,
   and capture whatever verdict the live data produces — never stage one.
4. Switch the UI to Bahasa Indonesia, scroll to the fact cards and checklist,
   and capture.
5. Check each frame: text readable, nothing cut off, numbers sensible, no API
   key anywhere. Update the figures above after recapturing.
