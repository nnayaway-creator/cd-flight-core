import { serve } from import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { RpcProvider, Account, num } from "https://esm.sh/starknet@6.11.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const HMAC_SERVER_SECRET = Deno.env.get("DATABASE_SERVER_SECRET_KEY") || Deno.env.get("HMAC_SERVER_SECRET");
const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";

const STARKNET_RPC_URL = Deno.env.get("STARKNET_RPC_URL") || "https://alchemy.com";
const STARKNET_ADMIN_PRIVATE_KEY = Deno.env.get("STARKNET_ADMIN_PRIVATE_KEY");
const STARKNET_ADMIN_ACCOUNT_ADDRESS = Deno.env.get("STARKNET_ADMIN_ACCOUNT_ADDRESS");
const STARKNET_USDC_CONTRACT = "0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06c3cc4b7fff";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !HMAC_SERVER_SECRET) {
  throw new Error("Missing critical environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and HMAC_SERVER_SECRET must be set globally.");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp, X-Telegram-Init-Data, x-paystack-signature, x-flutterwave-signature",
  "Content-Type": "application/json"
};

interface BankDefinition {
  value: string;
  name: string;
  type: string;
}

interface JurisdictionDefinition {
  countryCode: string;
  countryName: string;
  currencySymbol: string;
  currencyCode: string;
  exchangeRate: number;
  states: string[];
  banks: BankDefinition[];
}

const JURISDICTION_MAP: Record<string, JurisdictionDefinition> = {
  NG: {
    countryCode: "NG",
    countryName: "Nigeria",
    currencySymbol: "₦",
    currencyCode: "NGN",
    exchangeRate: 1400.00,
    states: ["Lagos State", "Kano State", "Anambra State"],
    banks: [
      { value: "058", name: "GTBank", type: "nuban" },
      { value: "011", name: "First Bank", type: "nuban" },
      { value: "999992", name: "OPay", type: "nuban" },
      { value: "999991", name: "PalmPay", type: "nuban" },
      { value: "100004", name: "Moniepoint MFB", type: "nuban" },
      { value: "50606", name: "Kuda Bank", type: "nuban" }
    ]
  },
  GH: {
    countryCode: "GH",
    countryName: "Ghana",
    currencySymbol: "GH₵",
    currencyCode: "GHS",
    exchangeRate: 15.00,
    states: ["Greater Accra", "Ashanti Region"],
    banks: [
      { value: "MTN_MOMO", name: "MTN MoMo Express", type: "mobile_money" },
      { value: "TELECEL", name: "Telecel Cash", type: "mobile_money" },
      { value: "GCB", name: "GCB Bank Limited", type: "nuban" }
    ]
  },
  KE: {
    countryCode: "KE",
    countryName: "Kenya",
    currencySymbol: "KSh",
    currencyCode: "KES",
    exchangeRate: 130.00,
    states: ["Nairobi County", "Mombasa County"],
    banks: [
      { value: "MPESA", name: "Safaricom M-Pesa", type: "mobile_money" },
      { value: "EQUITY", name: "Equity Bank Kenya", type: "nuban" },
      { value: "KCB", name: "KCB Bank", type: "nuban" }
    ]
  },
  ZA: {
    countryCode: "ZA",
    countryName: "South Africa",
    currencySymbol: "R",
    currencyCode: "ZAR",
    exchangeRate: 18.50,
    states: ["Gauteng", "Western Cape"],
    banks: [
      { value: "FNB", name: "First National Bank", type: "eft" },
      { value: "ABSA", name: "ABSA Bank", type: "eft" },
      { value: "CAPITEC", name: "Capitec Bank", type: "eft" }
    ]
  },
  EG: {
    countryCode: "EG",
    countryName: "Egypt",
    currencySymbol: "E£",
    currencyCode: "EGP",
    exchangeRate: 48.50,
    states: ["Cairo Core", "Alexandria"],
    banks: [
      { value: "CIB", name: "Commercial International Bank", type: "nuban" },
      { value: "VODAFONE_CASH", name: "Vodafone Cash Egypt", type: "mobile_money" },
      { value: "BM", name: "Banque Misr", type: "nuban" }
    ]
  },
  UG: {
    countryCode: "UG",
    countryName: "Uganda",
    currencySymbol: "USh",
    currencyCode: "UGX",
    exchangeRate: 3700.00,
    states: ["Kampala Core", "Entebbe"],
    banks: [
      { value: "MTN_UG", name: "MTN MoMo Uganda", type: "mobile_money" },
      { value: "AIRTEL_UG", name: "Airtel Money Uganda", type: "mobile_money" },
      { value: "STANBIC_UG", name: "Stanbic Bank Uganda", type: "nuban" }
    ]
  },
  TZ: {
    countryCode: "TZ",
    countryName: "Tanzania",
    currencySymbol: "TSh",
    currencyCode: "TZS",
    exchangeRate: 2700.00,
    states: ["Dar es Salaam", "Arusha"],
    banks: [
      { value: "VODA_MPESA_TZ", name: "Vodacom M-Pesa Tanzania", type: "mobile_money" },
      { value: "CRDB", name: "CRDB Bank", type: "nuban" },
      { value: "NMB", name: "NMB Bank Tanzania", type: "nuban" }
    ]
  },
  RW: {
    countryCode: "RW",
    countryName: "Rwanda",
    currencySymbol: "FRw",
    currencyCode: "RWF",
    exchangeRate: 1350.00,
    states: ["Kigali Central", "Butare"],
    banks: [
      { value: "MTN_RW", name: "MTN MoMo Rwanda", type: "mobile_money" },
      { value: "BK", name: "Bank of Kigali", type: "nuban" },
      { value: "AIRTEL_RW", name: "Airtel Money Rwanda", type: "mobile_money" }
    ]
  },
  BR: {
    countryCode: "BR",
    countryName: "Brazil",
    currencySymbol: "R$",
    currencyCode: "BRL",
    exchangeRate: 5.70,
    states: ["São Paulo", "Rio de Janeiro"],
    banks: [
      { value: "PIX", name: "PIX Instant Transfer Vector", type: "bacs" },
      { value: "NUBANK", name: "Nubank Brazil", type: "bacs" },
      { value: "ITA_BR", name: "Itaú Unibanco", type: "bacs" }
    ]
  },
  IN: {
    countryCode: "IN",
    countryName: "India",
    currencySymbol: "₹",
    currencyCode: "INR",
    exchangeRate: 83.50,
    states: ["Mumbai District", "Delhi Core"],
    banks: [
      { value: "UPI", name: "UPI Instant Gateway Node", type: "bacs" },
      { value: "SBI", name: "State Bank of India", type: "bacs" },
      { value: "HDFC", name: "HDFC Bank", type: "bacs" }
    ]
  },
  CA: {
    countryCode: "CA",
    countryName: "Canada",
    currencySymbol: "CA$",
    currencyCode: "CAD",
    exchangeRate: 1.35,
    states: ["Ontario", "British Columbia"],
    banks: [
      { value: "INTERAC", name: "Interac e-Transfer", type: "bacs" },
      { value: "TD_CA", name: "TD Bank", type: "bacs" }
    ]
  },
  DE: {
    countryCode: "DE",
    countryName: "Germany",
    currencySymbol: "€",
    currencyCode: "EUR",
    exchangeRate: 0.92,
    states: ["Berlin Core", "Bavaria"],
    banks: [
      { value: "SEPA_INSTANT", name: "SEPA Instant Transfer", type: "bacs" },
      { value: "DEUTSCHE_BANK", name: "Deutsche Bank", type: "bacs" }
    ]
  },
  US: {
    countryCode: "US",
    countryName: "United States",
    currencySymbol: "$",
    currencyCode: "USD",
    exchangeRate: 1.00,
    states: ["California", "New York", "Texas"],
    banks: [
      { value: "STRIPE", name: "Stripe ACH Deposit", type: "bacs" },
      { value: "PAYPAL", name: "PayPal Transfer", type: "bacs" }
    ]
  },
  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    currencySymbol: "£",
    currencyCode: "GBP",
    exchangeRate: 0.78,
    states: ["London Core", "Manchester"],
    banks: [
      { value: "FPS", name: "UK Faster Payments System", type: "bacs" },
      { value: "BARCLAYS_UK", name: "Barclays Bank UK", type: "bacs" }
    ]
  }
};

async function verifyTelegramInitData(initData: string): Promise<{ valid: boolean; telegramId?: number; username?: string }> {
  try {
    if (!initData || !TELEGRAM_BOT_TOKEN) return { valid: false };
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get("hash");
    const userRaw = urlParams.get("user");
    if (!hash || !userRaw) return { valid: false };

    const dataCheckArr: string[] = [];
    urlParams.forEach((val, key) => {
      if (key !== "hash") dataCheckArr.push(`${key}=${val}`);
    });
    dataCheckArr.sort();
    const dataCheckString = dataCheckArr.join("\n");

    const encoder = new TextEncoder();
    const secretKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode("WebAppData"),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const secretHash = await crypto.subtle.sign("HMAC", secretKey, encoder.encode(TELEGRAM_BOT_TOKEN));
    const validationKey = await crypto.subtle.importKey(
      "raw",
      secretHash,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const computedSig = await crypto.subtle.sign("HMAC", validationKey, encoder.encode(dataCheckString));
    const computedHex = Array.from(new Uint8Array(computedSig))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (computedHex !== hash.toLowerCase()) return { valid: false };

    const tgUser = JSON.parse(userRaw);
    return {
      valid: true,
      telegramId: Number(tgUser.id),
      username: tgUser.username || `TG_Pilot_${tgUser.id}`
    };
  } catch {
    return { valid: false };
  }
}
serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  // SECURITY LEVEL 1: 60-SECOND REPLAY PROTECTION CHECK
  if (req.method === "POST" && !path.includes("/cron/")) {
    const clientTimestampStr = req.headers.get("X-Client-Timestamp");
    if (!clientTimestampStr) {
      return new Response(
        JSON.stringify({ error: "Security Lock Active: Missing execution verification sequence validation header." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
    const clientTimestamp = Number(clientTimestampStr);
    const serverTimestamp = Date.now();
    if (isNaN(clientTimestamp) || Math.abs(serverTimestamp - clientTimestamp) > 60000) {
      return new Response(
        JSON.stringify({ error: "Security Lock Active: Request timestamp skew exceeds standard 60-second tolerance parameters." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
  }

  try {
    // 1. GLOBAL REGIONAL NODE METADATA ROUTE
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const countryCode = (url.searchParams.get("country") || "US").toUpperCase();
      const jurisdiction = JURISDICTION_MAP[countryCode] || JURISDICTION_MAP["US"];
      return new Response(
        JSON.stringify({
          success: true,
          countryCode: jurisdiction.countryCode,
          countryName: jurisdiction.countryName,
          currencySymbol: jurisdiction.currencySymbol,
          currencyCode: jurisdiction.currencyCode,
          exchangeRate: jurisdiction.exchangeRate,
          states: jurisdiction.states,
          banks: jurisdiction.banks
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // 2. TELEGRAM MINI APP CRYPTOGRAPHICALLY VERIFIED AUTOLOGIN SYNC
    if (path === "/api/v1/auth/telegram-sync" && req.method === "POST") {
      const { initData, platformOrigin, referred_by_token } = await req.json();
      if (!initData) {
        return new Response(
          JSON.stringify({ error: "Missing native Telegram initData telemetry validation tokens." }),
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const verified = await verifyTelegramInitData(initData);
      if (!verified.valid || !verified.telegramId) {
        return new Response(
          JSON.stringify({ error: "🔒 Identity intercept: Cryptographic Telegram initData signature invalid." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const telegramId = verified.telegramId;
      const username = verified.username || `TG_Pilot_${telegramId}`;
      const email = `${telegramId}@telegram.cdflightcore.internal`;

      let { data: pilot } = await supabase
        .from("leaderboard")
        .select("user_id, username, starknet_wallet_address, real_money_wallet, cash, current_energy, daily_ad_views, is_blacklisted")
        .eq("telegram_id", telegramId)
        .maybeSingle();

      if (pilot?.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "🔒 Flight clearance permanently revoked by central database integrity rules." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      if (!pilot) {
        const secureUuid = crypto.randomUUID();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const safeReferredBy = (referred_by_token && uuidRegex.test(String(referred_by_token).trim()))
          ? String(referred_by_token).trim()
          : null;

        const { data: newPilot, error: createError } = await supabase
          .from("leaderboard")
          .insert([{
            user_id: secureUuid,
            telegram_id: telegramId,
            username: username,
            email: email,
            country_code: "US",
            platform_origin: platformOrigin || "WEB3_STARKNET",
            referred_by: safeReferredBy,
            cash: 0.00,
            current_energy: 500,
            real_money_wallet: 0.0000
          }])
          .select("user_id, username, starknet_wallet_address, real_money_wallet, cash, current_energy, daily_ad_views")
          .single();

        if (createError) throw createError;
        pilot = newPilot;

     // Credit $0.002 referral bonus to the inviting pilot (if valid & not blacklisted)
      if (safeReferredBy && safeReferredBy !== secureUuid) {
        const { data: referrer } = await supabase
          .from("leaderboard")
          .select("user_id, real_money_wallet, is_blacklisted")
          .eq("user_id", safeReferredBy)
          .maybeSingle();

        if (referrer && !referrer.is_blacklisted) {
          await supabase
            .from("leaderboard")
            .update({
              real_money_wallet: Number(referrer.real_money_wallet || 0) + 0.002,
              updated_at: new Date().toISOString()
            })
            .eq("user_id", referrer.user_id);
        }
      }

      }




      return new Response(JSON.stringify({
        success: true,
        user_id: pilot.user_id,
        starknet_wallet_address: pilot.starknet_wallet_address,
        username: pilot.username || username,
        real_money_wallet: Number(pilot.real_money_wallet || 0),
        cash: Number(pilot.cash || 0),
        current_energy: Number(pilot.current_energy || 500),
        daily_ad_views: Number(pilot.daily_ad_views || 0),
        origin: "WEB3_STARKNET"
      }), { status: 200, headers: CORS_HEADERS });
    }

    // 3. CROSS-PLATFORM BRIDGE: LINK TELEGRAM PILOT TO WEB2 EMAIL & PASSCODE
    if (path === "/api/v1/auth/link-web2" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.telegramId) {
        return new Response(
          JSON.stringify({ error: "Access Denied: Invalid Telegram session signature." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const { user_id, telegram_id, email, password } = await req.json();
      if (!user_id || !telegram_id || !email || !password || Number(telegram_id) !== verified.telegramId) {
        return new Response(
          JSON.stringify({ error: "Invalid or mismatched pilot credentials." }),
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const cleanEmail = String(email).trim().toLowerCase();
      if (String(password).length < 6) {
        return new Response(
          JSON.stringify({ error: "Passcode must be at least 6 characters long." }),
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const { data: pilot, error: pilotError } = await supabase
        .from("leaderboard")
        .select("user_id, telegram_id, is_blacklisted")
        .eq("user_id", user_id)
        .eq("telegram_id", verified.telegramId)
        .maybeSingle();

      if (pilotError || !pilot || pilot.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "Access Denied: Telegram pilot verification failed." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      // Check if a Web2 account already exists with this email so we can merge seamlessly
      const { data: existingWeb2 } = await supabase
        .from("leaderboard")
        .select("user_id, real_money_wallet, cash, player_lottery_tickets")
        .eq("email", cleanEmail)
        .neq("user_id", pilot.user_id)
        .maybeSingle();

      if (existingWeb2) {
        await supabase.from("leaderboard")
          .update({
            telegram_id: verified.telegramId,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", existingWeb2.user_id);

        return new Response(
          JSON.stringify({
            success: true,
            message: "Existing Web2 account linked to your Telegram ID! Reload the Mini App to sync your unified balance."
          }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const { error: authCreateError } = await supabase.auth.admin.createUser({
        id: pilot.user_id,
        email: cleanEmail,
        password: String(password),
        email_confirm: true
      });

      if (authCreateError) {
        return new Response(
          JSON.stringify({ error: "Email link failed: " + authCreateError.message }),
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const { error: updateError } = await supabase
        .from("leaderboard")
        .update({ email: cleanEmail, updated_at: new Date().toISOString() })
        .eq("user_id", pilot.user_id);

      if (updateError) {
        return new Response(
          JSON.stringify({ error: "Leaderboard email sync failed: " + updateError.message }),
          { status: 500, headers: CORS_HEADERS }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Web2 browser credentials linked! You can now log in on any web browser with this email and passcode."
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }


   // 3B. BIND USER SELF-CUSTODIAL STARKNET WALLET (ARGENT / BRAAVOS / OKX)
    if (path === "/api/v1/auth/bind-starknet-wallet" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.telegramId) {
        return new Response(
          JSON.stringify({ error: "Access Denied: Invalid Telegram session signature." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const { user_id, starknet_address } = await req.json();
      const cleanAddr = String(starknet_address || "").trim().toLowerCase();

      // Validate Starknet address format (0x followed by 50 to 64 hex characters)
      const starknetRegex = /^0x[0-9a-f]{50,64}$/;
      if (!user_id || !starknetRegex.test(cleanAddr)) {
        return new Response(
          JSON.stringify({ error: "Invalid Starknet address. Must start with 0x (Argent / Braavos / OKX)." }),
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const { data: pilot, error: pilotError } = await supabase
        .from("leaderboard")
        .select("user_id, is_blacklisted")
        .eq("user_id", user_id)
        .eq("telegram_id", verified.telegramId)
        .maybeSingle();

      if (pilotError || !pilot || pilot.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "Access Denied: Pilot profile verification failed." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      const { error: updateError } = await supabase
        .from("leaderboard")
        .update({
          starknet_wallet_address: cleanAddr,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", pilot.user_id);

      if (updateError) {
        return new Response(
          JSON.stringify({ error: "Database wallet sync failed: " + updateError.message }),
          { status: 500, headers: CORS_HEADERS }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          starknet_wallet_address: cleanAddr,
          message: "Starknet wallet bound successfully! Ready for on-chain USDC payouts."
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }



   // 4. VERIFY & RECORD REWARDED AD VIEW ENDPOINT (SESSION-VERIFIED + POOL & TICKET FUNDING)
    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      const body = await req.json();
      const user_id = body.user_id || body.userId;
      const ad_type = body.ad_type || body.adType || "DAILY_REGIONAL";
      const country_code = (body.country_code || body.countryCode || "US").toUpperCase();
      const region_name = body.region_name || body.regionName || "Global Node";

      if (!user_id) {
        return new Response(JSON.stringify({ error: "Missing pilot user_id." }), { status: 400, headers: CORS_HEADERS });
      }

      // Authenticate caller via either Web2 Supabase JWT or Web3 Telegram initData
      let isAuthenticated = false;
      const authHeader = req.headers.get("Authorization") || "";
      const bearerToken = authHeader.replace("Bearer ", "").trim();
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";

      if (bearerToken) {
        const { data: { user: authUser }, error: authErr } = await supabase.auth.getUser(bearerToken);
        if (!authErr && authUser && authUser.id === user_id) {
          isAuthenticated = true;
        }
      }

      if (!isAuthenticated && telegramInitData) {
        const verifiedTg = await verifyTelegramInitData(telegramInitData);
        if (verifiedTg.valid && verifiedTg.telegramId) {
          const { data: tgPilot } = await supabase
            .from("leaderboard")
            .select("user_id")
            .eq("user_id", user_id)
            .eq("telegram_id", verifiedTg.telegramId)
            .maybeSingle();
          if (tgPilot) isAuthenticated = true;
        }
      }

      if (!isAuthenticated) {
        await supabase.from("security_incident_logs").insert([{
          user_id: user_id,
          incident_type: "UNVERIFIED_AD_VIEW_SESSION_REJECTED",
          payload_snapshot: JSON.stringify(body).slice(0, 500)
        }]);
        return new Response(
          JSON.stringify({ error: "Security Lock Active: Session verification failed. Please log in again." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const { data: user } = await supabase
        .from("leaderboard")
        .select("daily_ad_views, real_money_wallet, current_energy, player_lottery_tickets, platform_origin, is_blacklisted")
        .eq("user_id", user_id)
        .single();

      if (!user || user.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "User profile unlinked or account permanently blacklisted." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      if (user.daily_ad_views >= 5 && ad_type === "DAILY_REGIONAL") {
        await supabase.from("leaderboard")
          .update({ current_energy: Math.min(500, (user.current_energy || 0) + 50) })
          .eq("user_id", user_id);
        return new Response(
          JSON.stringify({ success: true, message: "Daily ad limit cap reached. +50 Jet Fuel units recharged." }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const isWeb3User = user.platform_origin === "WEB3_STARKNET" || Boolean(telegramInitData);
      const activeExchangeRate = isWeb3User
        ? 1.0
        : Number(body.exchange_rate || JURISDICTION_MAP[country_code]?.exchangeRate || 1.0);

      const playerShareUSD = 0.001;
      const poolContributionUSD = 0.001;
      const playerShareLocal = playerShareUSD * activeExchangeRate;

      if (ad_type === "SUNDAY_GRAND") {
        // Increment user's Sunday National Lottery tickets & add to Global Jackpot Pool
        await supabase.from("leaderboard")
          .update({
            player_lottery_tickets: (user.player_lottery_tickets || 0) + 1,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", user_id);

        const { data: globalPool } = await supabase
          .from("global_lottery_state")
          .select("id, accumulated_jackpot_naira")
          .eq("id", 1)
          .maybeSingle();

        if (globalPool) {
          await supabase.from("global_lottery_state")
            .update({ accumulated_jackpot_naira: Number(globalPool.accumulated_jackpot_naira || 0) + poolContributionUSD })
            .eq("id", 1);
        }

        return new Response(
          JSON.stringify({ success: true, ticket_type: "SUNDAY_GRAND" }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

      // DAILY_REGIONAL: Credit player wallet, increment daily ad views, fund state pool & issue state ticket
      await supabase.from("leaderboard")
        .update({
          daily_ad_views: (user.daily_ad_views || 0) + 1,
          real_money_wallet: Number(user.real_money_wallet || 0) + playerShareLocal,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user_id);

      const stateId = `${country_code}_${String(region_name).toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;
      const { data: existingStatePool } = await supabase
        .from("daily_state_lottery_pools")
        .select("state_id, accumulated_ad_naira")
        .eq("state_id", stateId)
        .maybeSingle();

      if (existingStatePool) {
        await supabase.from("daily_state_lottery_pools")
          .update({ accumulated_ad_naira: Number(existingStatePool.accumulated_ad_naira || 0) + poolContributionUSD })
          .eq("state_id", stateId);
      } else {
        await supabase.from("daily_state_lottery_pools")
          .insert([{
            state_id: stateId,
            state_name: region_name,
            country_code: country_code,
            accumulated_ad_naira: poolContributionUSD
          }]);
      }

      const { data: existingTicket } = await supabase
        .from("player_daily_state_tickets")
        .select("id, tickets_held")
        .eq("user_id", user_id)
        .eq("state_id", stateId)
        .maybeSingle();

      if (existingTicket) {
        await supabase.from("player_daily_state_tickets")
          .update({ tickets_held: (existingTicket.tickets_held || 0) + 1 })
          .eq("id", existingTicket.id);
      } else {
        await supabase.from("player_daily_state_tickets")
          .insert([{ user_id: user_id, state_id: stateId, tickets_held: 1 }]);
      }

      return new Response(
        JSON.stringify({ success: true, amount_credited: playerShareLocal }),
        { status: 200, headers: CORS_HEADERS }
      );
    }
   // 5. DUAL-TIER WITHDRAWAL ENDPOINT (WEB2 FIAT + WEB3 STARKNET USDC)
    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      const inputPayload = await req.json();
      const { user_id, account_number, bank_code, amount, exchange_rate, platform_origin, starknet_address } = inputPayload;

      const { data: user, error: userError } = await supabase
        .from("leaderboard")
        .select("real_money_wallet, is_blacklisted, country_code, username, email, starknet_wallet_address, platform_origin")
        .eq("user_id", user_id)
        .single();

      if (userError || !user || user.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "Account ineligible, suspended, or not found in central registry context." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      const isWeb3Extraction = platform_origin === "WEB3_STARKNET" || user.platform_origin === "WEB3_STARKNET";

      if (isWeb3Extraction) {
        const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
        const verified = await verifyTelegramInitData(telegramInitData);
        if (!verified.valid) {
          return new Response(
            JSON.stringify({ error: "Access Denied: Invalid Telegram session signature for Web3 extraction." }),
            { status: 401, headers: CORS_HEADERS }
          );
        }

        const targetAddr = String(starknet_address || "").trim().toLowerCase();
        const boundAddr = String(user.starknet_wallet_address || "").trim().toLowerCase();
        if (!targetAddr || !boundAddr || targetAddr !== boundAddr) {
          return new Response(
            JSON.stringify({ error: "Access Denied: Starknet wallet ownership verification failed." }),
            { status: 403, headers: CORS_HEADERS }
          );
        }
      } else {
        const authHeader = req.headers.get("Authorization") || "";
        const token = authHeader.replace("Bearer ", "").trim();
        if (!token) {
          return new Response(
            JSON.stringify({ error: "Access Denied: Missing system authorization session tracking token." }),
            { status: 401, headers: CORS_HEADERS }
          );
        }
        const { data: { user: authenticatedUser }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !authenticatedUser || authenticatedUser.id !== user_id) {
          return new Response(
            JSON.stringify({ error: "Access Denied: Session token signature verification failed or profile mismatch dropped." }),
            { status: 403, headers: CORS_HEADERS }
          );
        }
      }

      const country = (user.country_code || "US").toUpperCase();
      const jurisdiction = JURISDICTION_MAP[country] || JURISDICTION_MAP["US"];
      const activeExchangeRate = isWeb3Extraction ? 1.00 : Number(exchange_rate || jurisdiction.exchangeRate || 1.00);
      const minThresholdLocal = isWeb3Extraction ? 1.00 : Math.floor(1.00 * activeExchangeRate);

      if (user.real_money_wallet < minThresholdLocal || amount < minThresholdLocal || amount > user.real_money_wallet) {
        return new Response(JSON.stringify({
          error: isWeb3Extraction
            ? "Minimum Web3 extraction threshold is 1.00 USDC/STRK ($1.00 USD) or insufficient funds."
            : `Minimum extraction threshold is ${jurisdiction.currencySymbol}${minThresholdLocal.toLocaleString()} (${jurisdiction.currencyCode} Equiv) or insufficient funds.`
        }), { status: 400, headers: CORS_HEADERS });
      }

      const newWalletBalance = Number(user.real_money_wallet) - Number(amount);
      const referenceId = `CD-GATEWAY-${user_id}-${Date.now()}`;

      const { error: updateError } = await supabase
        .from("leaderboard")
        .update({ real_money_wallet: newWalletBalance })
        .eq("user_id", user_id)
        .eq("real_money_wallet", user.real_money_wallet);

      if (updateError) {
        return new Response(
          JSON.stringify({ error: "Concurrent transaction conflict or balance duplication protection block triggered." }),
          { status: 409, headers: CORS_HEADERS }
        );
      }

      // TIER 2 BRANCH: WEB3 STARKNET USDC EXTRACTION
      if (isWeb3Extraction) {
        const recipientAddress = starknet_address || user.starknet_wallet_address;
        if (!recipientAddress) {
          return new Response(JSON.stringify({ error: "Extraction Refused: Target Starknet wallet address structure unmapped." }), { status: 400, headers: CORS_HEADERS });
        }
        if (!STARKNET_ADMIN_PRIVATE_KEY || !STARKNET_ADMIN_ACCOUNT_ADDRESS) {
          return new Response(JSON.stringify({ error: "Edge Configuration Lock: Decentralized signing hardware uninitialized." }), { status: 500, headers: CORS_HEADERS });
        }

        try {
          const provider = new RpcProvider({ nodeUrl: STARKNET_RPC_URL });
          const adminAccount = new Account(provider, STARKNET_ADMIN_ACCOUNT_ADDRESS, STARKNET_ADMIN_PRIVATE_KEY);
          const payoutInUsdcUnits = Math.round(Number(amount) * 1000000);

          await supabase.from("payout_audit_ledger").insert([{
            user_id,
            bank_account: recipientAddress,
            bank_code: "STARKNET_MAINNET",
            payout_amount: amount,
            status: "PROCESSING_DISPATCH",
            payout_gateway: "STARKNET_ERC20_ENGINE",
            paystack_reference: referenceId
          }]);

          const tokenTransferCall = {
            contractAddress: STARKNET_USDC_CONTRACT,
            entrypoint: "transfer",
            calldata: [
              recipientAddress,
              num.toHex(payoutInUsdcUnits),
              "0x0"
            ]
          };

          const txResponse = await adminAccount.execute(tokenTransferCall);

          await supabase.from("payout_audit_ledger")
            .update({ status: "SETTLED_SUCCESS", paystack_reference: txResponse.transaction_hash })
            .eq("paystack_reference", referenceId);

          return new Response(JSON.stringify({
            success: true,
            remaining_balance: newWalletBalance,
            gateway_routed: "STARKNET_NETWORK_NODE",
            reference: txResponse.transaction_hash
          }), { status: 200, headers: CORS_HEADERS });
        } catch (starknetError: any) {
          await supabase.from("payout_audit_ledger")
            .update({ status: "FAILED_DISBURSEMENT_REVERSED" })
            .eq("paystack_reference", referenceId);

          await supabase.from("leaderboard")
            .update({ real_money_wallet: user.real_money_wallet })
            .eq("user_id", user_id);

          return new Response(JSON.stringify({
            error: `Starknet contract transaction dropped. Allocation rolled back: ${starknetError.message}`,
            restored_balance: user.real_money_wallet
          }), { status: 500, headers: CORS_HEADERS });
        }
      }
     // TIER 1 BRANCH: MODULAR WEB2 FIAT EXTRACTION (PAYSTACK / FLUTTERWAVE / FUTURE STRIPE)
      const priorityPaystackCountries = ["NG", "GH", "KE", "ZA"];
      const gatewayToUse = bank_code === "STRIPE"
        ? "STRIPE_CONNECT"
        : (priorityPaystackCountries.includes(country) ? "PAYSTACK" : "FLUTTERWAVE");

      await supabase.from("payout_audit_ledger").insert([{
        user_id,
        bank_account: account_number,
        bank_code,
        payout_amount: amount,
        status: "PENDING_DISPATCH",
        payout_gateway: gatewayToUse,
        paystack_reference: referenceId
      }]);

      try {
        let responseOk = false;
        let responseData: any = {};

        if (gatewayToUse === "PAYSTACK") {
          const selectedBankObj = jurisdiction.banks.find(b => String(b.value).trim() === String(bank_code).trim());
          const recipientType = selectedBankObj?.type || "nuban";
          const recipientRes = await fetch("https://api.paystack.co/transferrecipient", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              type: recipientType,
              name: user.username || "CD Pilot",
              account_number,
              bank_code,
              currency: jurisdiction.currencyCode
            })
          });
          const recipientData = await recipientRes.json();
          if (!recipientRes.ok || !recipientData.status) {
            throw new Error(recipientData.message || "Failed to finalize Paystack transfer recipient validation.");
          }
          const recipientCode = recipientData.data.recipient_code;
          const minorUnitsAmount = Math.round(Number(amount) * 100);
          const transferRes = await fetch("https://api.paystack.co/transfer", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              source: "balance",
              amount: minorUnitsAmount,
              recipient: recipientCode,
              reference: referenceId,
              reason: "Collective Disruptive Space Fighter Real-Money Payout Extraction"
            })
          });

          responseData = await transferRes.json();
          responseOk = transferRes.ok && responseData.status;
          if (!responseOk) throw new Error(responseData.message || "Paystack fund transfer dispatch failed.");
        } else if (gatewayToUse === "STRIPE_CONNECT") {
          // Extensible slot for Stripe Connect / PayPal Payouts API integration
          const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
          if (!stripeKey) throw new Error("Stripe payout gateway is queued for activation. Please select Flutterwave or Starknet USDC.");
          const stripeRes = await fetch("https://api.stripe.com/v1/transfers", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${stripeKey}`,
              "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
              amount: String(Math.round(Number(amount) * 100)),
              currency: jurisdiction.currencyCode.toLowerCase(),
              destination: account_number,
              transfer_group: referenceId
            })
          });
          responseData = await stripeRes.json();
          responseOk = stripeRes.ok && Boolean(responseData.id);
          if (!responseOk) throw new Error(responseData.error?.message || "Stripe transfer dispatch failed.");
        } else {
          const transferRes = await fetch("https://api.flutterwave.com/v3/transfers", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${Deno.env.get("FLUTTERWAVE_SECRET_KEY")}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              account_bank: bank_code,
              account_number: account_number,
              amount: amount,
              currency: jurisdiction.currencyCode,
              narration: "CD Space Fighter Global Extraction",
              reference: referenceId,
              beneficiary_name: user.username || "CD Pilot"
            })
          });

          responseData = await transferRes.json();
          responseOk = transferRes.ok && responseData.status === "success";
          if (!responseOk) throw new Error(responseData.message || "Flutterwave payout dispatch execution error.");
        }

        await supabase.from("payout_audit_ledger")
          .update({ status: "PROCESSING_DISPATCH" })
          .eq("paystack_reference", referenceId);

        return new Response(JSON.stringify({
          success: true,
          remaining_balance: newWalletBalance,
          gateway_routed: gatewayToUse,
          reference: referenceId
        }), { status: 200, headers: CORS_HEADERS });
      } catch (err: any) {
        await supabase.from("payout_audit_ledger")
          .update({ status: "FAILED_DISBURSEMENT_REVERSED" })
          .eq("paystack_reference", referenceId);

        const restoredBalance = Number(user.real_money_wallet);
await supabase.from("leaderboard")
  .update({ real_money_wallet: restoredBalance })
  .eq("user_id", user_id);


        return new Response(JSON.stringify({
          error: `Extraction dispatch stalled. Balance automatically rolled back: ${err.message}`,
          restored_balance: restoredBalance
        }), { status: 500, headers: CORS_HEADERS });
      }
    }


    // 5B. ADMIN VAULT CLEARANCE VERIFICATION ENDPOINT
    if (path === "/api/v1/admin/verify-vault" && req.method === "POST") {
      const { admin_secret } = await req.json();
      const expectedVaultSecret = Deno.env.get("VAULT_ADMIN_SECRET");

      if (!expectedVaultSecret || !admin_secret || admin_secret !== expectedVaultSecret) {
        await supabase.from("security_incident_logs").insert([{
          incident_type: "UNAUTHORIZED_VAULT_ACCESS_ATTEMPT",
          payload_snapshot: JSON.stringify({ path, timestamp: Date.now() })
        }]);
        return new Response(
          JSON.stringify({ error: "Access Denied: Invalid Vault Admin Secret." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      return new Response(
        JSON.stringify({ success: true, message: "Vault clearance verified." }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // 6. AUTOMATED SWEEPSTAKES & POOL DRAW PIPELINE ENGINE (PROTECTED)
    if (path === "/api/v1/cron/execute-draw" && (req.method === "POST" || req.method === "GET")) {
      const authHeader = req.headers.get("Authorization") || "";
      const bearerToken = authHeader.replace("Bearer ", "").trim();
      const cronSecret = Deno.env.get("CRON_SECRET");
      const vaultAdminSecret = Deno.env.get("VAULT_ADMIN_SECRET");

      const isAuthorized = Boolean(
        bearerToken &&
        ((cronSecret && bearerToken === cronSecret) ||
         (vaultAdminSecret && bearerToken === vaultAdminSecret))
      );

      if (!isAuthorized) {
        await supabase.from("security_incident_logs").insert([{
          incident_type: "UNAUTHORIZED_DRAW_EXECUTION_BLOCKED",
          payload_snapshot: JSON.stringify({
            method: req.method,
            path,
            hasAuthHeader: Boolean(authHeader),
            timestamp: Date.now()
          })
        }]);
        return new Response(
          JSON.stringify({ error: "Unauthorized: Valid CRON_SECRET or VAULT_ADMIN_SECRET Bearer token required." }),
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const { data: drawResult, error: rpcError } = await supabase.rpc(
        "execute_native_global_sweepstakes_draw"
      );
      if (rpcError) {
        return new Response(
          JSON.stringify({ error: "Database sweepstakes RPC failed: " + rpcError.message }),
          { status: 500, headers: CORS_HEADERS }
        );
      }
      return new Response(
        JSON.stringify(drawResult),
        { status: 200, headers: CORS_HEADERS }
      );
    }

