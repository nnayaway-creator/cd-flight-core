# CD Flight Core

A free-to-play space shooter that runs as a **Telegram Mini App** and as a **website**. Players fly sorties, finish daily quests and invite friends. Cash rewards come only from **sponsor-funded quests**. By Collective Disruptive (CD). Status: early access.

- Telegram: https://t.me/cd_space_fighter_bot/app
- Website: https://cd-flight-core.vercel.app

## How it works
- **Login:** automatic inside Telegram; on the website, the official Telegram Login Widget. Both use the same Telegram ID, so the account and balance are shared.
- **Quests:** sponsors prepay a budget. Players do small tasks (join a Telegram channel, watch and answer a quiz, visit a page). The server verifies, then credits the player 50% of the task price. Each quest has a hard budget, a wait time, a gap between quests and a daily limit.
- **Referrals:** a friend who finishes 5 quests counts. The inviter earns skins and rank, plus a small cash bonus while the reward pool lasts.
- **Claims:** minimum $1, and 5 quests since the last claim. Claims are reviewed and **paid manually** by the operator.
- **Wallets:** TON inside Telegram. On the website: Reown (EVM, Solana, TRON, TON), Vara, Starknet (test network) and pasted addresses for Sui, Aptos, Stellar, NEAR and Hedera. Payouts are in USDC or USDT.

## What is live and what is not
| Item | Status |
|---|---|
| Game, login, quests, referrals, claims, Vault admin page | Built; early access |
| Neon visuals, skins, pause-menu upgrades | Built |
| Ads | Removed from use |
| Payouts | Manual only |
| Starknet RewardPool contract (`contracts/cairo`) | Written and tested locally; **not deployed, not audited** |
| Automatic payouts, bot notifications | Not built |

## Stack
HTML5 canvas and plain JavaScript (Vercel), Supabase Postgres and one Edge Function, Telegram Mini App SDK, TON Connect, Reown AppKit, Cairo.

## Setup
Run `supabase/database.sql` once, deploy `supabase/functions/smooth-task/index.ts`, set the secrets (`TELEGRAM_BOT_TOKEN`, `VAULT_ADMIN_SECRET`) and deploy `public/` to Vercel. See `docs/ARCHITECTURE.md`.

## Licence
MIT. See `LICENSE`.
