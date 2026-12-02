import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Account, CallData, num, RpcProvider } from "https://esm.sh/starknet@6.14.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const HMAC_SERVER_SECRET =
  Deno.env.get("DATABASE_SERVER_SECRET_KEY") ||
  Deno.env.get("HMAC_SERVER_SECRET");
const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const STARKNET_RPC_URL =
  Deno.env.get("STARKNET_RPC_URL") || "https://alchemy.com";
const STARKNET_ADMIN_PRIVATE_KEY = Deno.env.get("STARKNET_ADMIN_PRIVATE_KEY");
const STARKNET_ADMIN_ACCOUNT_ADDRESS = Deno.env.get(
  "STARKNET_ADMIN_ACCOUNT_ADDRESS",
);
const CD_REWARD_POOL_CONTRACT =
  Deno.env.get("CD_REWARD_POOL_CONTRACT") || "";
const MONETAG_DEFAULT_VALUED_USD = Number(
  Deno.env.get("MONETAG_DEFAULT_VALUED_USD") || "0.002",
);

const STARKNET_USDC_CONTRACT =
  "0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06c3cc4b7fff";
const STARKNET_STRK_CONTRACT =
  "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d";
const HOUSE_TREASURY_ID = "00000000-0000-0000-0000-000000000000";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !HMAC_SERVER_SECRET) {
  throw new Error(
    "Missing critical environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and HMAC_SERVER_SECRET must be set globally.",
  );
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp, X-Telegram-Init-Data",
};

const JSON_HEADERS = {
  ...CORS_HEADERS,
  "Content-Type": "application/json",
};

interface RegionPreset {
  stateCode: string;
  stateName: string;
}

interface JurisdictionDefinition {
  countryCode: string;
  countryName: string;
  regions: RegionPreset[];
}

const JURISDICTION_MAP: Record<string, JurisdictionDefinition> = {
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
  DE: {
    countryCode: "DE",
    countryName: "Germany",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BE", stateName: "Berlin Core" },
      { stateCode: "BY", stateName: "Bavaria" },
    ],
  },
  CA: {
    countryCode: "CA",
    countryName: "Canada",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "ON", stateName: "Ontario" },
      { stateCode: "BC", stateName: "British Columbia" },
    ],
  },
  BR: {
    countryCode: "BR",
    countryName: "Brazil",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "SP", stateName: "Sao Paulo" },
      { stateCode: "RJ", stateName: "Rio de Janeiro" },
    ],
  },
  IN: {
    countryCode: "IN",
    countryName: "India",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "MH", stateName: "Maharashtra" },
      { stateCode: "DL", stateName: "Delhi Core" },
    ],
  },
  AR: {
    countryCode: "AR",
    countryName: "Argentina",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "C", stateName: "Buenos Aires Capital" },
      { stateCode: "B", stateName: "Buenos Aires Province" },
    ],
  },
  AU: {
    countryCode: "AU",
    countryName: "Australia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "ACT", stateName: "Australian Capital Territory" },
      { stateCode: "NSW", stateName: "New South Wales" },
      { stateCode: "VIC", stateName: "Victoria" },
    ],
  },
  AT: {
    countryCode: "AT",
    countryName: "Austria",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "9", stateName: "Vienna Capital" },
      { stateCode: "8", stateName: "Vorarlberg" },
    ],
  },
  BE: {
    countryCode: "BE",
    countryName: "Belgium",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BRU", stateName: "Brussels Capital" },
      { stateCode: "VLG", stateName: "Flanders" },
      { stateCode: "WAL", stateName: "Wallonia" },
    ],
  },
  BO: {
    countryCode: "BO",
    countryName: "Bolivia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "L", stateName: "La Paz" },
      { stateCode: "S", stateName: "Santa Cruz" },
    ],
  },
  CL: {
    countryCode: "CL",
    countryName: "Chile",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "RM", stateName: "Santiago Metropolitan" },
      { stateCode: "VS", stateName: "Valparaiso" },
    ],
  },
  CN: {
    countryCode: "CN",
    countryName: "China",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BJ", stateName: "Beijing Capital" },
      { stateCode: "SH", stateName: "Shanghai" },
      { stateCode: "GD", stateName: "Guangdong" },
    ],
  },
  CO: {
    countryCode: "CO",
    countryName: "Colombia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "DC", stateName: "Bogota Capital District" },
      { stateCode: "ANT", stateName: "Antioquia" },
    ],
  },
  CR: {
    countryCode: "CR",
    countryName: "Costa Rica",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "SJ", stateName: "San Jose Capital" },
      { stateCode: "A", stateName: "Alajuela" },
    ],
  },
  CZ: {
    countryCode: "CZ",
    countryName: "Czechia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "10", stateName: "Prague Capital" },
      { stateCode: "20", stateName: "Central Bohemian" },
    ],
  },
  DK: {
    countryCode: "DK",
    countryName: "Denmark",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "84", stateName: "Capital Region (Copenhagen)" },
      { stateCode: "82", stateName: "Central Denmark" },
    ],
  },
  EC: {
    countryCode: "EC",
    countryName: "Ecuador",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "P", stateName: "Pichincha (Quito)" },
      { stateCode: "G", stateName: "Guayas" },
    ],
  },
  EG: {
    countryCode: "EG",
    countryName: "Egypt",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "C", stateName: "Cairo Capital" },
      { stateCode: "GZ", stateName: "Giza" },
    ],
  },
  FI: {
    countryCode: "FI",
    countryName: "Finland",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "18", stateName: "Uusimaa (Helsinki)" },
      { stateCode: "11", stateName: "Pirkanmaa" },
    ],
  },
  FR: {
    countryCode: "FR",
    countryName: "France",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "IDF", stateName: "Ile-de-France (Paris)" },
      { stateCode: "ARA", stateName: "Auvergne-Rhone-Alpes" },
    ],
  },
  GR: {
    countryCode: "GR",
    countryName: "Greece",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "I", stateName: "Attica (Athens)" },
      { stateCode: "B", stateName: "Central Macedonia" },
    ],
  },
  HU: {
    countryCode: "HU",
    countryName: "Hungary",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BU", stateName: "Budapest Capital" },
      { stateCode: "PE", stateName: "Pest" },
    ],
  },
  ID: {
    countryCode: "ID",
    countryName: "Indonesia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "JK", stateName: "Jakarta Capital" },
      { stateCode: "JB", stateName: "West Java" },
    ],
  },
  IE: {
    countryCode: "IE",
    countryName: "Ireland",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "D", stateName: "Dublin Capital" },
      { stateCode: "C", stateName: "Cork" },
    ],
  },
  IT: {
    countryCode: "IT",
    countryName: "Italy",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LAZ", stateName: "Lazio (Rome)" },
      { stateCode: "LOM", stateName: "Lombardy" },
    ],
  },
  JP: {
    countryCode: "JP",
    countryName: "Japan",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "13", stateName: "Tokyo Capital" },
      { stateCode: "27", stateName: "Osaka" },
    ],
  },
  KR: {
    countryCode: "KR",
    countryName: "South Korea",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "11", stateName: "Seoul Capital" },
      { stateCode: "26", stateName: "Busan" },
    ],
  },
  MY: {
    countryCode: "MY",
    countryName: "Malaysia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "14", stateName: "Kuala Lumpur Federal Territory" },
      { stateCode: "10", stateName: "Selangor" },
    ],
  },
  MX: {
    countryCode: "MX",
    countryName: "Mexico",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "CMX", stateName: "Mexico City Capital" },
      { stateCode: "JAL", stateName: "Jalisco" },
    ],
  },
  MA: {
    countryCode: "MA",
    countryName: "Morocco",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "04", stateName: "Rabat-Sale-Kenitra (Rabat)" },
      { stateCode: "06", stateName: "Casablanca-Settat" },
    ],
  },
  NL: {
    countryCode: "NL",
    countryName: "Netherlands",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "NH", stateName: "North Holland (Amsterdam)" },
      { stateCode: "ZH", stateName: "South Holland" },
    ],
  },
  NZ: {
    countryCode: "NZ",
    countryName: "New Zealand",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "WGN", stateName: "Wellington Capital" },
      { stateCode: "AUK", stateName: "Auckland" },
    ],
  },
  NO: {
    countryCode: "NO",
    countryName: "Norway",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "03", stateName: "Oslo Capital" },
      { stateCode: "11", stateName: "Rogaland" },
    ],
  },
  PE: {
    countryCode: "PE",
    countryName: "Peru",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LIM", stateName: "Lima Capital" },
      { stateCode: "CUS", stateName: "Cusco" },
    ],
  },
  PH: {
    countryCode: "PH",
    countryName: "Philippines",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "00", stateName: "Metro Manila Capital" },
      { stateCode: "07", stateName: "Central Visayas" },
    ],
  },
  PL: {
    countryCode: "PL",
    countryName: "Poland",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "14", stateName: "Masovian (Warsaw)" },
      { stateCode: "12", stateName: "Lesser Poland" },
    ],
  },
  PT: {
    countryCode: "PT",
    countryName: "Portugal",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "11", stateName: "Lisbon Capital" },
      { stateCode: "13", stateName: "Porto" },
    ],
  },
  RO: {
    countryCode: "RO",
    countryName: "Romania",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "B", stateName: "Bucharest Capital" },
      { stateCode: "CJ", stateName: "Cluj" },
    ],
  },
  SA: {
    countryCode: "SA",
    countryName: "Saudi Arabia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "01", stateName: "Riyadh Capital" },
      { stateCode: "02", stateName: "Makkah" },
    ],
  },
  SG: {
    countryCode: "SG",
    countryName: "Singapore",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "01", stateName: "Central Singapore" },
    ],
  },
  ES: {
    countryCode: "ES",
    countryName: "Spain",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "MD", stateName: "Madrid Capital" },
      { stateCode: "CT", stateName: "Catalonia" },
    ],
  },
  SE: {
    countryCode: "SE",
    countryName: "Sweden",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AB", stateName: "Stockholm Capital" },
      { stateCode: "O", stateName: "Vastra Gotaland" },
    ],
  },
  CH: {
    countryCode: "CH",
    countryName: "Switzerland",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BE", stateName: "Bern Capital" },
      { stateCode: "ZH", stateName: "Zurich" },
    ],
  },
  TH: {
    countryCode: "TH",
    countryName: "Thailand",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "10", stateName: "Bangkok Capital" },
      { stateCode: "50", stateName: "Chiang Mai" },
    ],
  },
  AE: {
    countryCode: "AE",
    countryName: "United Arab Emirates",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AZ", stateName: "Abu Dhabi Capital" },
      { stateCode: "DU", stateName: "Dubai" },
    ],
  },
};

interface VerifiedTelegramUser {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
}

async function verifyTelegramInitData(
  initData: string,
): Promise<{ valid: boolean; user?: VerifiedTelegramUser }> {
  try {
    if (!initData || !TELEGRAM_BOT_TOKEN) {
      return { valid: false };
    }
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get("hash");
    const userRaw = urlParams.get("user");
    if (!hash || !userRaw) {
      return { valid: false };
    }

    const dataCheckArr: string[] = [];
    urlParams.forEach((val, key) => {
      if (key !== "hash") {
        dataCheckArr.push(`${key}=${val}`);
      }
    });
    dataCheckArr.sort();
    const dataCheckString = dataCheckArr.join("\n");

    const encoder = new TextEncoder();
    const webAppSecretKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode("WebAppData"),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const secretHash = await crypto.subtle.sign(
      "HMAC",
      webAppSecretKey,
      encoder.encode(TELEGRAM_BOT_TOKEN),
    );
    const validationKey = await crypto.subtle.importKey(
      "raw",
      secretHash,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const computedSig = await crypto.subtle.sign(
      "HMAC",
      validationKey,
      encoder.encode(dataCheckString),
    );
    const computedHex = Array.from(new Uint8Array(computedSig))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (computedHex !== hash.toLowerCase()) {
      return { valid: false };
    }

    const parsedUser = JSON.parse(userRaw);
    const tgId = Number(parsedUser?.id);
    if (!Number.isFinite(tgId) || tgId <= 0) {
      return { valid: false };
    }

    const derivedUsername =
      parsedUser.username ||
      [parsedUser.first_name, parsedUser.last_name].filter(Boolean).join("_") ||
      `TG_Pilot_${tgId}`;

    return {
      valid: true,
      user: {
        id: tgId,
        username: derivedUsername,
        first_name: parsedUser.first_name,
        last_name: parsedUser.last_name,
      },
    };
  } catch {
    return { valid: false };
  }
}

function normalizeRegionId(countryCode: string, stateCode: string): string {
  const cc = (countryCode || "NG").trim().toUpperCase().slice(0, 5) || "NG";
  const sc =
    (stateCode || "GLOBAL").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "") ||
    "GLOBAL";
  return sc === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${sc}`;
}

function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  try {
    if (req.method === "POST" && !path.includes("/cron/")) {
      const clientTimestampStr = req.headers.get("X-Client-Timestamp");
      if (!clientTimestampStr) {
        return new Response(
          JSON.stringify({
            error:
              "Security Lock Active: Missing execution verification timestamp header.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }
      const clientTimestamp = Number(clientTimestampStr);
      const serverTimestamp = Date.now();
      if (
        !Number.isFinite(clientTimestamp) ||
        Math.abs(serverTimestamp - clientTimestamp) > 60000
      ) {
        return new Response(
          JSON.stringify({
            error:
              "Security Lock Active: Request timestamp skew exceeds 60-second tolerance.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }
    }

    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const countryCode = (url.searchParams.get("country") || "NG")
        .trim()
        .toUpperCase();
      const jurisdiction =
        JURISDICTION_MAP[countryCode] || {
          countryCode: countryCode || "NG",
          countryName: countryCode === "NG" ? "Nigeria" : countryCode,
          regions: [{ stateCode: "GLOBAL", stateName: "National Corridor" }],
        };
      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          countryCode: jurisdiction.countryCode,
          countryName: jurisdiction.countryName,
          regions: jurisdiction.regions,
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    // Monetag Server-to-Server Postback Receiver (GET)
    // Configure in Monetag SSP:
    // https://cd-flight-core.nnayaway-creator.deno.net/api/v1/ads/monetag-postback?ymid={ymid}&zone_id={zone_id}&sub_zone_id={sub_zone_id}&request_var={request_var}&telegram_id={telegram_id}&event_type={event_type}&reward_event_type={reward_event_type}&estimated_price={estimated_price}
    if (path === "/api/v1/ads/monetag-postback" && req.method === "GET") {
      const ymid = String(url.searchParams.get("ymid") || "").trim();
      const telegramIdParam = Number(url.searchParams.get("telegram_id") || 0);
      const requestVar = String(url.searchParams.get("request_var") || "POOL")
        .trim()
        .toUpperCase();
      const rewardEventType = String(
        url.searchParams.get("reward_event_type") || "",
      )
        .trim()
        .toLowerCase();
      const estimatedPrice = Number(
        url.searchParams.get("estimated_price") || 0,
      );

      if (rewardEventType !== "valued" || !ymid) {
        return new Response(
          JSON.stringify({
            success: true,
            credited: false,
            reason: "Ignored non_valued or missing ymid postback.",
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      }

      if (!Number.isFinite(telegramIdParam) || telegramIdParam <= 0) {
        return new Response(
          JSON.stringify({
            success: true,
            credited: false,
            reason: "No telegram_id attached to postback.",
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      }

      const { data: pilot } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, is_blacklisted, country_code, country_name, state_code, state_name",
        )
        .eq("telegram_id", telegramIdParam)
        .maybeSingle();

      if (!pilot || pilot.is_blacklisted) {
        return new Response(
          JSON.stringify({
            success: true,
            credited: false,
            reason: "Pilot not found or blacklisted.",
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      }

      const revenueUsd =
        Number.isFinite(estimatedPrice) && estimatedPrice > 0
          ? estimatedPrice
          : MONETAG_DEFAULT_VALUED_USD;
      const isRevive = requestVar.includes("REVIVE");
      const rpcPoolType = requestVar.includes("WEEKLY")
        ? "SUNDAY_WEEKLY"
        : "DAILY_REGIONAL";
      const cc = String(pilot.country_code || "NG").toUpperCase();

      const { error: rpcError } = await supabase.rpc(
        "record_verified_ad_impression",
        {
          p_event_id: ymid,
          p_user_id: pilot.user_id,
          p_ad_network: "MONETAG",
          p_pool_type: rpcPoolType,
          p_revenue_usd: revenueUsd,
          p_country_code: cc,
          p_country_name:
            pilot.country_name ||
            JURISDICTION_MAP[cc]?.countryName ||
            "Nigeria",
          p_state_code: String(pilot.state_code || "GLOBAL").toUpperCase(),
          p_state_name: pilot.state_name || "National Corridor",
          p_local_date: getUtcDateKey(),
          p_voucher_code: null,
          p_daily_quota_cap: 5,
          p_is_revive: isRevive,
        },
      );

      if (rpcError) {
        return new Response(
          JSON.stringify({ success: false, error: rpcError.message }),
          { status: 500, headers: JSON_HEADERS },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          credited: true,
          ymid,
          gross_revenue_usd: revenueUsd,
          user_community_share: Number((revenueUsd * 0.7).toFixed(8)),
          house_share: Number((revenueUsd * 0.3).toFixed(8)),
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (path === "/api/v1/auth/telegram-sync" && req.method === "POST") {
      const body = await req.json();
      const initData = String(body?.initData || "");
      const referredByToken = body?.referred_by_token;
      const requestedCountry =
        String(body?.country_code || "NG")
          .trim()
          .toUpperCase()
          .slice(0, 5) || "NG";
      const requestedStateCode =
        String(body?.state_code || "GLOBAL")
          .trim()
          .toUpperCase() || "GLOBAL";
      const requestedStateName =
        String(body?.state_name || "National Corridor").trim() ||
        "National Corridor";

      if (!initData) {
        return new Response(
          JSON.stringify({
            error: "Missing native Telegram initData telemetry.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      const verified = await verifyTelegramInitData(initData);
      if (!verified.valid || !verified.user?.id) {
        return new Response(
          JSON.stringify({
            error:
              "Identity intercept: Cryptographic Telegram initData verification failed.",
          }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      const telegramId = verified.user.id;
      const username = verified.user.username || `TG_Pilot_${telegramId}`;
      const regionId = normalizeRegionId(requestedCountry, requestedStateCode);

      let { data: pilot, error: fetchErr } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, username, starknet_wallet_address, real_money_wallet, cash, arcade_cash, high_score, current_energy, daily_ad_views, weekly_ad_views, weekly_pool_vouchers, last_ad_local_date, country_code, country_name, state_code, state_name, region_tier, is_blacklisted",
        )
        .eq("telegram_id", telegramId)
        .maybeSingle();

      if (fetchErr) {
        throw new Error(`Leaderboard lookup failed: ${fetchErr.message}`);
      }

      if (pilot?.is_blacklisted) {
        return new Response(
          JSON.stringify({
            error:
              "Flight clearance permanently revoked by central database integrity rules.",
          }),
          { status: 403, headers: JSON_HEADERS },
        );
      }

      if (!pilot) {
        const secureUuid = crypto.randomUUID();
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const safeReferredBy =
          referredByToken && uuidRegex.test(String(referredByToken).trim())
            ? String(referredByToken).trim()
            : null;

        const { data: newPilot, error: createError } = await supabase
          .from("leaderboard")
          .insert([
            {
              user_id: secureUuid,
              telegram_id: telegramId,
              username,
              country_code: requestedCountry,
              country_name:
                JURISDICTION_MAP[requestedCountry]?.countryName ||
                requestedCountry,
              state_code: requestedStateCode,
              state_name: requestedStateName,
              region_tier: regionId,
              platform_origin: "WEB3_STARKNET",
              referred_by: safeReferredBy,
              cash: 0,
              arcade_cash: 0,
              high_score: 0,
              current_energy: 500,
              real_money_wallet: 0.0,
              daily_ad_views: 0,
              weekly_ad_views: 0,
              weekly_pool_vouchers: 0,
              is_blacklisted: false,
            },
          ])
          .select(
            "user_id, telegram_id, username, starknet_wallet_address, real_money_wallet, cash, arcade_cash, high_score, current_energy, daily_ad_views, weekly_ad_views, weekly_pool_vouchers, last_ad_local_date, country_code, country_name, state_code, state_name, region_tier",
          )
          .single();

        if (createError) {
          throw new Error(`Pilot creation failed: ${createError.message}`);
        }
        pilot = newPilot;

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
                updated_at: new Date().toISOString(),
              })
              .eq("user_id", referrer.user_id);
          }
        }
      }

      const todayUtc = getUtcDateKey();
      const effectiveDailyViews =
        pilot.last_ad_local_date === todayUtc
          ? Number(pilot.daily_ad_views || 0)
          : 0;

      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          user_id: pilot.user_id,
          telegram_id: pilot.telegram_id,
          starknet_wallet_address: pilot.starknet_wallet_address,
          username: pilot.username || username,
          real_money_wallet: Number(pilot.real_money_wallet || 0),
          cash: Number(pilot.cash || 0),
          arcade_cash: Number(pilot.arcade_cash ?? pilot.cash ?? 0),
          high_score: Number(pilot.high_score || 0),
          current_energy: Number(pilot.current_energy ?? 500),
          daily_ad_views: effectiveDailyViews,
          weekly_ad_views: Number(pilot.weekly_ad_views || 0),
          weekly_pool_vouchers: Number(pilot.weekly_pool_vouchers || 0),
          country_code: pilot.country_code || requestedCountry,
          country_name:
            pilot.country_name ||
            JURISDICTION_MAP[pilot.country_code || requestedCountry]
              ?.countryName ||
            "Nigeria",
          state_code: pilot.state_code || requestedStateCode,
          state_name: pilot.state_name || requestedStateName,
          region_id: pilot.region_tier || regionId,
          origin: "WEB3_STARKNET",
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (path === "/api/v1/auth/bind-starknet-wallet" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.user?.id) {
        return new Response(
          JSON.stringify({
            error: "Access Denied: Invalid Telegram session signature.",
          }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      const body = await req.json();
      const userId = String(body?.user_id || "").trim();
      const cleanAddr = String(body?.starknet_address || "")
        .trim()
        .toLowerCase();
      const starknetRegex = /^0x[0-9a-f]{50,64}$/;

      if (!userId || !starknetRegex.test(cleanAddr)) {
        return new Response(
          JSON.stringify({
            error:
              "Invalid Starknet address. Must start with 0x followed by 50-64 hex characters.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      const { data: pilot, error: pilotError } = await supabase
        .from("leaderboard")
        .select("user_id, is_blacklisted")
        .eq("user_id", userId)
        .eq("telegram_id", verified.user.id)
        .maybeSingle();

      if (pilotError || !pilot || pilot.is_blacklisted) {
        return new Response(
          JSON.stringify({
            error: "Access Denied: Pilot profile verification failed.",
          }),
          { status: 403, headers: JSON_HEADERS },
        );
      }

      const { error: updateError } = await supabase
        .from("leaderboard")
        .update({
          starknet_wallet_address: cleanAddr,
          platform_origin: "WEB3_STARKNET",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", pilot.user_id);

      if (updateError) {
        return new Response(
          JSON.stringify({
            error: `Database wallet sync failed: ${updateError.message}`,
          }),
          { status: 500, headers: JSON_HEADERS },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          starknet_wallet_address: cleanAddr,
          message:
            "Starknet wallet bound successfully! Ready for Starknet Mainnet settlement.",
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      const body = await req.json();
      const userId = String(body?.user_id || "").trim();
      const adType = String(body?.ad_type || "DAILY_REGIONAL")
        .trim()
        .toUpperCase();
      const isRevive = Boolean(body?.is_revive);
      const adNetwork = String(body?.ad_network || "MONETAG")
        .trim()
        .toUpperCase();
      const rewardEventType = String(body?.reward_event_type || "")
        .trim()
        .toLowerCase();
      const countryCode =
        String(body?.country_code || "NG")
          .trim()
          .toUpperCase()
          .slice(0, 5) || "NG";
      const countryName = String(
        body?.country_name ||
          JURISDICTION_MAP[countryCode]?.countryName ||
          countryCode,
      ).trim();
      const stateCode =
        String(body?.state_code || "GLOBAL")
          .trim()
          .toUpperCase() || "GLOBAL";
      const stateName = String(body?.state_name || "National Corridor").trim();
      const localDate = String(body?.local_date || getUtcDateKey()).trim();
      const eventId =
        String(body?.event_id || body?.ymid || "").trim() ||
        `AD-${userId}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

      if (!userId) {
        return new Response(
          JSON.stringify({ error: "Missing pilot user_id.", credited: false }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      if (rewardEventType !== "valued") {
        return new Response(
          JSON.stringify({
            success: false,
            credited: false,
            event_id: eventId,
            gross_revenue_usd: 0,
            user_community_share: 0,
            house_share: 0,
            error:
              "Ad did not return reward_event_type='valued', so nothing was credited.",
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      }

      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verifiedTg = await verifyTelegramInitData(telegramInitData);
      if (!verifiedTg.valid || !verifiedTg.user?.id) {
        await supabase.from("security_incident_logs").insert([
          {
            user_id: userId,
            incident_type: "UNVERIFIED_AD_VIEW_SESSION_REJECTED",
            payload_snapshot: JSON.stringify({
              path,
              adType,
              isRevive,
              timestamp: Date.now(),
            }).slice(0, 500),
          },
        ]);
        return new Response(
          JSON.stringify({
            error:
              "Security Lock Active: Valid Telegram Mini App session required.",
            credited: false,
          }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      const { data: pilot, error: pilotErr } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, is_blacklisted, daily_ad_views, last_ad_local_date, real_money_wallet, current_energy",
        )
        .eq("telegram_id", verifiedTg.user.id)
        .maybeSingle();

      if (pilotErr || !pilot || pilot.is_blacklisted) {
        return new Response(
          JSON.stringify({
            error: "Pilot profile unlinked or account permanently blacklisted.",
            credited: false,
          }),
          { status: 403, headers: JSON_HEADERS },
        );
      }

      // Use Monetag's estimated_price when provided; fall back to MONETAG_DEFAULT_VALUED_USD only for confirmed 'valued' impressions
      const rawAmount = Number(
        body?.verified_revenue_usd ??
          body?.revenue_usd ??
          body?.estimated_price ??
          0,
      );
      const actualRevenueUsd =
        Number.isFinite(rawAmount) && rawAmount > 0
          ? rawAmount
          : MONETAG_DEFAULT_VALUED_USD;

      if (actualRevenueUsd <= 0) {
        return new Response(
          JSON.stringify({
            success: false,
            credited: false,
            event_id: eventId,
            gross_revenue_usd: 0,
            user_community_share: 0,
            house_share: 0,
            real_money_wallet: Number(pilot.real_money_wallet ?? 0),
            daily_ad_views: Number(pilot.daily_ad_views ?? 0),
            error:
              "Ad did not produce positive revenue, so nothing was credited.",
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      }

      const regionId = normalizeRegionId(countryCode, stateCode);
      const rpcPoolType =
        adType === "SUNDAY_GRAND" || adType === "SUNDAY_WEEKLY"
          ? "SUNDAY_WEEKLY"
          : "DAILY_REGIONAL";

      const { data: rpcResult, error: rpcError } = await supabase.rpc(
        "record_verified_ad_impression",
        {
          p_event_id: eventId,
          p_user_id: pilot.user_id,
          p_ad_network: adNetwork,
          p_pool_type: rpcPoolType,
          p_revenue_usd: actualRevenueUsd,
          p_country_code: countryCode,
          p_country_name: countryName,
          p_state_code: stateCode,
          p_state_name: stateName,
          p_local_date: localDate,
          p_voucher_code: null,
          p_daily_quota_cap: 5,
          p_is_revive: isRevive,
        },
      );

      if (rpcError) {
        throw new Error(`Ad impression RPC failed: ${rpcError.message}`);
      }

      const userShare = Number((actualRevenueUsd * 0.7).toFixed(8));
      const houseShare = Number((actualRevenueUsd * 0.3).toFixed(8));

      return new Response(
        JSON.stringify({
          success: true,
          credited: true,
          event_id: eventId,
          region_id: regionId,
          is_revive: isRevive,
          rpc: rpcResult,
          gross_revenue_usd: actualRevenueUsd,
          user_community_share: userShare,
          house_share: houseShare,
          real_money_wallet: Number(
            rpcResult?.real_money_wallet ?? pilot.real_money_wallet ?? 0,
          ),
          daily_ad_views: Number(
            rpcResult?.daily_ad_views ?? pilot.daily_ad_views ?? 0,
          ),
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.user?.id) {
        return new Response(
          JSON.stringify({
            error:
              "Access Denied: Invalid Telegram session signature for Starknet settlement.",
          }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      const body = await req.json();
      const userId = String(body?.user_id || "").trim();
      const amount = Number(body?.amount);
      const tokenSymbol = body?.tokenSymbol === "STRK" ? "STRK" : "USDC";
      const targetAddr = String(body?.starknet_address || "")
        .trim()
        .toLowerCase();

      if (!userId || !Number.isFinite(amount) || amount < 1.0) {
        return new Response(
          JSON.stringify({
            error:
              "Minimum Starknet Mainnet settlement threshold is $1.00 USD equivalent (1.00+).",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      const { data: user, error: userError } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, real_money_wallet, is_blacklisted, starknet_wallet_address, username",
        )
        .eq("telegram_id", verified.user.id)
        .maybeSingle();

      if (userError || !user || user.is_blacklisted) {
        return new Response(
          JSON.stringify({
            error:
              "Account ineligible, suspended, or not found in central registry.",
          }),
          { status: 403, headers: JSON_HEADERS },
        );
      }

      const boundAddr = String(user.starknet_wallet_address || "")
        .trim()
        .toLowerCase();
      const recipientAddress = targetAddr || boundAddr;
      const starknetRegex = /^0x[0-9a-f]{50,64}$/;

      if (!recipientAddress || !starknetRegex.test(recipientAddress)) {
        return new Response(
          JSON.stringify({
            error:
              "Settlement Refused: Valid Starknet Mainnet wallet address required.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      if (boundAddr && recipientAddress !== boundAddr) {
        return new Response(
          JSON.stringify({
            error:
              "Access Denied: Target address does not match bound Starknet wallet.",
          }),
          { status: 403, headers: JSON_HEADERS },
        );
      }

      const currentWallet = Number(user.real_money_wallet || 0);
      if (currentWallet < 1.0 || amount > currentWallet) {
        return new Response(
          JSON.stringify({
            error:
              "Insufficient wallet balance or below $1.00 minimum settlement threshold.",
          }),
          { status: 400, headers: JSON_HEADERS },
        );
      }

      if (!STARKNET_ADMIN_PRIVATE_KEY || !STARKNET_ADMIN_ACCOUNT_ADDRESS) {
        return new Response(
          JSON.stringify({
            error:
              "Edge Configuration Lock: Starknet Mainnet signer credentials not configured.",
          }),
          { status: 500, headers: JSON_HEADERS },
        );
      }

      const newWalletBalance = Number((currentWallet - amount).toFixed(6));
      const initialTxRef = `SN-SETTLE-${user.user_id}-${Date.now()}`;
      const gatewayLabel =
        tokenSymbol === "STRK"
          ? "STARKNET_SN_MAIN_STRK"
          : "STARKNET_SN_MAIN_USDC";

      const { error: balanceLockErr } = await supabase
        .from("leaderboard")
        .update({
          real_money_wallet: newWalletBalance,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.user_id)
        .eq("real_money_wallet", user.real_money_wallet);

      if (balanceLockErr) {
        return new Response(
          JSON.stringify({
            error:
              "Concurrent transaction conflict or balance protection block triggered.",
          }),
          { status: 409, headers: JSON_HEADERS },
        );
      }

      await supabase.from("payout_audit_ledger").insert([
        {
          user_id: user.user_id,
          bank_account: recipientAddress,
          bank_code: `SN_MAIN_${tokenSymbol}`,
          payout_amount: amount,
          status: "PROCESSING_DISPATCH",
          payout_gateway: gatewayLabel,
          tx_reference: initialTxRef,
        },
      ]);

      try {
        const provider = new RpcProvider({ nodeUrl: STARKNET_RPC_URL });
        const adminAccount = new Account(
          provider,
          STARKNET_ADMIN_ACCOUNT_ADDRESS,
          STARKNET_ADMIN_PRIVATE_KEY,
        );
        const tokenContractAddress =
          tokenSymbol === "STRK"
            ? STARKNET_STRK_CONTRACT
            : STARKNET_USDC_CONTRACT;
        const decimals = tokenSymbol === "STRK" ? 18 : 6;
        const rawUnits = BigInt(Math.round(amount * 10 ** decimals));
        const lowHex = num.toHex(rawUnits & ((1n << 128n) - 1n));
        const highHex = num.toHex(rawUnits >> 128n);

        const call = CD_REWARD_POOL_CONTRACT
          ? {
              contractAddress: CD_REWARD_POOL_CONTRACT,
              entrypoint: "distribute_reward",
              calldata: CallData.compile({
                recipient: recipientAddress,
                token: tokenContractAddress,
                amount: { low: lowHex, high: highHex },
              }),
            }
          : {
              contractAddress: tokenContractAddress,
              entrypoint: "transfer",
              calldata: [recipientAddress, lowHex, highHex],
            };

        const txResponse = await adminAccount.execute(call);
        const finalTxHash = String(
          txResponse?.transaction_hash || initialTxRef,
        );

        await supabase
          .from("payout_audit_ledger")
          .update({
            status: "SETTLED_SUCCESS",
            tx_reference: finalTxHash,
          })
          .eq("tx_reference", initialTxRef);

        return new Response(
          JSON.stringify({
            success: true,
            network: "SN_MAIN",
            tokenSymbol,
            remaining_balance: newWalletBalance,
            gateway_routed: gatewayLabel,
            tx_reference: finalTxHash,
            reference: finalTxHash,
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      } catch (starknetError: unknown) {
        const errMsg =
          starknetError instanceof Error
            ? starknetError.message
            : String(starknetError);

        await supabase
          .from("payout_audit_ledger")
          .update({
            status: "FAILED_DISBURSEMENT_REVERSED",
          })
          .eq("tx_reference", initialTxRef);

        await supabase
          .from("leaderboard")
          .update({
            real_money_wallet: currentWallet,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.user_id);

        return new Response(
          JSON.stringify({
            error: `Starknet settlement reverted and wallet restored: ${errMsg}`,
            restored_balance: currentWallet,
          }),
          { status: 500, headers: JSON_HEADERS },
        );
      }
    }

    if (path === "/api/v1/admin/verify-vault" && req.method === "POST") {
      const body = await req.json();
      const adminSecret = String(body?.admin_secret || "");
      const expectedVaultSecret = Deno.env.get("VAULT_ADMIN_SECRET");

      if (
        !expectedVaultSecret ||
        !adminSecret ||
        adminSecret !== expectedVaultSecret
      ) {
        await supabase.from("security_incident_logs").insert([
          {
            incident_type: "UNAUTHORIZED_VAULT_ACCESS_ATTEMPT",
            payload_snapshot: JSON.stringify({ path, timestamp: Date.now() }),
          },
        ]);
        return new Response(
          JSON.stringify({ error: "Access Denied: Invalid Vault Admin Secret." }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          treasury_id: HOUSE_TREASURY_ID,
          message: "Vault clearance verified.",
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (path === "/api/v1/admin/grant-kpis" && req.method === "POST") {
      const authHeader = req.headers.get("Authorization") || "";
      const bearerToken = authHeader.replace(/^Bearer\s+/i, "").trim();
      const vaultAdminSecret = Deno.env.get("VAULT_ADMIN_SECRET");
      const cronSecret = Deno.env.get("CRON_SECRET");
      const authorized = Boolean(
        bearerToken &&
          ((vaultAdminSecret && bearerToken === vaultAdminSecret) ||
            (cronSecret && bearerToken === cronSecret)),
      );

      if (!authorized) {
        return new Response(
          JSON.stringify({ error: "Unauthorized: Valid Vault Admin Secret required." }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      const { data: pilots, error: pilotsErr } = await supabase
        .from("leaderboard")
        .select("user_id, starknet_wallet_address, country_code, updated_at");

      if (pilotsErr) {
        throw new Error(`Grant KPIs query failed: ${pilotsErr.message}`);
      }

      const allPilots = pilots || [];
      const totalUsers = allPilots.length;
      const boundWallets = allPilots.filter((p) =>
        Boolean(p.starknet_wallet_address),
      ).length;
      const cutoff24h = Date.now() - 24 * 60 * 60 * 1000;
      const dau24h = allPilots.filter((p) => {
        const ts = p.updated_at ? Date.parse(p.updated_at) : 0;
        return Number.isFinite(ts) && ts >= cutoff24h;
      }).length;

      const countryCounts = new Map<string, number>();
      for (const p of allPilots) {
        const cc = String(p.country_code || "NG").toUpperCase();
        countryCounts.set(cc, (countryCounts.get(cc) || 0) + 1);
      }
      const countryBreakdown = Array.from(countryCounts.entries())
        .map(([country_code, count]) => ({ country_code, count }))
        .sort((a, b) => b.count - a.count);

      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          total_users: totalUsers,
          bound_starknet_wallets: boundWallets,
          dau_24h: dau24h,
          country_breakdown: countryBreakdown,
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    if (
      path === "/api/v1/cron/execute-draw" &&
      (req.method === "POST" || req.method === "GET")
    ) {
      const authHeader = req.headers.get("Authorization") || "";
      const bearerToken = authHeader.replace(/^Bearer\s+/i, "").trim();
      const cronSecret = Deno.env.get("CRON_SECRET");
      const vaultAdminSecret = Deno.env.get("VAULT_ADMIN_SECRET");
      const isAuthorized = Boolean(
        bearerToken &&
          ((cronSecret && bearerToken === cronSecret) ||
            (vaultAdminSecret && bearerToken === vaultAdminSecret)),
      );

      if (!isAuthorized) {
        await supabase.from("security_incident_logs").insert([
          {
            incident_type: "UNAUTHORIZED_DRAW_EXECUTION_BLOCKED",
            payload_snapshot: JSON.stringify({
              method: req.method,
              path,
              hasAuthHeader: Boolean(authHeader),
              timestamp: Date.now(),
            }),
          },
        ]);
        return new Response(
          JSON.stringify({
            error:
              "Unauthorized: Valid CRON_SECRET or VAULT_ADMIN_SECRET Bearer token required.",
          }),
          { status: 401, headers: JSON_HEADERS },
        );
      }

      let forceWeekly = false;
      if (req.method === "POST") {
        try {
          const payload = await req.json();
          forceWeekly = Boolean(
            payload?.p_force_weekly ?? payload?.force_weekly,
          );
        } catch {
          forceWeekly = false;
        }
      }

      const { data: epochResult, error: rpcError } = await supabase.rpc(
        "execute_community_reward_epoch",
        { p_force_weekly: forceWeekly },
      );

      if (rpcError) {
        return new Response(
          JSON.stringify({
            error: `Community reward epoch RPC failed: ${rpcError.message}`,
          }),
          { status: 500, headers: JSON_HEADERS },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          network: "SN_MAIN",
          result: epochResult,
        }),
        { status: 200, headers: JSON_HEADERS },
      );
    }

    return new Response(
      JSON.stringify({ error: `Route not found: ${path}` }),
      { status: 404, headers: JSON_HEADERS },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify({ error: `Edge Gateway Fault: ${message}` }),
      { status: 500, headers: JSON_HEADERS },
    );
  }
});
