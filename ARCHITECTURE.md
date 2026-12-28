# Architecture

## Parts
- **public/** (Vercel): `index.html`, `app.js` (game loop, login, claims), `visuals.js` (art, skins), `extras.js` (pause upgrades, hangar, revives), `quests.js` (quests and invite screen), `wallet/` (wallet router and adapters), `sw.js`, `manifest.json`, the Vault admin page.
- **api/payout.js** (Vercel function): lets the admin send Starknet claims and mark manual claims paid.
- **supabase/functions/smooth-task/index.ts** (Edge Function): the only server the app talks to. Verifies Telegram logins, lists and verifies quests, records claims.
- **Supabase Postgres:** players (`leaderboard`), `quests`, `quest_completions`, `quest_attempts`, `quest_settings`, `referrals`, `payout_audit_ledger`.
- **contracts/cairo:** an optional Starknet reward pool. Not deployed.

## Login
Telegram `initData` is verified on the server (HMAC with the bot token, or Telegram's public key). On the website, the Login Widget data is verified with the bot token. Players are matched by Telegram ID.

## Money flow
1. A sponsor prepays the operator. The operator sets a quest's reward and budget.
2. A verified quest completion runs one database function that checks limits, lowers the budget and credits the player and the house.
3. The player claims. The server refuses unless balance and quest rules are met, subtracts the balance and queues a claim.
4. The operator pays from their own wallet and marks the claim paid.

The database holds balances as numbers. Real funds sit in the operator's wallets.

## Controls
Money functions are executable only by the service role. Quest answers stay on the server. Limits: one completion per quest per day, a gap between quests, a daily cap, prepaid budgets, one-time quests.
