// api/payout.js - Vercel Node function: sends queued Starknet withdrawals (admin-approved, one at a time).
// SAFE BY DEFAULT: runs on the Starknet TEST network (sepolia) unless you explicitly allow mainnet.
// The admin wallet's private key lives ONLY in Vercel Environment Variables, never in the game.
import { createClient } from "@supabase/supabase-js";
const STRK_ADDRESS_DEFAULT = "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d";
const USDC_MAINNET_DEFAULT = "0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06c3cc4b7fff";
const CHAIN_NAMES = { mainnet: "SN_MAIN", sepolia: "SN_SEPOLIA" };
function safeEqual(a, b) {
 const ea = new TextEncoder().encode(String(a));
 const eb = new TextEncoder().encode(String(b));
 let diff = ea.length ^ eb.length;
 const n = Math.max(ea.length, eb.length);
 for (let i = 0; i < n; i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
 return diff === 0;
}
export function toBaseUnits(value, decimals) {
 const [i, f = ""] = String(value).split(".");
 const frac = (f + "0".repeat(decimals)).slice(0, decimals); // cut, never round up: we never overpay
 return BigInt(i || "0") * 10n ** BigInt(decimals) + BigInt(frac || "0");
}
function isValidStarknetAddress(a) {
 return /^0x[0-9a-f]{50,64}$/i.test(String(a || "").trim());
}
function hexToAscii(hex) {
 try {
  return Buffer.from(String(hex).replace(/^0x/, ""), "hex").toString("utf8");
 } catch {
  return "";
 }
}
function readConfig(env) {
 const network = String(env.STARKNET_NETWORK || "sepolia").trim().toLowerCase() === "mainnet" ? "mainnet" : "sepolia";
 const tokens = {
  STRK: { address: (env.STARKNET_STRK_ADDRESS || STRK_ADDRESS_DEFAULT).trim(), decimals: 18 },
  USDC: { address: (env.STARKNET_USDC_ADDRESS || (network === "mainnet" ? USDC_MAINNET_DEFAULT : "")).trim(), decimals: 6 },
 };
 return {
  network,
  mainnetAllowed: String(env.STARKNET_ALLOW_MAINNET || "").trim().toLowerCase() === "yes",
  rpcUrl: String(env.STARKNET_RPC_URL || "").trim(),
  adminAddress: String(env.STARKNET_ADMIN_ACCOUNT_ADDRESS || "").trim().toLowerCase(),
  adminKey: String(env.STARKNET_ADMIN_PRIVATE_KEY || "").trim(),
  maxPayoutUsd: Number(env.STARKNET_MAX_PAYOUT_USD || 5),
  dailyCapUsd: Number(env.STARKNET_DAILY_PAYOUT_CAP_USD || 25),
  tokens,
 };
}
const todayStartIso = () => new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z").toISOString();
async function makeChain(cfg, loadStarknet) {
 const sn = await loadStarknet();
 const provider = new sn.RpcProvider({ nodeUrl: cfg.rpcUrl });
 let account;
 try {
  account = new sn.Account({ provider, address: cfg.adminAddress, signer: cfg.adminKey }); //starknet.js v8 style
 } catch {
  account = new sn.Account(provider, cfg.adminAddress, cfg.adminKey); // older style fallback
 }
 return { sn, provider, account };
}
async function checkChain(cfg, provider) {
 const chainHex = await provider.getChainId();
 const name = hexToAscii(chainHex) || String(chainHex);
 const expected = CHAIN_NAMES[cfg.network];
 return { name, expected, ok: name === expected };
}
async function readBalance(sn, provider, token, owner) {
 try {
  const r = await provider.callContract({ contractAddress: token.address, entrypoint: "balanceOf", calldata: [owner] });
  const arr = Array.isArray(r) ? r : r?.result || [];
  return BigInt(arr[0] || 0) + (BigInt(arr[1] || 0) << 128n);
 } catch {
  return null;
 }
}
function configProblems(cfg, needKey = true) {
 const p = [];
 if (!cfg.rpcUrl) p.push("STARKNET_RPC_URL is not set (use your own node URL, e.g. from Alchemy, with RPC version v0_10)");
 if (!isValidStarknetAddress(cfg.adminAddress)) p.push("STARKNET_ADMIN_ACCOUNT_ADDRESS is missing or not a valid address");
 if (needKey && !cfg.adminKey) p.push("STARKNET_ADMIN_PRIVATE_KEY is not set");
 if (cfg.network === "mainnet" && !cfg.mainnetAllowed) p.push("mainnet is blocked: set STARKNET_ALLOW_MAINNET=yes to allow real payouts");
 return p;
}
export async function handlePayout(body, auth, deps) {
 const { env, db, loadStarknet } = deps;
 const adminSecret = String(env.VAULT_ADMIN_SECRET || "").trim();
 if (!adminSecret || !safeEqual(auth, adminSecret)) return [401, { success: false, error: "Unauthorized." }];
 const cfg = readConfig(env);
 const action = String(body?.action || "");
 if (action === "list") {
  const { data, error } = await db
   .from("payout_audit_ledger")
   .select("*")
   .order("created_at", { ascending: false })
   .limit(50);
  if (error) return [500, { success: false, error: error.message }];
  const ids = [...new Set((data || []).map((r) => r.user_id).filter(Boolean))];
const { data: pr } = ids.length ? await db.rpc("claim_proof", { p_user_ids: ids }) : { data: [] };
const proof = {};
for (const x of pr || []) proof[x.user_id] = x;
return [200, { success: true, network: cfg.network, mainnet_allowed: cfg.mainnetAllowed, payouts: data || [], proof }];
 }
 if (action === "status") {
  const out = {
   success: true, network: cfg.network, mainnet_allowed: cfg.mainnetAllowed,
   rpc_set: Boolean(cfg.rpcUrl), admin_address_set: isValidStarknetAddress(cfg.adminAddress), admin_key_set: Boolean(cfg.adminKey), max_payout_usd: cfg.maxPayoutUsd, daily_cap_usd: cfg.dailyCapUsd, problems: configProblems(cfg),
  };
  if (!out.problems.length || (out.rpc_set && out.admin_address_set)) {
   try {
    const { sn, provider } = await makeChain(cfg, loadStarknet);
    const chain = await checkChain(cfg, provider);
    out.chain = chain;
    out.balances = {};
    for (const sym of ["STRK", "USDC"]) {
     const t = cfg.tokens[sym];
     if (!t.address) { out.balances[sym] = "no address for this network"; continue; }
     const b = await readBalance(sn, provider, t, cfg.adminAddress);
     out.balances[sym] = b === null ? "could not read" : Number(b) / 10 ** t.decimals;
    }
   } catch (e) {
    out.chain_error = String(e?.message || e).slice(0, 200);
   }
  }
  return [200, out];
 }
 const id = String(body?.payout_id || "");
 if (!id) return [400, { success: false, error: "payout_id is required." }];
 if (action === "requeue") {
  const { data } = await db.from("payout_audit_ledger").update({ status: "QUEUED", error:
null }).eq("payout_id", id).eq("status", "FAILED").select("*");
  if (!data || !data.length) return [400, { success: false, error: "Only FAILED payouts can be requeued." }];
  return [200, { success: true, payout_id: id, status: "QUEUED" }];
 }
 if (action === "mark_paid") {
const tx = String(body?.tx || "").trim().slice(0, 120);
if (!tx) return [400, { success: false, error: "Enter the transaction ID or a note." }];
const { data } = await db.from("payout_audit_ledger")
.update({ status: "SETTLED_SUCCESS", onchain_tx_hash: tx, settled_at: new Date().toISOString() })
.eq("payout_id", id).eq("status", "QUEUED").not("bank_code", "in", "(STRK,USDC)").select("*");
if (!data || !data.length) return [400, { success: false, error: "Only queued manual claims can be marked paid." }];
return [200, { success: true, payout_id: id, status: "SETTLED_SUCCESS" }];
}
if (action === "check") {
  const { data: row } = await db.from("payout_audit_ledger").select("*").eq("payout_id", id).maybeSingle();
  if (!row) return [404, { success: false, error: "Payout not found." }];
  if (!row.onchain_tx_hash) return [400, { success: false, error: "This payout has no transaction hash yet." }];
  const problems = configProblems(cfg, false);
  if (problems.length) return [400, { success: false, error: problems[0] }];
  try {
   const { provider } = await makeChain(cfg, loadStarknet);
   const st = await provider.getTransactionStatus(row.onchain_tx_hash);
   const exec = String(st?.execution_status || "");
   const fin = String(st?.finality_status || "");
   let status = row.status;
   if (exec === "SUCCEEDED" && (fin === "ACCEPTED_ON_L2" || fin === "ACCEPTED_ON_L1")) status = "SETTLED_SUCCESS";
   else if (exec === "REVERTED") status = "FAILED_REVERTED";
   if (status !== row.status) {
    await db.from("payout_audit_ledger").update({ status, settled_at: status === "SETTLED_SUCCESS" ? new Date().toISOString() : null }).eq("payout_id", id);
   }
   return [200, { success: true, payout_id: id, status, finality_status: fin, execution_status:
exec }];
  } catch (e) {
   return [502, { success: false, error: "Could not read the transaction: " + String(e?.message || e).slice(0, 160) }];
  }
 }
 if (action !== "send") return [400, { success: false, error: "Unknown action." }];
 // ---------- SEND (one payout, admin approved) ----------
 if (body?.confirm !== true) return [400, { success: false, error: "Confirmation missing." }];
 const problems = configProblems(cfg);
 if (problems.length) return [400, { success: false, error: problems[0] }];
 const { data: row } = await db.from("payout_audit_ledger").select("*").eq("payout_id", id).maybeSingle();
 if (!row) return [404, { success: false, error: "Payout not found." }];
 if (row.status !== "QUEUED") return [400, { success: false, error: `Payout is ${row.status}, not QUEUED.` }];
 const symbol = String(row.bank_code || "").toUpperCase();
 const token = cfg.tokens[symbol];
 if (!token) return [400, { success: false, error: "Unsupported token." }];
 if (!token.address) return [400, { success: false, error: `${symbol} has no address for $ {cfg.network}. Set STARKNET_${symbol}_ADDRESS.` }];
 const recipient = String(row.bank_account || "").trim().toLowerCase();
 if (!isValidStarknetAddress(recipient)) return [400, { success: false, error: "Recipient address is not valid." }];
 const usd = Number(row.payout_amount || 0);
 if (!(usd > 0)) return [400, { success: false, error: "Amount is not valid." }];
 if (usd > cfg.maxPayoutUsd) return [400, { success: false, error: `Above the per-payout cap of $${cfg.maxPayoutUsd}. Raise STARKNET_MAX_PAYOUT_USD if intended.` }];
 let tokensText;
 if (symbol === "USDC") tokensText = usd.toFixed(6);
 else {
  const price = Number(body?.strk_price_usd);
  if (!(price > 0)) return [400, { success: false, error: "STRK needs strk_price_usd (the current STRK price in USD)." }];
  tokensText = (usd / price).toFixed(9);
 }
 const amountBase = toBaseUnits(tokensText, token.decimals);
 if (amountBase <= 0n) return [400, { success: false, error: "Amount is too small." }];
 // daily cap
 const { data: sentToday } = await db.from("payout_audit_ledger").select("payout_amount").in("status", ["SENDING", "SENT_UNCONFIRMED", "SETTLED_SUCCESS"]).gte("sent_at", todayStartIso());
 const spent = (sentToday || []).reduce((t, r) => t + Number(r.payout_amount || 0), 0);
 if (spent + usd > cfg.dailyCapUsd) return [400, { success: false, error: `Daily cap of $${cfg.dailyCapUsd} would be exceeded (already $${spent.toFixed(2)} today).` }];
 // claim the row so it can never be sent twice
 const { data: claimed } = await db.from("payout_audit_ledger").update({ status: "SENDING", sent_at: new Date().toISOString(), network: cfg.network, token_amount: tokensText, error:
null }).eq("payout_id", id).eq("status", "QUEUED").select("*");
 if (!claimed || !claimed.length) return [409, { success: false, error: "Another request already took this payout." }];
 let chain;
 try {
  chain = await makeChain(cfg, loadStarknet);
  const net = await checkChain(cfg, chain.provider);
  if (!net.ok) throw new Error(`RPC is on ${net.name}, but STARKNET_NETWORK expects $ {net.expected}.`);
  const bal = await readBalance(chain.sn, chain.provider, token, env.STARKNET_POOL_ADDRESS || cfg.adminAddress);
  if (bal !== null && bal < amountBase) throw new Error(`Admin wallet has too little $ {symbol}.`);
 } catch (e) {
  await db.from("payout_audit_ledger").update({ status: "FAILED", error: String(e?.message || e).slice(0, 200) }).eq("payout_id", id);
  return [400, { success: false, error: String(e?.message || e).slice(0, 200), status: "FAILED" }];
 }
 let hash;
 try {
  const { sn, account } = chain;
  const res = await account.execute({
   ...(env.STARKNET_POOL_ADDRESS
        ? { contractAddress: env.STARKNET_POOL_ADDRESS, entrypoint: "payout",
            calldata: sn.CallData.compile({ recipient, amount: sn.cairo.uint256(amountBase), ref_id: sn.shortString.encodeShortString(row.tx_reference) }) }
        : { contractAddress: token.address, entrypoint: "transfer",
            calldata: sn.CallData.compile({ recipient, amount: sn.cairo.uint256(amountBase) }) }),
  });
  hash = res?.transaction_hash;
  if (!hash) throw new Error("No transaction hash returned.");
 } catch (e) {
  await db.from("payout_audit_ledger").update({ status: "FAILED", error: String(e?.message || e).slice(0, 200) }).eq("payout_id", id);
  return [502, { success: false, error: "Sending failed: " + String(e?.message || e).slice(0, 160), status: "FAILED" }];
 }
 // the transaction is out: remember the hash FIRST, then try to confirm
 await db.from("payout_audit_ledger").update({ status: "SENT_UNCONFIRMED", onchain_tx_hash: hash }).eq("payout_id", id);
 try {
  await Promise.race([
   chain.provider.waitForTransaction(hash, { retryInterval: 3000 }),
   new Promise((_, rej) => setTimeout(() => rej(new Error("still waiting")), 25000)),
  ]);
  const st = await chain.provider.getTransactionStatus(hash);
  if (String(st?.execution_status) === "SUCCEEDED") {
   await db.from("payout_audit_ledger").update({ status: "SETTLED_SUCCESS", settled_at: new Date().toISOString() }).eq("payout_id", id);
   return [200, { success: true, status: "SETTLED_SUCCESS", tx_hash: hash, network: cfg.network, token_amount: tokensText, token: symbol }];
  }
 } catch (_) { /* not confirmed yet: use "check" later */ }
 return [200, { success: true, status: "SENT_UNCONFIRMED", tx_hash: hash, network: cfg.network, token_amount: tokensText, token: symbol, note: "Sent. Press Check in a minute to confirm." }];
}
export default async function handler(req, res) {
 res.setHeader("Cache-Control", "no-store");
 if (req.method !== "POST") return res.status(405).json({ success: false, error: "POST only." }); const authHeader = String(req.headers["authorization"] || "");
 const auth = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : ""; const url = process.env.SUPABASE_URL;
 const key = (process.env.DB_SERVICE_KEY || "").trim() || process.env.SUPABASE_SERVICE_ROLE_KEY;
 if (!url || !key) return res.status(500).json({ success: false, error: "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set in Vercel." });
 const db = createClient(url, key, { auth: { persistSession: false } });
 try {
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const [status, payload] = await handlePayout(body, auth, { env: process.env, db, loadStarknet: () => import("starknet") });
  return res.status(status).json(payload);
 } catch (e) {
  return res.status(500).json({ success: false, error: String(e?.message || e).slice(0, 200) });
 }
}
