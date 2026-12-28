import { CONFIG } from "./config.js";
// Single place that decides which wallets exist. Telegram: TON only. Browser: Reown + Starknet.
const inTelegram = Boolean(window.Telegram?.WebApp?.initData);
window.CD_WALLETS = true; // stops app.js overwriting the wallet label
const $ = (id) => document.getElementById(id);
const state = { status: "idle", address: "", provider: "", kind: "", error: "", network: "" };
const kinds = inTelegram
  ? { ton: ["CONNECT TON WALLET", () => import("./ton.js")] }
  : {
      ...(CONFIG.reownProjectId ? { reown: ["EVM / SOLANA / TRON / TON", () => import("./reown.js")] } : {}),
      vara: ["VARA (SUBWALLET / TALISMAN / NOVA)", () => import("./vara.js")],
      starknet: ["STARKNET (SEPOLIA)", () => import("./starknet.js")],
    };
let adapter;

async function api(path, body) {
  const r = await fetch(CDEngine.backendUrl + path, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, initData: getTelegramInitDataString() }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error(j.error || "Server error " + r.status);
  return j;
}
function render() {
  const { status, address, provider, error } = state;
  $("starknet-bound-badge").textContent =
    status === "loading" ? "CONNECTING…" :
    status === "error" ? error :
    address ? `${provider} ${address.slice(0, 6)}…${address.slice(-4)}` : "NO WALLET CONNECTED";
  $("cd-disconnect").hidden = !address;
}
const set = (patch) => { Object.assign(state, patch); render(); };
const fail = (e) => set({ status: "error", error: e?.message || "Wallet connection failed." });

const NETWORK = { eip155: "EVM", solana: "SOLANA", tron: "TRON", ton: "TON", vara: "VARA" };
async function onAccount(address, provider, namespace) {
  if (!address) return set({ status: "idle", address: "", provider: "" });
  set({ status: "connected", address, provider, error: "", network: NETWORK[namespace] || "" });
  try {
    if (state.kind === "ton") await api("/api/v1/auth/bind-ton-wallet", { ton_address: address });
    if (state.kind === "starknet") await api("/api/v1/auth/bind-starknet-wallet", { starknet_address: address });
  } catch (e) { fail(e); }
}
export async function connect(kind) {
  if (!kinds[kind]) return;
  set({ status: "loading", error: "" });
  try {
    if (state.kind && state.kind !== kind) await disconnect();
    set({ status: "loading", kind });
    adapter = await kinds[kind][1]();
    await adapter.connect(onAccount);
    if (!state.address) set({ status: "idle" }); // picker is open or was closed
  } catch (e) { fail(e); }
}
export async function disconnect() {
  try { await adapter?.disconnect(); } catch (e) { console.warn(e); }
  set({ status: "idle", address: "", provider: "", kind: "", error: "" });
}
export const activeAddress = () => state.address;
export const providerName = () => state.provider;
export const status = () => state.status;
window.CDWallet = { connect, disconnect, activeAddress, providerName, status };

const box = $("cd-wallet");
for (const [kind, [label]] of Object.entries(kinds)) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "hud-btn hud-btn-primary"; b.style.padding = "12px";
  b.textContent = label; b.onclick = () => connect(kind);
  box.append(b);
}
const off = document.createElement("button");
off.type = "button"; off.id = "cd-disconnect"; off.className = "hud-btn"; off.textContent = "DISCONNECT";
off.onclick = disconnect;
box.append(off);
if (!inTelegram) {
  const more = document.createElement("details");
  more.style.gridColumn = "1 / -1";
  more.innerHTML = '<summary class="hud-btn" style="padding:10px">OTHER NETWORKS (PASTE ADDRESS)</summary>' +
    '<div class="sheet-grid-2" style="margin-top:6px"><select id="cd-net">' +
    [["EVM", "Ethereum-type chains (USDC)"], ["SOLANA", "Solana (USDC)"], ["TRON", "TRON (USDT)"], ["SUI", "Sui"], ["APTOS", "Aptos"], ["STELLAR", "Stellar"], ["NEAR", "NEAR"], ["HEDERA", "Hedera"]]
      .map(([v, l]) => `<option value="${v}">${l.includes("(") ? l : l + " (USDC)"}</option>`).join("") +
    '</select><input id="cd-addr" type="text" placeholder="Your wallet address" autocomplete="off" />' +
    '<button type="button" id="cd-use" class="hud-btn hud-btn-primary" style="grid-column:1/-1;padding:10px">USE THIS ADDRESS</button></div>';
  box.append(more);
  more.querySelector("#cd-use").onclick = () => {
    const address = more.querySelector("#cd-addr").value.trim();
    if (address.length < 6) return alert("Paste your wallet address first.");
    set({ status: "connected", kind: "manual", provider: more.querySelector("#cd-net").value, network: more.querySelector("#cd-net").value, address, error: "" });
    alert("Check the address carefully. Money sent to a wrong address cannot be recovered.");
  };
}
const claim = document.querySelector('[onclick="claimStarknetSettlement()"]');
claim.textContent = "CLAIM TO CONNECTED WALLET (MIN $1.00)";
window.claimStarknetSettlement = async () => {
  if (!state.address) return alert("Connect your wallet first.");
  if ((state.kind === "reown" || state.kind === "vara") && !state.network) return alert("This wallet's network is not supported yet.");
  const amount = Number($("starknet-withdraw-amount").value);
  claim.disabled = true;
  try {
    const r = state.kind === "ton" ? await api("/api/v1/finance/withdraw-ton", { amount })
      : (state.kind === "reown" || state.kind === "vara" || state.kind === "manual") ? await api("/api/v1/finance/withdraw-wallet", { amount, network: state.network, address: state.address })
      : await api("/api/v1/finance/withdraw", { amount, tokenSymbol: "STRK", starknet_address: state.address });
    alert("Claim queued for approval. Ref: " + r.tx_reference);
    await executeTelegramSilentAuthentication();
  } catch (e) { alert(e.message); }
  claim.disabled = false;
};
render();
