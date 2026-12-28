# Security

## Report a problem
Email the operator or message the project's Telegram channel admins. Please do not post vulnerabilities publicly. Do not test with other players' accounts.

## What protects the app
- Telegram logins are verified on the server and expire after 24 hours.
- Money-moving database functions are callable only by the service role.
- Quest answers and verification are server-side. Telegram joins are checked with the bot.
- Prepaid budgets, daily limits, gaps between quests and one-time quests limit abuse.
- A claim needs a $1 balance and 5 quests since the last claim. The admin sees each player's proof before paying.
- The admin Vault needs a secret key. Secrets live only in Supabase and Vercel settings, never in the repository.

## Known limits
- One person can run several Telegram accounts. Review claims and blacklist abusers.
- Link quests only prove that the player waited.
- Payouts are manual. The Starknet contract is not deployed or audited, so do not send real funds to it.
- This is early-access software provided as is.
