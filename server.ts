// Deno Deploy Edge Backend for CD Flight Core (Telegram Mini App + Starknet Mainnet SN_MAIN)
// Straight 70% User/Community / 30% House Engagement Reward Pool
// Strict Zero-Credit Rule: Nothing is credited unless an ad event is verified as valued.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

// All Environment Variables synced with Deno Deploy (cd-flight-core)
const CRON_SECRET = Deno.env.get("CRON_SECRET") || "";
const HMAC_SERVER_SECRET = Deno.env.get("HMAC_SERVER_SECRET") || "";
const STARKNET_ADMIN_ACCOUNT_ADDRESS =
  Deno.env.get("STARKNET_ADMIN_ACCOUNT_ADDRESS") || "";
const STARKNET_ADMIN_PRIVATE_KEY =
  Deno.env.get("STARKNET_ADMIN_PRIVATE_KEY") || "";
const STARKNET_RPC_URL =
  Deno.env.get("STARKNET_RPC_URL") ||
  "https://starknet-mainnet.public.blastapi.io/rpc/v0_7";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const VAULT_ADMIN_SECRET = Deno.env.get("VAULT_ADMIN_SECRET") || "";
const MONETAG_POSTBACK_SECRET = Deno.env.get("MONETAG_POSTBACK_SECRET") || "";

const DAILY_POOL_TICKET_CAP = 5;
const MIN_WITHDRAWAL_USD = 1.0;
const COMMUNITY_SHARE_RATIO = 0.7;
const HOUSE_SHARE_RATIO = 0.3;

const NATION_STATE_CATALOG: Record<
  string,
  {
    countryCode: string;
    countryName: string;
    regions: Array<{ stateCode: string; stateName: string }>;
  }
> = {
  NG: {
    countryCode: "NG",
    countryName: "Nigeria",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LA", stateName: "Lagos State" },
      { stateCode: "AN", stateName: "Anambra State" },
      { stateCode: "KN", stateName: "Kano State" },
      { stateCode: "FC", stateName: "Abuja FCT" },
    ],
  },
  US: {
    countryCode: "US",
    countryName: "United States",
    regions: [
      { stateCode: "GLOBAL", stateName: "Global / General" },
      { stateCode: "CA", stateName: "California" },
      { stateCode: "NY", stateName: "New York" },
      { stateCode: "TX", stateName: "Texas" },
    ],
  },
  GH: {
    countryCode: "GH",
    countryName: "Ghana",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AA", stateName: "Greater Accra" },
      { stateCode: "AH", stateName: "Ashanti Region" },
    ],
  },
  KE: {
    countryCode: "KE",
    countryName: "Kenya",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "30", stateName: "Nairobi County" },
      { stateCode: "21", stateName: "Mombasa County" },
    ],
  },
  ZA: {
    countryCode: "ZA",
    countryName: "South Africa",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "GP", stateName: "Gauteng" },
      { stateCode: "WC", stateName: "Western Cape" },
    ],
  },
  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LND", stateName: "London Core" },
      { stateCode: "MAN", stateName: "Manchester" },
    ],
  },
};

const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      })
    : null;

const memoryStore = {
  users: new Map<string, Record<string, unknown>>(),
  postbacks: new Map<string, Record<string, unknown>>(),
  verifiedEvents: new Map<string, Record<string, unknown>>(),
  ledger: [] as Array<Record<string, unknown>>,
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-Client-Timestamp, X-Telegram-Init-Data, X-Cron-Secret, X-Vault-Secret",
  };
}

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(),
    },
  });
}

function getUtcDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeRegionId(countryCode: string, stateCode: string) {
  const cc = (countryCode || "NG").toUpperCase();
  const sc = (stateCode || "GLOBAL").toUpperCase();
  return sc === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${sc}`;
}

function isValidStarknetAddress(addr: string) {
  return /^0x[0-9a-f]{50,64}$/i.test(String(addr || "").trim());
}

function computeRewardSplit(estimatedPriceUsd: number) {
  const gross =
    Number.isFinite(estimatedPriceUsd) && estimatedPriceUsd > 0
      ? estimatedPriceUsd
      : 0;
  const communityShare = Number((gross * COMMUNITY_SHARE_RATIO).toFixed(8));
  const houseShare = Number((gross * HOUSE_SHARE_RATIO).toFixed(8));
  return {
    gross,
    communityShare,
    houseShare,
  };
}

function parseAdEventId(ymid: string) {
  const clean = String(ymid || "").trim();
  if (!clean) return { stageKey: "", pilotId: "" };
  const parts = clean.split("_");
  if (parts.length < 4 || parts[0] !== "CD") {
    return { stageKey: "", pilotId: "" };
  }
  const stageKey = parts[1] || "";
  const pilotId = parts.slice(2, parts.length - 2).join("_") || "";
  return { stageKey, pilotId };
}

async function verifyTelegramInitData(initData: string) {
  if (!initData) return null;
  if (!TELEGRAM_BOT_TOKEN) {
    const params = new URLSearchParams(initData);
    const rawUser = params.get("user");
    if (!rawUser) return null;
    try {
      return JSON.parse(rawUser);
    } catch {
      return null;
    }
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return null;
    params.delete("hash");

    const dataCheckArr: string[] = [];
    for (const [k, v] of Array.from(params.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    )) {
      dataCheckArr.push(`${k}=${v}`);
    }
    const dataCheckString = dataCheckArr.join("\n");

    const encoder = new TextEncoder();
    const secretKeyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode("WebAppData"),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const secretKey = await crypto.subtle.sign(
      "HMAC",
      secretKeyMaterial,
      encoder.encode(TELEGRAM_BOT_TOKEN)
    );

    const hmacKey = await crypto.subtle.importKey(
      "raw",
      secretKey,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuffer = await crypto.subtle.sign(
      "HMAC",
      hmacKey,
      encoder.encode(dataCheckString)
    );
    const expectedHex = Array.from(new Uint8Array(sigBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (expectedHex !== hash.toLowerCase()) return null;
    const rawUser = params.get("user");
    return rawUser ? JSON.parse(rawUser) : null;
  } catch {
    return null;
  }
}

async function getOrCreatePilotUser(userId: string) {
  const cleanId = String(userId || "").trim() || "pilot_guest";
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cd_users")
        .select("*")
        .eq("user_id", cleanId)
        .maybeSingle();
      if (!error && data) {
        return data as Record<string, unknown>;
      }
      if (!error && !data) {
        const freshRow = {
          user_id: cleanId,
          real_money_wallet: 0,
          house_share_usd: 0,
          daily_ad_views: 0,
          weekly_pool_vouchers: 0,
          last_ad_date: getUtcDateStr(),
          starknet_wallet_address: null,
        };
        const { data: inserted } = await supabase
          .from("cd_users")
          .upsert(freshRow, { onConflict: "user_id" })
          .select("*")
          .maybeSingle();
        if (inserted) return inserted as Record<string, unknown>;
      }
    } catch (_) {}
  }

  const existing = memoryStore.users.get(cleanId);
  if (existing) return existing;

  const created: Record<string, unknown> = {
    user_id: cleanId,
    real_money_wallet: 0,
    house_share_usd: 0,
    daily_ad_views: 0,
    weekly_pool_vouchers: 0,
    last_ad_date: getUtcDateStr(),
    starknet_wallet_address: null,
  };
  memoryStore.users.set(cleanId, created);
  return created;
}

async function savePilotUser(userObj: Record<string, unknown>) {
  const cleanId = String(userObj.user_id || "pilot_guest");
  memoryStore.users.set(cleanId, userObj);
  if (supabase) {
    try {
      await supabase.from("cd_users").upsert(userObj, { onConflict: "user_id" });
    } catch (_) {}
  }
}

async function handleLocationMeta(req: Request) {
  const url = new URL(req.url);
  const cc = (url.searchParams.get("country") || "NG").toUpperCase();
  const entry = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.NG;
  return jsonResponse({
    success: true,
    countryCode: entry.countryCode,
    countryName: entry.countryName,
    regions: entry.regions,
  });
}

async function handleTelegramSync(req: Request) {
  const body = await req.json().catch(() => ({}));
  const initData =
    String(body.initData || "") ||
    String(req.headers.get("X-Telegram-Init-Data") || "");
  const tgUser = await verifyTelegramInitData(initData);

  const fallbackId = String(body.user_id || "").trim();
  const telegramId = tgUser?.id ? Number(tgUser.id) : null;
  const pilotUserId = telegramId
    ? `tg_${telegramId}`
    : fallbackId || "pilot_guest";
  const userRow = await getOrCreatePilotUser(pilotUserId);

  const today = getUtcDateStr();
  if (String(userRow.last_ad_date || "") !== today) {
    userRow.daily_ad_views = 0;
    userRow.last_ad_date = today;
  }

  if (telegramId) userRow.telegram_id = telegramId;
  if (tgUser?.username) userRow.username = tgUser.username;
  if (body.country_code) {
    userRow.country_code = String(body.country_code).toUpperCase();
  }
  if (body.state_code) {
    userRow.state_code = String(body.state_code).toUpperCase();
  }
  if (body.state_name) {
    userRow.state_name = String(body.state_name);
  }

  await savePilotUser(userRow);

  return jsonResponse({
    success: true,
    user_id: userRow.user_id,
    telegram_id: userRow.telegram_id || telegramId,
    username: userRow.username || tgUser?.username || null,
    real_money_wallet: Number(userRow.real_money_wallet || 0),
    daily_ad_views: Number(userRow.daily_ad_views || 0),
    weekly_pool_vouchers: Number(userRow.weekly_pool_vouchers || 0),
    starknet_wallet_address: userRow.starknet_wallet_address || null,
    country_code: userRow.country_code || "NG",
    country_name:
      NATION_STATE_CATALOG[String(userRow.country_code || "NG")]?.countryName ||
      "Nigeria",
    state_code: userRow.state_code || "GLOBAL",
    state_name: userRow.state_name || "National Corridor",
  });
}

async function handleMonetagPostback(req: Request) {
  const url = new URL(req.url);
  const query = url.searchParams;
  let body: Record<string, unknown> = {};
  if (req.method === "POST") {
    body = await req.json().catch(() => ({}));
  }

  const secret = String(
    query.get("secret") ||
      body.secret ||
      req.headers.get("X-Postback-Secret") ||
      ""
  ).trim();

  if (MONETAG_POSTBACK_SECRET && secret !== MONETAG_POSTBACK_SECRET) {
    return jsonResponse(
      {
        success: false,
        verified: false,
        credited: false,
        error: "Invalid postback secret.",
      },
      401
    );
  }

  const ymid = String(query.get("ymid") || body.ymid || "").trim();
  const rewardEventType = String(
    query.get("reward_event_type") || body.reward_event_type || ""
  )
    .trim()
    .toLowerCase();
  const rawEstimated = Number(
    query.get("estimated_price") ?? body.estimated_price ?? 0
  );
  const estimatedPrice =
    Number.isFinite(rawEstimated) && rawEstimated > 0 ? rawEstimated : 0;

  if (!ymid) {
    return jsonResponse(
      {
        success: false,
        verified: false,
        credited: false,
        error: "Missing ymid in postback.",
      },
      400
    );
  }

  const record: Record<string, unknown> = {
    ymid,
    reward_event_type: rewardEventType || "unvalued",
    estimated_price: estimatedPrice,
    received_at: new Date().toISOString(),
  };

  memoryStore.postbacks.set(ymid, record);
  if (supabase) {
    try {
      await supabase
        .from("cd_ad_postbacks")
        .upsert(record, { onConflict: "ymid" });
    } catch (_) {}
  }

  if (rewardEventType !== "valued") {
    return jsonResponse({
      success: true,
      verified: false,
      credited: false,
      ymid,
      reward_event_type: rewardEventType || "unvalued",
      message:
        "Postback recorded without credit because reward_event_type is not valued.",
    });
  }

  const parsed = parseAdEventId(ymid);
  const split = computeRewardSplit(estimatedPrice);

  if (parsed.pilotId) {
    const userRow = await getOrCreatePilotUser(parsed.pilotId);
    const prevWallet = Number(userRow.real_money_wallet || 0);
    const prevHouse = Number(userRow.house_share_usd || 0);
    userRow.real_money_wallet = Number(
      (prevWallet + split.communityShare).toFixed(8)
    );
    userRow.house_share_usd = Number((prevHouse + split.houseShare).toFixed(8));
    await savePilotUser(userRow);
  }

  return jsonResponse({
    success: true,
    verified: true,
    credited: split.communityShare > 0,
    ymid,
    community_share: split.communityShare,
    house_share: split.houseShare,
  });
}

async function handleVerifyAdView(req: Request) {
  const payload = await req.json().catch(() => ({}));
  const eventId = String(payload.event_id || payload.ymid || "").trim();
  const rewardEventType = String(payload.reward_event_type || "")
    .trim()
    .toLowerCase();
  const isRevive = Boolean(payload.is_revive);
  const adType = String(payload.ad_type || "DAILY_REGIONAL").toUpperCase();
  const pilotUserId = String(payload.user_id || "pilot_guest").trim();

  if (!eventId) {
    return jsonResponse(
      {
        success: false,
        verified: false,
        credited: false,
        error: "Missing event_id / ymid.",
      },
      400
    );
  }

  if (rewardEventType !== "valued") {
    return jsonResponse(
      {
        success: false,
        verified: false,
        credited: false,
        error: `Ad event was not valued (reward_event_type="${rewardEventType || "none"}"). Zero credit applied.`,
      },
      400
    );
  }

  if (memoryStore.verifiedEvents.has(eventId)) {
    const prev = memoryStore.verifiedEvents.get(eventId)!;
    const u = await getOrCreatePilotUser(pilotUserId);
    return jsonResponse({
      success: true,
      verified: true,
      credited: Boolean(prev.credited),
      duplicate: true,
      real_money_wallet: Number(u.real_money_wallet || 0),
      house_share: Number(prev.house_share || 0),
      daily_ad_views: Number(u.daily_ad_views || 0),
    });
  }

  const rawPrice = Number(
    payload.verified_revenue_usd ?? payload.estimated_price ?? 0
  );
  const postbackRecord = memoryStore.postbacks.get(eventId);
  const postbackPrice = postbackRecord
    ? Number(postbackRecord.estimated_price || 0)
    : 0;
  const effectiveGrossUsd =
    postbackPrice > 0
      ? postbackPrice
      : Number.isFinite(rawPrice) && rawPrice > 0
      ? rawPrice
      : 0;

  const split = computeRewardSplit(effectiveGrossUsd);
  const userRow = await getOrCreatePilotUser(pilotUserId);
  const today = getUtcDateStr();
  if (String(userRow.last_ad_date || "") !== today) {
    userRow.daily_ad_views = 0;
    userRow.last_ad_date = today;
  }

  const currentDailyViews = Number(userRow.daily_ad_views || 0);
  if (
    !isRevive &&
    adType === "DAILY_REGIONAL" &&
    currentDailyViews >= DAILY_POOL_TICKET_CAP
  ) {
    return jsonResponse(
      {
        success: false,
        verified: true,
        credited: false,
        error: `Daily regional pool ticket cap (${DAILY_POOL_TICKET_CAP}/${DAILY_POOL_TICKET_CAP}) reached for today.`,
      },
      429
    );
  }

  if (!isRevive && adType === "DAILY_REGIONAL") {
    userRow.daily_ad_views = currentDailyViews + 1;
    userRow.last_ad_date = today;
  } else if (!isRevive && adType === "SUNDAY_GRAND") {
    userRow.weekly_pool_vouchers = Number(userRow.weekly_pool_vouchers || 0) + 1;
  }

  const shouldCreditUser = split.communityShare > 0;
  if (shouldCreditUser) {
    userRow.real_money_wallet = Number(
      (Number(userRow.real_money_wallet || 0) + split.communityShare).toFixed(8)
    );
    userRow.house_share_usd = Number(
      (Number(userRow.house_share_usd || 0) + split.houseShare).toFixed(8)
    );
  }

  await savePilotUser(userRow);

  const eventRecord = {
    event_id: eventId,
    user_id: pilotUserId,
    ad_type: adType,
    is_revive: isRevive,
    gross_usd: split.gross,
    community_share: split.communityShare,
    house_share: split.houseShare,
    credited: shouldCreditUser,
    region_id: normalizeRegionId(
      String(payload.country_code || "NG"),
      String(payload.state_code || "GLOBAL")
    ),
    verified_at: new Date().toISOString(),
  };

  memoryStore.verifiedEvents.set(eventId, eventRecord);
  memoryStore.ledger.push(eventRecord);

  if (supabase) {
    try {
      await supabase
        .from("cd_ad_events")
        .upsert(eventRecord, { onConflict: "event_id" });
    } catch (_) {}
  }

  return jsonResponse({
    success: true,
    verified: true,
    credited: shouldCreditUser,
    event_id: eventId,
    community_share: split.communityShare,
    house_share: split.houseShare,
    real_money_wallet: Number(userRow.real_money_wallet || 0),
    daily_ad_views: Number(userRow.daily_ad_views || 0),
  });
}

async function handleBindStarknetWallet(req: Request) {
  const body = await req.json().catch(() => ({}));
  const userId = String(body.user_id || "pilot_guest").trim();
  const addr = String(body.starknet_address || "").trim().toLowerCase();

  if (!isValidStarknetAddress(addr)) {
    return jsonResponse(
      {
        success: false,
        error:
          "Invalid Starknet Mainnet address. Expected 0x followed by 50-64 hex chars.",
      },
      400
    );
  }

  const userRow = await getOrCreatePilotUser(userId);
  userRow.starknet_wallet_address = addr;
  await savePilotUser(userRow);

  return jsonResponse({
    success: true,
    user_id: userId,
    starknet_address: addr,
    network: "SN_MAIN",
    message: "Starknet Mainnet wallet bound.",
  });
}

async function handleFinanceWithdraw(req: Request) {
  const body = await req.json().catch(() => ({}));
  const userId = String(body.user_id || "pilot_guest").trim();
  const amount = Number(body.amount || 0);
  const tokenSymbol = body.tokenSymbol === "STRK" ? "STRK" : "USDC";
  const walletAddr = String(body.starknet_address || "").trim().toLowerCase();

  if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL_USD) {
    return jsonResponse(
      {
        success: false,
        error: `Minimum Starknet Mainnet withdrawal is $${MIN_WITHDRAWAL_USD.toFixed(2)}.`,
      },
      400
    );
  }

  if (!isValidStarknetAddress(walletAddr)) {
    return jsonResponse(
      {
        success: false,
        error: "Valid Starknet Mainnet (SN_MAIN) 0x wallet address is required.",
      },
      400
    );
  }

  const userRow = await getOrCreatePilotUser(userId);
  const currentBal = Number(userRow.real_money_wallet || 0);
  if (currentBal < amount) {
    return jsonResponse(
      {
        success: false,
        error: "Insufficient settled USD wallet balance.",
      },
      400
    );
  }

  const nextBal = Number((currentBal - amount).toFixed(8));
  userRow.real_money_wallet = nextBal;
  userRow.starknet_wallet_address = walletAddr;
  await savePilotUser(userRow);

  const txRef = `SN_MAIN_${Date.now().toString(36).toUpperCase()}_${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

  const payoutEntry = {
    tx_reference: txRef,
    user_id: userId,
    amount,
    token_symbol: tokenSymbol,
    starknet_address: walletAddr,
    network: "SN_MAIN",
    rpc_configured: Boolean(STARKNET_RPC_URL),
    admin_account_configured: Boolean(STARKNET_ADMIN_ACCOUNT_ADDRESS),
    admin_signer_configured: Boolean(STARKNET_ADMIN_PRIVATE_KEY),
    status: "QUEUED_SN_MAIN",
    created_at: new Date().toISOString(),
  };

  memoryStore.ledger.push(payoutEntry);
  if (supabase) {
    try {
      await supabase.from("cd_withdrawals").insert(payoutEntry);
    } catch (_) {}
  }

  return jsonResponse({
    success: true,
    tx_reference: txRef,
    network: "SN_MAIN",
    token_symbol: tokenSymbol,
    amount,
    starknet_address: walletAddr,
    remaining_balance: nextBal,
  });
}

async function handleCronTick(req: Request) {
  const url = new URL(req.url);
  const providedSecret = String(
    req.headers.get("X-Cron-Secret") || url.searchParams.get("secret") || ""
  ).trim();
  if (CRON_SECRET && providedSecret !== CRON_SECRET) {
    return jsonResponse({ success: false, error: "Unauthorized cron tick." }, 401);
  }
  return jsonResponse({
    success: true,
    cron_secret_configured: Boolean(CRON_SECRET),
    hmac_secret_configured: Boolean(HMAC_SERVER_SECRET),
    vault_secret_configured: Boolean(VAULT_ADMIN_SECRET),
    utc_date: getUtcDateStr(),
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  try {
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      return await handleLocationMeta(req);
    }
    if (path === "/api/v1/auth/telegram-sync" && req.method === "POST") {
      return await handleTelegramSync(req);
    }
    if (
      path === "/api/v1/ads/postback" &&
      (req.method === "GET" || req.method === "POST")
    ) {
      return await handleMonetagPostback(req);
    }
    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      return await handleVerifyAdView(req);
    }
    if (path === "/api/v1/auth/bind-starknet-wallet" && req.method === "POST") {
      return await handleBindStarknetWallet(req);
    }
    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      return await handleFinanceWithdraw(req);
    }
    if (path === "/api/v1/cron/tick" && (req.method === "GET" || req.method === "POST")) {
      return await handleCronTick(req);
    }

    return jsonResponse(
      {
        service: "CD Flight Core Edge API",
        network: "SN_MAIN",
        status: "ok",
        timestamp: new Date().toISOString(),
      },
      200
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ success: false, error: message }, 500);
  }
});
