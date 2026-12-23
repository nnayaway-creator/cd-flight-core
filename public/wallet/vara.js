// Browser only: Vara wallets (SubWallet, Talisman, Nova, Polkadot.js). Reown has no Vara, so this is separate.
const PREFERRED = ["subwallet-js", "talisman", "polkadot-js"];
export async function connect(onChange) {
  const injected = window.injectedWeb3 || {};
  const names = Object.keys(injected);
  if (!names.length) throw new Error("No Vara wallet found. Open this page in the SubWallet, Talisman or Nova browser.");
  const name = PREFERRED.find((n) => injected[n]) || names[0];
  const ext = await injected[name].enable("CD Flight Core");
  const accounts = await ext.accounts.get();
  if (!accounts.length) throw new Error("This wallet has no accounts. Create one first.");
  const { encodeAddress, decodeAddress } = await import("https://esm.sh/@polkadot/util-crypto@13.5.3");
  const vara = encodeAddress(decodeAddress(accounts[0].address), 137); // Vara address format
  onChange(vara, name, "vara");
}
export async function disconnect() {}
