# CD RewardPool (Cairo)

**Status: draft. Not deployed. Not audited. There is no mainnet address.**

`src/reward_pool.cairo` holds one ERC-20 token (USDC or STRK). Funding is split 70% / 30% in the contract's own books. An operator pays players out of the 70% side only, each payout with a unique `ref_id`, so it can never be paid twice. The owner can withdraw from the 30% side only. The owner can pause payouts.

`src/mock_erc20.cairo` is a fake token used only by the tests. Never deploy it.

## Build and test

```
scarb build
snforge test
```

Tested versions: Scarb 2.9.2, Starknet Foundry 0.35.0. These may need a newer pin as Starknet upgrades. The same commands run in GitHub Actions on every push (`.github/workflows/cairo.yml`).

## Deploy to Starknet Sepolia (planned, with sncast)

1. `sncast declare --contract-name RewardPool`
2. `sncast deploy --class-hash <hash> --constructor-calldata <owner> <operator> <token>`
3. Put the address and explorer link in the main README.

The address is added only after a real deployment.
