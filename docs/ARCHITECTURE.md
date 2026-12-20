# Architecture

```
 Player (Telegram Mini App)
        |
        |  static files: index.html, app.js, sw.js          [Vercel]
        v
 Ad networks (GigaPub -> OnClickA -> Monetag)  <---- ad plays in the player's phone
        |
        |  "ad finished" + signed Telegram login
        v
 Supabase Edge Function "smooth-task"                        [Supabase]
   - verifies the Telegram login (HMAC + Ed25519)
   - applies the limits, credits once per ad event
   - calls the database function record_verified_ad_impression
        |
        v
 PostgreSQL (row-level security)                             [Supabase]
   leaderboard, processed_ad_events, pools, tickets,
   payout_audit_ledger, ad_postback_log
        ^
        |  postbacks (what each ad really paid)
 Monetag

 Withdrawals
   Player requests a withdrawal -> row in payout_audit_ledger (QUEUED)
   Admin opens the vault -> PAYOUTS -> approves one payout
   api/payout.js (Vercel, holds the payout key) -> Starknet token transfer
   -> transaction hash saved in the ledger

 Planned: api/payout.js calls the Cairo RewardPool contract instead of a plain transfer,
 so the 70/30 books and the "one payout per reference" rule are enforced on-chain.
```

## Why this shape

- The game stays a static site, so it loads fast inside Telegram on any phone.
- The money logic is on the server and in the database, never in the client.
- The payout key is isolated in its own service. The public API never holds it.
