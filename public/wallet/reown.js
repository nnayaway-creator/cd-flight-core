// Browser only: Reown AppKit (EVM, Solana, Bitcoin, TRON, TON).
import { CONFIG } from "./config.js";
const V = "1.8.19";
const from = (p) => import(`https://esm.sh/${p}`);
let modal;
async function init(onChange) {
  if (!CONFIG.reownProjectId) throw new Error("Reown is not set up yet (no project ID).");
  const [{ createAppKit }, nets] = await Promise.all([
    from(`@reown/appkit@${V}`), from(`@reown/appkit@${V}/networks`),
  ]);
  const make = (pkg, name) => from(`@reown/${pkg}@${V}`).then((m) => new m[name]());
  // One chain failing to load must not break the others.
  const results = await Promise.allSettled([
    make("appkit-adapter-ethers", "EthersAdapter"),
    make("appkit-adapter-solana", "SolanaAdapter"),
    make("appkit-adapter-ton", "TonAdapter"),
    make("appkit-adapter-tron", "TronAdapter"),
  ]);
  const adapters = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  if (!adapters.length) throw new Error("Could not load wallets. Check your network.");
  const networks = ["mainnet", "solana", "ton", "tronMainnet"].map((n) => nets[n]).filter(Boolean);
  modal = createAppKit({
    adapters, networks, projectId: CONFIG.reownProjectId,
    metadata: { name: "CD Flight Core", description: "CD Flight Core", url: location.origin, icons: [location.origin + "/icon-192.png"] },
    features: { email: false, socials: false, analytics: false },
  });
  modal.subscribeAccount((acc) => onChange(acc.isConnected ? acc.address : "", "Reown", String(acc.caipAddress || "").split(":")[0]));
}
export async function connect(onChange) {
  if (!modal) await init(onChange);
  await modal.open();
}
export async function disconnect() {
  await modal?.disconnect();
}
