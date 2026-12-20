# CD Flight Core (Collective Disruptive)

A free-to-play HTML5 space shooter that runs inside Telegram. Rewarded-ad revenue funds a transparent community reward pool.

- **Play (Telegram Mini App):** https://t.me/cd_space_fighter_bot/app/
- **Contact (Telegram):** https://t.me/Nnayaway
- **Built and operated by:** Collective Disruptive (CD)

## What it is

Players fly a ship through 300 campaign stages and an endless mode. After a round they can watch a rewarded ad to revive or to earn pool tickets. Nothing is ever bought or staked: **players never pay or deposit anything.** Rewards come from advertising revenue.

## How rewards work (70 / 30)

Every completed rewarded ad is credited at a configurable revenue estimate (`AD_ECPM_USD`, the price of 1,000 ads). That amount is split in the database:

| Share | Goes to |
|---|---|
| 70% | Community reward pool. A normal pool ad gives the player a ticket; the pool funds daily regional and weekly draws. A "revive" ad credits the player's own balance directly. |
| 30% | House / treasury |

The estimate is reconciled against what the ad networks really pay. Every network postback is logged (`ad_postback_log`) so estimated credits can be compared with real revenue and the rate adjusted.

## Status: what works today, what is in progress, what is planned

| Area | Status |
|---|---|
| Game (HTML5 canvas, 300 stages, bosses, armory) | Works, live in Telegram |
| Telegram identity: each player verified from Telegram's signed login (bot-token HMAC **and** Telegram's public-key signature) | Works |
| Ad waterfall: GigaPub, then OnClickA, then Monetag | Works |
| Crediting with anti-abuse limits (one credit per 25 s, daily ticket cap, no double credit) | Works |
| PostgreSQL schema, row-level security, reward functions | Works |
| Admin vault (pools, KPIs, audit ledger) | Works |
| Monetag postback logging (real vs estimated revenue) | Built; needs the postback URL set on the network side |
| Withdrawal requests with an auditable ledger | Works |
| Starknet payout worker (admin-approved, one payout at a time, caps, test network by default) | Built and tested against simulated services. Starknet Sepolia test run is the next step |
| Cairo `RewardPool` contract | **Draft. Not deployed. No address.** Tests written; CI will compile and run them |
| Starknet wallet connect | Planned |
| Other chains (Avalanche, Vara, Solana) | Not supported. Research only |

## Early numbers (test phase)

The game is in a closed test with a handful of testers. Real ad revenue so far is tiny: on 7 test impressions (Nigeria) Monetag's dashboard showed about $0.001 in total, a CPM of 0.14. We publish this on purpose: reward rates must follow measured revenue, not hope.

## Starknet

Starknet is the primary chain. Today a player binds a Starknet address and requests a withdrawal in USDC or STRK; the request is recorded in an auditable ledger and an admin approves each payout. The payout worker (`api/payout.js`) sends the token transfer with starknet.js and records the transaction hash. The Cairo contract in `contracts/cairo` keeps on-chain 70/30 books and pays out with a unique reference per payout, so a payout can never be repeated. Integrating the worker with the contract is Milestone 1.

## Other chains

We are evaluating Avalanche, Gear/Vara and Solana. **No other chain is supported today.** We will add one only after the Starknet flow is proven end to end.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). In short: Telegram Mini App (static files on Vercel) calls a Supabase Edge Function, which verifies the Telegram login and writes to PostgreSQL. A separate Vercel function with its own keys handles Starknet payouts.

## Security

See [SECURITY.md](SECURITY.md). Secrets live only in environment variables. The public Supabase anon key in the client is public by design; access is controlled by row-level security and server-side functions.

## Roadmap (3 months)

See [docs/ROADMAP.md](docs/ROADMAP.md).

## Repository layout

```
index.html, app.js, sw.js, manifest.json, vercel.json   the game (static)
Hustle-Control-Vault-9284.html                          admin dashboard (needs the admin secret)
api/payout.js                                           Starknet payout worker (Vercel)
supabase/functions/smooth-task/index.ts                 backend API (Supabase Edge Function)
supabase/sql/                                           database setup scripts
contracts/cairo/                                        Cairo RewardPool contract + tests
docs/                                                   architecture and roadmap
```

## Run the contract tests

```
cd contracts/cairo
scarb build
snforge test
```

The same commands run automatically on every push (see `.github/workflows/cairo.yml`).

## License

MIT. See [LICENSE](LICENSE).
