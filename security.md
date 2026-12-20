# Security

## Reporting a problem

Message us on Telegram: https://t.me/Nnayaway. Please do not post vulnerabilities publicly before we have replied.

## How the system protects players and money

- **Identity.** The backend only trusts Telegram's signed login data. It is checked two ways: HMAC with the bot token, and Telegram's own Ed25519 public key with the bot's number. A player ID sent by the client is never trusted.
- **Crediting.** Each ad has a unique event ID that contains the player's ID. A credit can happen once per event. Limits: one credited ad per 25 seconds per player, a daily ticket cap and a daily credit cap.
- **Database.** Row-level security is on for every table. Money functions are callable only by the server's service role.
- **Payouts.** Withdrawals are recorded in a ledger. Starknet payouts are sent one at a time, only after an admin approves each one. They default to the test network. Mainnet needs an explicit environment switch. There is a per-payout cap and a daily cap. The payout key lives only in the payout service's environment variables.
- **Secrets.** No secret is stored in this repository. See `.env.example` for the names only.

## Known limitations (we state them openly)

- The backend cannot prove an ad was actually watched; it relies on the ad network SDK reporting completion, plus the limits above.
- Credits use a revenue estimate, not each ad's exact price. Estimates are reconciled against network postbacks and dashboards.
- The Cairo contract is a draft, not audited and not deployed.
- The Supabase anon key in the client code is public by design. It can only do what row-level security allows.
