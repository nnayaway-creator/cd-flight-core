
// Deno Deploy Edge Backend for CD Flight Core (Telegram Mini App + Starknet Mainnet SN_MAIN)
// Straight 70% User/Community / 30% House Engagement Reward Pool
// Strict Zero-Credit Rule: Nothing is credited unless an ad event is verified as valued.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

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
const AD_POSTBACK_SECRET =
  Deno.env.get("AD_POSTBACK_SECRET") || MONETAG_POSTBACK_SECRET;

const DAILY_POOL_TICKET_CAP = 5;
const MIN_WITHDRAWAL_USD = 1.0;
const COMMUNITY_SHARE_RATIO = 0.7;
const HOUSE_SHARE_RATIO = 0.3;
const ALLOWED_AD_NETWORKS = new Set(["GIGAPUB", "ONCLICKA", "MONETAG"]);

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
      { stateCode: "AN", stateName: "Anambra State" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "FC", stateName: "Abuja FCT" },
      { stateCode: "AB", stateName: "Abia State" },
      { stateCode: "AD", stateName: "Adamawa State" },
      { stateCode: "AK", stateName: "Akwa Ibom State" },
      { stateCode: "BA", stateName: "Bauchi State" },
      { stateCode: "BY", stateName: "Bayelsa State" },
      { stateCode: "BE", stateName: "Benue State" },
      { stateCode: "BO", stateName: "Borno State" },
      { stateCode: "CR", stateName: "Cross River State" },
      { stateCode: "DE", stateName: "Delta State" },
      { stateCode: "EB", stateName: "Ebonyi State" },
      { stateCode: "ED", stateName: "Edo State" },
      { stateCode: "EK", stateName: "Ekiti State" },
      { stateCode: "EN", stateName: "Enugu State" },
      { stateCode: "GM", stateName: "Gombe State" },
      { stateCode: "IM", stateName: "Imo State" },
      { stateCode: "JG", stateName: "Jigawa State" },
      { stateCode: "KD", stateName: "Kaduna State" },
      { stateCode: "KN", stateName: "Kano State" },
      { stateCode: "KT", stateName: "Katsina State" },
      { stateCode: "KE", stateName: "Kebbi State" },
      { stateCode: "KG", stateName: "Kogi State" },
      { stateCode: "KW", stateName: "Kwara State" },
      { stateCode: "LA", stateName: "Lagos State" },
      { stateCode: "NA", stateName: "Nasarawa State" },
      { stateCode: "NI", stateName: "Niger State" },
      { stateCode: "OG", stateName: "Ogun State" },
      { stateCode: "ON", stateName: "Ondo State" },
      { stateCode: "OS", stateName: "Osun State" },
      { stateCode: "OY", stateName: "Oyo State" },
      { stateCode: "PL", stateName: "Plateau State" },
      { stateCode: "RV", stateName: "Rivers State" },
      { stateCode: "SO", stateName: "Sokoto State" },
      { stateCode: "TA", stateName: "Taraba State" },
      { stateCode: "YO", stateName: "Yobe State" },
      { stateCode: "ZA", stateName: "Zamfara State" },
    ],
  },
  US: {
    countryCode: "US",
    countryName: "United States",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "CA", stateName: "California" },
      { stateCode: "NY", stateName: "New York" },
      { stateCode: "TX", stateName: "Texas" },
      { stateCode: "FL", stateName: "Florida" },
      { stateCode: "IL", stateName: "Illinois" },
      { stateCode: "GA", stateName: "Georgia" },
      { stateCode: "WA", stateName: "Washington" },
      { stateCode: "OH", stateName: "Ohio" },
      { stateCode: "PA", stateName: "Pennsylvania" },
      { stateCode: "NC", stateName: "North Carolina" },
      { stateCode: "NJ", stateName: "New Jersey" },
      { stateCode: "MA", stateName: "Massachusetts" },
      { stateCode: "AZ", stateName: "Arizona" },
      { stateCode: "CO", stateName: "Colorado" },
      { stateCode: "MD", stateName: "Maryland" },
      { stateCode: "MN", stateName: "Minnesota" },
      { stateCode: "VA", stateName: "Virginia" },
    ],
  },
  GH: {
    countryCode: "GH",
    countryName: "Ghana",
    regions: [
      { stateCode: "AA", stateName: "Greater Accra Region" },
      { stateCode: "AH", stateName: "Ashanti Region" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "WP", stateName: "Western Region" },
      { stateCode: "WNR", stateName: "Western North Region" },
      { stateCode: "CP", stateName: "Central Region" },
      { stateCode: "ER", stateName: "Eastern Region" },
      { stateCode: "VR", stateName: "Volta Region" },
      { stateCode: "OR", stateName: "Oti Region" },
      { stateCode: "BR", stateName: "Bono Region" },
      { stateCode: "BE", stateName: "Bono East Region" },
      { stateCode: "AF", stateName: "Ahafo Region" },
      { stateCode: "NR", stateName: "Northern Region" },
      { stateCode: "SR", stateName: "Savannah Region" },
      { stateCode: "NER", stateName: "North East Region" },
      { stateCode: "UE", stateName: "Upper East Region" },
      { stateCode: "UW", stateName: "Upper West Region" },
    ],
  },
  KE: {
    countryCode: "KE",
    countryName: "Kenya",
    regions: [
      { stateCode: "30", stateName: "Nairobi County" },
      { stateCode: "21", stateName: "Mombasa County" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "32", stateName: "Nakuru County" },
      { stateCode: "42", stateName: "Kisumu County" },
      { stateCode: "07", stateName: "Kiambu County" },
      { stateCode: "27", stateName: "Uasin Gishu County" },
      { stateCode: "19", stateName: "Nyeri County" },
      { stateCode: "16", stateName: "Machakos County" },
      { stateCode: "03", stateName: "Kilifi County" },
    ],
  },
  ZA: {
    countryCode: "ZA",
    countryName: "South Africa",
    regions: [
      { stateCode: "GP", stateName: "Gauteng Province" },
      { stateCode: "WC", stateName: "Western Cape Province" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "KZN", stateName: "KwaZulu-Natal Province" },
      { stateCode: "EC", stateName: "Eastern Cape Province" },
      { stateCode: "FS", stateName: "Free State Province" },
      { stateCode: "LP", stateName: "Limpopo Province" },
      { stateCode: "MP", stateName: "Mpumalanga Province" },
      { stateCode: "NW", stateName: "North West Province" },
      { stateCode: "NC", stateName: "Northern Cape Province" },
    ],
  },
  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    regions: [
      { stateCode: "LND", stateName: "London Core" },
      { stateCode: "MAN", stateName: "Greater Manchester" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BHM", stateName: "Birmingham & West Midlands" },
      { stateCode: "LIV", stateName: "Liverpool & Merseyside" },
      { stateCode: "LDS", stateName: "Leeds & West Yorkshire" },
      { stateCode: "BRS", stateName: "Bristol & South West" },
      { stateCode: "SCT", stateName: "Scotland (Edinburgh & Glasgow)" },
      { stateCode: "WLS", stateName: "Wales (Cardiff)" },
      { stateCode: "NIR", stateName: "Northern Ireland (Belfast)" },
    ],
  },
  DE: {
    countryCode: "DE",
    countryName: "Germany",
    regions: [
      { stateCode: "BE", stateName: "Berlin" },
      { stateCode: "BY", stateName: "Bavaria" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "HH", stateName: "Hamburg" },
      { stateCode: "NW", stateName: "North Rhine-Westphalia" },
      { stateCode: "BW", stateName: "Baden-Wurttemberg" },
      { stateCode: "HE", stateName: "Hesse" },
      { stateCode: "NI", stateName: "Lower Saxony" },
      { stateCode: "SN", stateName: "Saxony" },
    ],
  },
  CA: {
    countryCode: "CA",
    countryName: "Canada",
    regions: [
      { stateCode: "ON", stateName: "Ontario" },
      { stateCode: "BC", stateName: "British Columbia" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "QC", stateName: "Quebec" },
      { stateCode: "AB", stateName: "Alberta" },
      { stateCode: "MB", stateName: "Manitoba" },
      { stateCode: "SK", stateName: "Saskatchewan" },
      { stateCode: "NS", stateName: "Nova Scotia" },
      { stateCode: "NB", stateName: "New Brunswick" },
    ],
  },
  BR: {
    countryCode: "BR",
    countryName: "Brazil",
    regions: [
      { stateCode: "SP", stateName: "Sao Paulo" },
      { stateCode: "RJ", stateName: "Rio de Janeiro" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "MG", stateName: "Minas Gerais" },
      { stateCode: "BA", stateName: "Bahia" },
      { stateCode: "PR", stateName: "Parana" },
      { stateCode: "RS", stateName: "Rio Grande do Sul" },
      { stateCode: "PE", stateName: "Pernambuco" },
      { stateCode: "DF", stateName: "Distrito Federal (Brasilia)" },
    ],
  },
  IN: {
    countryCode: "IN",
    countryName: "India",
    regions: [
      { stateCode: "MH", stateName: "Maharashtra" },
      { stateCode: "DL", stateName: "Delhi Core" },
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "KA", stateName: "Karnataka" },
      { stateCode: "TN", stateName: "Tamil Nadu" },
      { stateCode: "TS", stateName: "Telangana" },
      { stateCode: "GJ", stateName: "Gujarat" },
      { stateCode: "UP", stateName: "Uttar Pradesh" },
      { stateCode: "WB", stateName: "West Bengal" },
      { stateCode: "RJ", stateName: "Rajasthan" },
    ],
  },
  RW: {
    countryCode: "RW",
    countryName: "Rwanda",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "KGL", stateName: "Kigali City" },
      { stateCode: "EAST", stateName: "Eastern Province" },
      { stateCode: "WEST", stateName: "Western Province" },
      { stateCode: "NORTH", stateName: "Northern Province" },
      { stateCode: "SOUTH", stateName: "Southern Province" },
    ],
  },
  TZ: {
    countryCode: "TZ",
    countryName: "Tanzania",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "DAR", stateName: "Dar es Salaam Region" },
      { stateCode: "ARU", stateName: "Arusha Region" },
      { stateCode: "MWZ", stateName: "Mwanza Region" },
      { stateCode: "DOD", stateName: "Dodoma Region" },
      { stateCode: "KLM", stateName: "Kilimanjaro Region" },
      { stateCode: "ZNZ", stateName: "Zanzibar Region" },
    ],
  },
  UG: {
    countryCode: "UG",
    countryName: "Uganda",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "KLA", stateName: "Kampala District" },
      { stateCode: "ENT", stateName: "Wakiso / Entebbe" },
      { stateCode: "GUL", stateName: "Northern Region (Gulu)" },
      { stateCode: "MBR", stateName: "Western Region (Mbarara)" },
      { stateCode: "JIN", stateName: "Eastern Region (Jinja)" },
    ],
  },
  EG: {
    countryCode: "EG",
    countryName: "Egypt",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "CAI", stateName: "Cairo Governorate" },
      { stateCode: "ALX", stateName: "Alexandria Governorate" },
      { stateCode: "GZA", stateName: "Giza Governorate" },
      { stateCode: "DKH", stateName: "Dakahlia Governorate" },
      { stateCode: "LUX", stateName: "Luxor Governorate" },
    ],
  },
  MA: {
    countryCode: "MA",
    countryName: "Morocco",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "CAS", stateName: "Casablanca-Settat" },
      { stateCode: "RAB", stateName: "Rabat-Sale-Kenitra" },
      { stateCode: "MAR", stateName: "Marrakech-Safi" },
      { stateCode: "FES", stateName: "Fes-Meknes" },
      { stateCode: "TNG", stateName: "Tanger-Tetouan-Al Hoceima" },
    ],
  },
  FR: {
    countryCode: "FR",
    countryName: "France",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "IDF", stateName: "Ile-de-France" },
      { stateCode: "ARA", stateName: "Auvergne-Rhone-Alpes" },
      { stateCode: "PAC", stateName: "Provence-Alpes-Cote d'Azur" },
      { stateCode: "NAQ", stateName: "Nouvelle-Aquitaine" },
      { stateCode: "OCC", stateName: "Occitanie" },
      { stateCode: "BRE", stateName: "Brittany" },
    ],
  },
  ES: {
    countryCode: "ES",
    countryName: "Spain",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "MD", stateName: "Community of Madrid" },
      { stateCode: "CT", stateName: "Catalonia" },
      { stateCode: "AN", stateName: "Andalusia" },
      { stateCode: "VC", stateName: "Valencian Community" },
      { stateCode: "PV", stateName: "Basque Country" },
      { stateCode: "GA", stateName: "Galicia" },
    ],
  },
  IT: {
    countryCode: "IT",
    countryName: "Italy",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LOM", stateName: "Lombardy" },
      { stateCode: "LAZ", stateName: "Lazio" },
      { stateCode: "CAM", stateName: "Campania" },
      { stateCode: "PIE", stateName: "Piedmont" },
      { stateCode: "VEN", stateName: "Veneto" },
      { stateCode: "SIC", stateName: "Sicily" },
    ],
  },
  AE: {
    countryCode: "AE",
    countryName: "United Arab Emirates",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "DXB", stateName: "Dubai Emirate" },
      { stateCode: "AUH", stateName: "Abu Dhabi Emirate" },
      { stateCode: "SHJ", stateName: "Sharjah Emirate" },
      { stateCode: "AJM", stateName: "Ajman Emirate" },
      { stateCode: "RAK", stateName: "Ras Al Khaimah" },
    ],
  },
  JP: {
    countryCode: "JP",
    countryName: "Japan",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "TYO", stateName: "Tokyo Metropolis" },
      { stateCode: "OSA", stateName: "Osaka Prefecture" },
      { stateCode: "AIC", stateName: "Aichi Prefecture" },
      { stateCode: "KNG", stateName: "Kanagawa Prefecture" },
      { stateCode: "HKD", stateName: "Hokkaido Prefecture" },
      { stateCode: "FUK", stateName: "Fukuoka Prefecture" },
    ],
  },
  KR: {
    countryCode: "KR",
    countryName: "South Korea",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "SEL", stateName: "Seoul Special City" },
      { stateCode: "BUS", stateName: "Busan Metropolitan City" },
      { stateCode: "ICN", stateName: "Incheon Metropolitan City" },
      { stateCode: "GGD", stateName: "Gyeonggi Province" },
      { stateCode: "DG", stateName: "Daegu Metropolitan City" },
    ],
  },
  AU: {
    countryCode: "AU",
    countryName: "Australia",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "NSW", stateName: "New South Wales" },
      { stateCode: "VIC", stateName: "Victoria" },
      { stateCode: "QLD", stateName: "Queensland" },
      { stateCode: "WA", stateName: "Western Australia" },
      { stateCode: "SA", stateName: "South Australia" },
      { stateCode: "ACT", stateName: "Australian Capital Territory" },
    ],
  },
  MX: {
    countryCode: "MX",
    countryName: "Mexico",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "CMX", stateName: "Ciudad de Mexico" },
      { stateCode: "JAL", stateName: "Jalisco" },
      { stateCode: "NLE", stateName: "Nuevo Leon" },
      { stateCode: "MEX", stateName: "Estado de Mexico" },
      { stateCode: "YUC", stateName: "Yucatan" },
      { stateCode: "ROO", stateName: "Quintana Roo" },
    ],
  },
  AR: {
    countryCode: "AR",
    countryName: "Argentina",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BUE", stateName: "Buenos Aires" },
      { stateCode: "CBA", stateName: "Cordoba" },
      { stateCode: "SF", stateName: "Santa Fe" },
      { stateCode: "MZA", stateName: "Mendoza" },
      { stateCode: "SAL", stateName: "Salta" },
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
      "Content-Type, Authorization, X-Client-Timestamp, X-Telegram-Init-Data, X-Cron-Secret, X-Vault-Secret, X-Postback-Secret",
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

function normalizeAdNetwork(raw: unknown) {
  const clean = String(raw || "GIGAPUB").trim().toUpperCase();
  return ALLOWED_AD_NETWORKS.has(clean) ? clean : "GIGAPUB";
}

function isValidStarknetAddress(addr: string) {
  return /^0x[0-9a-f]{50,64}$/i.test(String(addr || "").trim());
}

function computeRewardSplit(estimatedPriceUsd: number) {
  const gross =
    Number.isFinite(estimatedPriceUsd) && estimatedPriceUsd > 0 ? estimatedPriceUsd : 0;
  const communityShare = Number((gross * COMMUNITY_SHARE_RATIO).toFixed(8));
  const houseShare = Number((gross * HOUSE_SHARE_RATIO).toFixed(8));
  return { gross, communityShare, houseShare };
}

function parseAdEventId(ymid: string) {
  const clean = String(ymid || "").trim();
  if (!clean) return { stageKey: "", pilotId: "" };
  const parts = clean.split("-");
  if (parts.length < 5 || parts[0] !== "CD") return { stageKey: "", pilotId: "" };
  const stageKey = parts[1] || "";
  const pilotId = parts.slice(2, parts.length - 2).join("-") || "";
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
    for (const [k, v] of Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b))) {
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
      if (!error && data) return data as Record<string, unknown>;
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
    String(body.initData || "") || String(req.headers.get("X-Telegram-Init-Data") || "");
  const tgUser = await verifyTelegramInitData(initData);
  const fallbackId = String(body.user_id || "").trim();
  const telegramId = tgUser?.id ? Number(tgUser.id) : null;
  const pilotUserId = telegramId ? `tg_${telegramId}` : fallbackId || "pilot_guest";
  const userRow = await getOrCreatePilotUser(pilotUserId);
  const today = getUtcDateStr();
  if (String(userRow.last_ad_date || "") !== today) {
    userRow.daily_ad_views = 0;
    userRow.last_ad_date = today;
  }
  if (telegramId) userRow.telegram_id = telegramId;
  if (tgUser?.username) userRow.username = tgUser.username;
  if (body.country_code) userRow.country_code = String(body.country_code).toUpperCase();
  if (body.state_code) userRow.state_code = String(body.state_code).toUpperCase();
  if (body.state_name) userRow.state_name = String(body.state_name);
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
      NATION_STATE_CATALOG[String(userRow.country_code || "NG")]?.countryName || "Nigeria",
    state_code: userRow.state_code || "GLOBAL",
    state_name: userRow.state_name || "National Corridor",
  });
}

async function handleAdPostback(req: Request) {
  const url = new URL(req.url);
  const query = url.searchParams;
  let body: Record<string, unknown> = {};
  if (req.method === "POST") {
    body = await req.json().catch(() => ({}));
  }
  const secret = String(
    query.get("secret") || body.secret || req.headers.get("X-Postback-Secret") || ""
  ).trim();
  if (AD_POSTBACK_SECRET && secret !== AD_POSTBACK_SECRET) {
    return jsonResponse(
      { success: false, verified: false, credited: false, error: "Invalid postback secret." },
      401
    );
  }
  const ymid = String(
    query.get("ymid") || body.ymid || query.get("click_id") || body.click_id || ""
  ).trim();
  const network = normalizeAdNetwork(
    query.get("network") || body.network || body.ad_network || "GIGAPUB"
  );
  const rewardEventType = String(
    query.get("reward_event_type") || body.reward_event_type || body.status || ""
  )
    .trim()
    .toLowerCase();
  const rawEstimated = Number(
    query.get("estimated_price") ?? body.estimated_price ?? query.get("payout") ?? body.payout ?? 0
  );
  const estimatedPrice = Number.isFinite(rawEstimated) && rawEstimated > 0 ? rawEstimated : 0;

  if (!ymid) {
    return jsonResponse(
      { success: false, verified: false, credited: false, error: "Missing ymid in postback." },
      400
    );
  }

  const record: Record<string, unknown> = {
    ymid,
    ad_network: network,
    reward_event_type: rewardEventType || "unvalued",
    estimated_price: estimatedPrice,
    received_at: new Date().toISOString(),
  };
  memoryStore.postbacks.set(ymid, record);
  if (supabase) {
    try {
      await supabase.from("cd_ad_postbacks").upsert(record, { onConflict: "ymid" });
    } catch (_) {}
  }

  if (rewardEventType !== "valued") {
    return jsonResponse({
      success: true,
      verified: false,
      credited: false,
      ymid,
      ad_network: network,
      reward_event_type: rewardEventType || "unvalued",
      message: "Postback recorded without credit because reward_event_type is not valued.",
    });
  }

  const parsed = parseAdEventId(ymid);
  const split = computeRewardSplit(estimatedPrice);
  if (parsed.pilotId) {
    const userRow = await getOrCreatePilotUser(parsed.pilotId);
    const prevWallet = Number(userRow.real_money_wallet || 0);
    const prevHouse = Number(userRow.house_share_usd || 0);
    userRow.real_money_wallet = Number((prevWallet + split.communityShare).toFixed(8));
    userRow.house_share_usd = Number((prevHouse + split.houseShare).toFixed(8));
    await savePilotUser(userRow);
  }

  return jsonResponse({
    success: true,
    verified: true,
    credited: split.communityShare > 0,
    ymid,
    ad_network: network,
    community_share: split.communityShare,
    house_share: split.houseShare,
  });
}

async function handleVerifyAdView(req: Request) {
  const payload = await req.json().catch(() => ({}));
  const eventId = String(payload.event_id || payload.ymid || "").trim();
  const rewardEventType = String(payload.reward_event_type || "").trim().toLowerCase();
  const isRevive = Boolean(payload.is_revive);
  const adType = String(payload.ad_type || "DAILY_REGIONAL").toUpperCase();
  const adNetwork = normalizeAdNetwork(payload.ad_network);
  const pilotUserId = String(payload.user_id || "pilot_guest").trim();

  if (!eventId) {
    return jsonResponse(
      { success: false, verified: false, credited: false, error: "Missing event_id / ymid." },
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
      ad_network: prev.ad_network || adNetwork,
      real_money_wallet: Number(u.real_money_wallet || 0),
      house_share: Number(prev.house_share || 0),
      daily_ad_views: Number(u.daily_ad_views || 0),
    });
  }

  const rawPrice = Number(payload.verified_revenue_usd ?? payload.estimated_price ?? 0);
  let postbackRecord = memoryStore.postbacks.get(eventId);
  if (!postbackRecord && supabase) {
    try {
      const { data } = await supabase
        .from("cd_ad_postbacks")
        .select("*")
        .eq("ymid", eventId)
        .maybeSingle();
      if (data) postbackRecord = data as Record<string, unknown>;
    } catch (_) {}
  }

  const postbackPrice =
    postbackRecord && String(postbackRecord.reward_event_type || "").toLowerCase() === "valued"
      ? Number(postbackRecord.estimated_price || 0)
      : 0;
  const effectiveGrossUsd =
    postbackPrice > 0 ? postbackPrice : Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0;
  const split = computeRewardSplit(effectiveGrossUsd);

  const userRow = await getOrCreatePilotUser(pilotUserId);
  const today = getUtcDateStr();
  if (String(userRow.last_ad_date || "") !== today) {
    userRow.daily_ad_views = 0;
    userRow.last_ad_date = today;
  }

  const currentDailyViews = Number(userRow.daily_ad_views || 0);
  if (!isRevive && adType === "DAILY_REGIONAL" && currentDailyViews >= DAILY_POOL_TICKET_CAP) {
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
    ad_network: adNetwork,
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
      await supabase.from("cd_ad_events").upsert(eventRecord, { onConflict: "event_id" });
    } catch (_) {}
  }

  return jsonResponse({
    success: true,
    verified: true,
    credited: shouldCreditUser,
    event_id: eventId,
    ad_network: adNetwork,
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
        error: "Invalid Starknet Mainnet address. Expected 0x followed by 50-64 hex chars.",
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
      { success: false, error: "Insufficient settled USD wallet balance." },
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
    if (path === "/api/v1/ads/postback" && (req.method === "GET" || req.method === "POST")) {
      return await handleAdPostback(req);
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
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ success: false, error: message }, 500);
  }
});

