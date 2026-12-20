# Roadmap: 3 months

Each milestone has a deliverable you can check.

## Month 1 (January 2027): prove the Starknet flow end to end
- CI: the Cairo contract compiles and its tests pass on every push. *Deliverable: green check on the repository.*
- Deploy `RewardPool` to **Starknet Sepolia**. *Deliverable: contract address and explorer link in the README.*
- Run a real test payout: ad -> credit -> withdrawal request -> admin approval -> Sepolia transfer. *Deliverable: transaction hash in the ledger and a short demo video.*
- Weekly revenue report: credited amount vs what the ad networks report. *Deliverable: a published table.*

## Month 2 (February 2027): wallets and a limited mainnet beta
- Starknet wallet connect with proof of address ownership. *Deliverable: players bind an address by signing a message.*
- Payout worker calls the contract (`payout` with a unique reference). *Deliverable: on-chain "paid" events match the ledger.*
- Limited mainnet beta: invited players only, small caps, manual approval. *Deliverable: first mainnet payouts with public transaction hashes.*
- Independent review of the contract and payout service.
- Target: 500 real users.

## Month 3 (March 2027): open the beta and measure
- Open beta with daily caps and a public transparency page (funded, paid, pools).
- Referral program with abuse checks.
- Second-chain research: pick at most one other ecosystem and write an adapter interface. *No second chain is claimed until it runs.*
- Target: 2,000 real users and a measured revenue per user.

## What we will not claim
We will not claim support for a chain, a deployment or a revenue number until it exists and can be checked.
