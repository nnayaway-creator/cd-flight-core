// Browser only: get-starknet (Ready / Braavos) on Sepolia.
import { CONFIG } from "./config.js";
let lib;
export const contract = () => CONFIG.starknetContractAddress
  ? { address: CONFIG.starknetContractAddress, abi: CONFIG.starknetAbi } : null;
export async function connect(onChange) {
  lib ||= await import("https://esm.sh/get-starknet@3.3.3").catch(() => null);
  const wallet = lib ? await lib.connect()
    : window.starknet_argentX || window.starknet_braavos || window.starknet;
  if (!wallet) throw new Error("No Starknet wallet. Open in the Ready or Braavos browser.");
  const [a] = await wallet.request({ type: "wallet_requestAccounts" });
  const chain = await wallet.request({ type: "wallet_requestChainId" });
  if (chain !== "0x534e5f5345504f4c4941" && chain !== "SN_SEPOLIA") throw new Error("Switch your wallet to Sepolia.");
  onChange("0x" + a.slice(2).padStart(64, "0").toLowerCase(), wallet.name || "Starknet");
}
export async function disconnect() {
  await lib?.disconnect({ clearLastWallet: true });
}
