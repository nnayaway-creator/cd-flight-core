// Server.ts (FIXED) - Deno Deploy Edge Backend for CD Flight Core
// Telegram Mini App + Starknet Mainnet (SN_MAIN). 70% community / 30% house.
// Zero-credit rule: nothing is credited unless the ad network's server postback says "valued" with a price > 0.
// All env variable names, URLs and RPC endpoints are unchanged from your original file.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const CRON_SECRET = Deno.env.get("CRON_SECRET") || "";
const HMAC_SERVER_SECRET = Deno.env.get("HMAC_SERVER_SECRET") || "";
const STARKNET_ADMIN_ACCOUNT_ADDRESS = Deno.env.get("STARKNET_ADMIN_ACCOUNT_ADDRESS") || "";
const STARKNET_ADMIN_PRIVATE_KEY = Deno.env.get("STARKNET_ADMIN_PRIVATE_KEY") || "";
const STARKNET_RPC_URL =
  Deno.env.get("STARKNET_RPC_URL") || "https://starknet-mainnet.public.blastapi.io/rpc/v0_7";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const TELEGRAM_BOT_TOKEN = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
const VAULT_ADMIN_SECRET = (Deno.env.get("VAULT_ADMIN_SECRET") || "").trim();
const MONETAG_POSTBACK_SECRET = Deno.env.get("MONETAG_POSTBACK_SECRET") || "";
const AD_POSTBACK_SECRET = Deno.env.get("AD_POSTBACK_SECRET") || MONETAG_POSTBACK_SECRET;

// ONE pay rule for EVERY network (GigaPub, OnClickA, Monetag): each finished rewarded ad is worth
// AD_ECPM_USD / 1000 dollars, split 70% player / 30% house by the database function.
// AD_ECPM_USD = what 1,000 ads pay you (default 1.00 = $0.001 per ad). Change it in Deno any time.
const AD_ECPM_USD = Number(Deno.env.get("AD_ECPM_USD") || 1) > 0 ? Number(Deno.env.get("AD_ECPM_USD") || 1) : 1;
const AD_RATE_USD = Number((AD_ECPM_USD / 1000).toFixed(8));
const MIN_CREDIT_GAP_MS = 25000; // minimum time between two credited ads for one pilot (anti-abuse)
const MAX_CREDITED_ADS_PER_DAY = Number(Deno.env.get("MAX_CREDITED_ADS_PER_DAY") || 40);
const DAILY_POOL_TICKET_CAP = 5;
const MIN_WITHDRAWAL_USD = 1.0;
const INITDATA_MAX_AGE_SEC = 24 * 60 * 60;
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

// ---------- Supabase (service role, server only) ----------
// Optional: if Supabase's old service key stops working, add your project's secret key as a secret named DB_SERVICE_KEY.
const DB_KEY = (Deno.env.get("DB_SERVICE_KEY") || "").trim() || SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  SUPABASE_URL && DB_KEY
    ? createClient(SUPABASE_URL, DB_KEY, { auth: { persistSession: false } })
    : null;

// ---------- helpers ----------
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
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}
function getUtcDateStr() {
  return new Date().toISOString().slice(0, 10);
}
function normalizeAdNetwork(raw: unknown) {
  const clean = String(raw || "MONETAG").trim().toUpperCase();
  return ALLOWED_AD_NETWORKS.has(clean) ? clean : "MONETAG";
}
function isValidStarknetAddress(addr: string) {
  return /^0x[0-9a-f]{50,64}$/i.test(String(addr || "").trim());
}
function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
// Constant-time string compare (for secrets)
function safeEqual(a: string, b: string) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  const n = Math.max(ea.length, eb.length);
  for (let i = 0; i < n; i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}
function getAdminToken(req: Request, body: Record<string, unknown> = {}) {
  const auth = req.headers.get("Authorization") || "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  return String(
    bearer || req.headers.get("X-Vault-Secret") || body.admin_secret || "",
  ).trim();
}
function isAdmin(token: string) {
  return Boolean(VAULT_ADMIN_SECRET) && safeEqual(token, VAULT_ADMIN_SECRET);
}

// ymid format built by the client: CD-<STAGE>-<pilotId>-<timestamp>-<nonce>
// pilotId is "tg_<telegramId>" for Telegram users.
function parseAdEventId(ymid: string) {
  const parts = String(ymid || "").trim().split("-");
  if (parts.length < 5 || parts[0] !== "CD") return { stage: "", pilotId: "", telegramId: 0 };
  const stage = (parts[1] || "").toUpperCase();
  const pilotId = parts.slice(2, parts.length - 2).join("-");
  const m = /^tg_(\d{3,15})$/.exec(pilotId);
  return { stage, pilotId, telegramId: m ? Number(m[1]) : 0 };
}

// ---------- Telegram identity (the ONE source of truth for who a user is) ----------
async function hmac(key: ArrayBuffer | Uint8Array, data: string) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
}
async function verifyTelegramInitDataDetailed(initData: string): Promise<{ user: any | null; reason: string }> {
  if (!initData) return { user: null, reason: "no_login_data_sent" };
  if (!TELEGRAM_BOT_TOKEN) return { user: null, reason: "TELEGRAM_BOT_TOKEN_not_set" };
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return { user: null, reason: "no_hash_in_login_data" };
    params.delete("hash");
    const checkString = Array.from(params.entries())
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");
    const secretKey = await hmac(new TextEncoder().encode("WebAppData"), TELEGRAM_BOT_TOKEN);
    const sig = await hmac(secretKey, checkString);
    const expected = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    if (!safeEqual(expected, hash.toLowerCase())) return { user: null, reason: "bad_signature_wrong_bot_token" };
    const authDate = Number(params.get("auth_date") || 0);
    if (!authDate || Date.now() / 1000 - authDate > INITDATA_MAX_AGE_SEC) return { user: null, reason: "login_expired_reopen_game" };
    const rawUser = params.get("user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    return user?.id ? { user, reason: "ok" } : { user: null, reason: "no_user_in_login_data" };
  } catch {
    return { user: null, reason: "login_check_crashed" };
  }
}
async function verifyTelegramInitData(initData: string) {
  return (await verifyTelegramInitDataDetailed(initData)).user;
}

type Pilot = Record<string, any>;

// Find or create the leaderboard row for a verified Telegram user (unique by telegram_id).
let lastPilotError = "";
async function getOrCreatePilot(tgUser: any, extra: Record<string, unknown> = {}): Promise<Pilot | null> {
  lastPilotError = "";
  if (!supabase || !tgUser?.id) return null;
  const telegramId = Number(tgUser.id);
  const { data: found, error: findErr } = await supabase.from("leaderboard").select("*").eq("telegram_id", telegramId).maybeSingle();
  if (findErr) lastPilotError = findErr.message;
  const username = tgUser.username
    ? `@${tgUser.username}`
    : [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() || `Pilot_${telegramId}`;
  if (found) {
    const patch: Record<string, unknown> = { ...extra, updated_at: new Date().toISOString() };
    const stored = `${username}#${telegramId}`.slice(0, 80);
    if (found.username !== stored) patch.username = stored;
    const upd = await supabase.from("leaderboard").update(patch).eq("user_id", found.user_id);
    if (upd.error) { lastPilotError = upd.error.message; console.error("[CD] leaderboard update failed:", upd.error.message); }
    return { ...found, ...patch };
  }
  const row = {
    telegram_id: telegramId,
    // username is NOT NULL + UNIQUE in your schema; add the id so two people can never collide
    username: `${username}#${telegramId}`.slice(0, 80),
    platform_origin: "TELEGRAM_TMA",
    ...extra,
  };
  const { data: inserted, error } = await supabase.from("leaderboard").insert(row).select("*").maybeSingle();
  if (inserted) return inserted;
  // race: another request created it first
  const { data: again } = await supabase.from("leaderboard").select("*").eq("telegram_id", telegramId).maybeSingle();
  if (!again) { lastPilotError = error?.message || lastPilotError || "unknown"; console.error("[CD] leaderboard insert failed:", lastPilotError); }
  return again || null;
}
async function authPilot(req: Request, body: Record<string, unknown> = {}) {
  const initData = String(body.initData || "") || String(req.headers.get("X-Telegram-Init-Data") || "");
  const { user: tgUser, reason } = await verifyTelegramInitDataDetailed(initData);
  if (!tgUser) return { tgUser: null, pilot: null, reason };
  const pilot = await getOrCreatePilot(tgUser);
  if (!pilot) return { tgUser, pilot: null, reason: ("database: " + lastPilotError).slice(0, 80) };
  return { tgUser, pilot, reason: "ok" };
}
async function ticketCounts(userId: string) {
  if (!supabase) return {};
  const reg = await supabase.from("regional_voucher_tickets").select("*", { count: "exact", head: true }).eq("user_id", userId).eq("status", "ACTIVE");
  const nat = await supabase.from("weekly_voucher_tickets").select("*", { count: "exact", head: true }).eq("user_id", userId).eq("status", "ACTIVE");
  return { regional_tickets_held: reg.count || 0, national_tickets_held: nat.count || 0 };
}
function pilotView(p: Pilot) {
  return {
    real_money_wallet: Number(p.real_money_wallet || 0),
    daily_ad_views: p.last_ad_local_date === getUtcDateStr() ? Number(p.daily_ad_views || 0) : 0,
    weekly_pool_vouchers: Number(p.weekly_pool_vouchers || 0),
  };
}

// ---------- routes ----------
async function handleLocationMeta(req: Request) {
  const cc = (new URL(req.url).searchParams.get("country") || "NG").toUpperCase();
  const entry = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.NG;
  return jsonResponse({ success: true, countryCode: entry.countryCode, countryName: entry.countryName, regions: entry.regions });
}

async function handleTelegramSync(req: Request) {
  const body = await req.json().catch(() => ({}));
  const initData = String(body.initData || "") || String(req.headers.get("X-Telegram-Init-Data") || "");
  const { user: tgUser, reason: loginReason } = await verifyTelegramInitDataDetailed(initData);
  if (!tgUser) {
    return jsonResponse({ success: false, error: `Telegram login required [${loginReason}]` }, 401);
  }
  const cc = String(body.country_code || "").toUpperCase();
  const sc = String(body.state_code || "").toUpperCase();
  const extra: Record<string, unknown> = {};
  if (cc && NATION_STATE_CATALOG[cc]) {
    extra.country_code = cc;
    extra.country_name = NATION_STATE_CATALOG[cc].countryName;
    const region = NATION_STATE_CATALOG[cc].regions.find((r) => r.stateCode === sc);
    if (region) {
      extra.state_code = region.stateCode;
      extra.state_name = region.stateName;
      extra.region_tier = region.stateCode === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${region.stateCode}`;
    }
  }
  const pilot = await getOrCreatePilot(tgUser, extra);
  if (!pilot) return jsonResponse({ success: false, error: `Could not load pilot profile [database: ${lastPilotError}]`.slice(0, 160) }, 500);
  const v = { ...pilotView(pilot), ...(await ticketCounts(pilot.user_id)) };
  return jsonResponse({
    success: true,
    user_id: `tg_${tgUser.id}`, // client keeps using the tg_ id inside ymid
    telegram_id: Number(tgUser.id),
    username: pilot.username ? String(pilot.username).replace(/#\d+$/, "") : null,
    ...v,
    starknet_wallet_address: pilot.starknet_wallet_address || null,
    country_code: pilot.country_code && pilot.country_code !== "XX" ? pilot.country_code : "NG",
    country_name: NATION_STATE_CATALOG[String(pilot.country_code)]?.countryName || "Nigeria",
    state_code: pilot.state_code || "GLOBAL",
    state_name: pilot.state_name || "National Corridor",
  });
}

// Core credit step: ONLY called from a verified "valued" postback. Idempotent on ymid.
async function creditValuedAd(ymid: string, network: string, price: number) {
  if (!supabase) return { ok: false, error: "database_unavailable" };
  const { stage, telegramId } = parseAdEventId(ymid);
  if (!telegramId) return { ok: false, error: "ymid_has_no_telegram_pilot" };
  const { data: pilot } = await supabase.from("leaderboard").select("*").eq("telegram_id", telegramId).maybeSingle();
  if (!pilot) return { ok: false, error: "pilot_not_found" };
  const isRevive = stage.startsWith("REVIVE");
  const poolType = stage.startsWith("WEEKLY") ? "SUNDAY_WEEKLY" : "DAILY_REGIONAL";
  const { data, error } = await supabase.rpc("record_verified_ad_impression", {
    p_event_id: ymid,
    p_user_id: pilot.user_id,
    p_ad_network: network,
    p_pool_type: poolType,
    p_revenue_usd: price,
    p_country_code: pilot.country_code && pilot.country_code !== "XX" ? pilot.country_code : null,
    p_country_name: pilot.country_name || null,
    p_state_code: pilot.state_code || null,
    p_state_name: pilot.state_name || null,
    p_local_date: getUtcDateStr(),
    p_voucher_code: null,
    p_daily_quota_cap: DAILY_POOL_TICKET_CAP,
    p_is_revive: isRevive,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, result: data };
}

// Optional network postback. Same rule as everything else: a "valued" postback credits the SAME fixed rate.
// Idempotent on ymid, so it can never double-pay an ad that verify-view already credited.
async function handleAdPostback(req: Request) {
  const query = new URL(req.url).searchParams;
  const body: Record<string, unknown> = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const secret = String(query.get("secret") || body.secret || req.headers.get("X-Postback-Secret") || "").trim();
  if (!AD_POSTBACK_SECRET || !safeEqual(secret, AD_POSTBACK_SECRET)) {
    return jsonResponse({ success: false, verified: false, credited: false, error: "Invalid postback secret." }, 401);
  }
  const ymid = String(query.get("ymid") || body.ymid || query.get("click_id") || body.click_id || "").trim();
  if (!ymid) return jsonResponse({ success: false, error: "Missing ymid in postback." }, 400);
  const network = normalizeAdNetwork(query.get("network") || body.network || body.ad_network || "MONETAG");
  const rewardEventType = String(query.get("reward_event_type") || body.reward_event_type || body.status || "").trim().toLowerCase();
  if (rewardEventType !== "valued") {
    return jsonResponse({ success: true, verified: false, credited: false, ymid, message: "Recorded without credit (not valued)." });
  }
  const res = await creditValuedAd(ymid, network, AD_RATE_USD);
  if (!res.ok) {
    console.error("[CD] postback credit failed:", ymid, res.error);
    return jsonResponse({ success: false, verified: true, credited: false, ymid, error: res.error }, 500);
  }
  return jsonResponse({ success: true, verified: true, credited: true, ymid, ad_network: network });
}

// The app calls this when ANY network reports a finished ad. Same rule for all networks.
async function handleVerifyAdView(req: Request) {
  const payload = await req.json().catch(() => ({}));
  const { pilot, reason } = await authPilot(req, payload);
  if (!pilot || !supabase) return jsonResponse({ success: false, verified: false, credited: false, error: `Telegram login required [${reason}]` }, 401);
  const eventId = String(payload.event_id || payload.ymid || "").trim();
  if (!eventId) return jsonResponse({ success: false, verified: false, credited: false, error: "Missing event_id / ymid." }, 400);
  const parsed = parseAdEventId(eventId);
  if (parsed.telegramId !== Number(pilot.telegram_id)) {
    return jsonResponse({ success: false, verified: false, credited: false, error: "Event does not belong to this pilot." }, 403);
  }
  const network = normalizeAdNetwork(payload.ad_network);
  const gross = AD_RATE_USD;
  const reply = async (credited: boolean, extra: Record<string, unknown> = {}) => {
    const { data: fresh } = await supabase!.from("leaderboard").select("*").eq("user_id", pilot.user_id).maybeSingle();
    return jsonResponse({
      success: true, verified: true, credited, event_id: eventId, ad_network: network,
      community_share: Number((gross * 0.7).toFixed(8)), house_share: Number((gross * 0.3).toFixed(8)),
      ...pilotView(fresh || pilot), ...(await ticketCounts(pilot.user_id)), ...extra,
    });
  };

  // already credited (by an earlier call or by the network postback)? just report it
  const { data: already } = await supabase.from("processed_ad_events").select("event_id").eq("event_id", eventId).maybeSingle();
  if (already) return await reply(true, { duplicate: true });

  // anti-abuse limits (same for every network)
  const { data: last } = await supabase.from("processed_ad_events").select("created_at")
    .eq("user_id", pilot.user_id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (last && Date.now() - new Date(last.created_at).getTime() < MIN_CREDIT_GAP_MS) {
    return jsonResponse({ success: false, verified: false, credited: false, error: "Too many ads too quickly. Zero credit applied." }, 429);
  }
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await supabase.from("processed_ad_events").select("*", { count: "exact", head: true })
    .eq("user_id", pilot.user_id).gte("created_at", since);
  if ((count || 0) >= MAX_CREDITED_ADS_PER_DAY) {
    return jsonResponse({ success: false, verified: true, credited: false, error: "Daily ad credit limit reached." }, 429);
  }

  const res = await creditValuedAd(eventId, network, gross);
  if (!res.ok) {
    console.error("[CD] credit failed:", eventId, res.error);
    return jsonResponse({ success: false, verified: false, credited: false, error: res.error || "Credit failed." }, 500);
  }
  return await reply(true);
}

async function handleBindStarknetWallet(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { pilot, reason } = await authPilot(req, body);
  if (!pilot || !supabase) return jsonResponse({ success: false, error: `Telegram login required [${reason}]` }, 401);
  const addr = String(body.starknet_address || "").trim().toLowerCase();
  if (!isValidStarknetAddress(addr)) {
    return jsonResponse({ success: false, error: "Invalid Starknet Mainnet address. Expected 0x followed by 50-64 hex chars." }, 400);
  }
  const { error } = await supabase.from("leaderboard").update({ starknet_wallet_address: addr, updated_at: new Date().toISOString() }).eq("user_id", pilot.user_id);
  if (error) return jsonResponse({ success: false, error: error.message }, 500);
  return jsonResponse({ success: true, user_id: `tg_${pilot.telegram_id}`, starknet_address: addr, network: "SN_MAIN", message: "Starknet Mainnet wallet bound." });
}

async function handleFinanceWithdraw(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { pilot, reason } = await authPilot(req, body);
  if (!pilot || !supabase) return jsonResponse({ success: false, error: `Telegram login required [${reason}]` }, 401);
  const amount = Number(body.amount || 0);
  const tokenSymbol = body.tokenSymbol === "STRK" ? "STRK" : "USDC";
  const walletAddr = String(body.starknet_address || "").trim().toLowerCase();
  if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL_USD) {
    return jsonResponse({ success: false, error: `Minimum Starknet Mainnet withdrawal is $${MIN_WITHDRAWAL_USD.toFixed(2)}.` }, 400);
  }
  if (!isValidStarknetAddress(walletAddr)) {
    return jsonResponse({ success: false, error: "Valid Starknet Mainnet (SN_MAIN) 0x wallet address is required." }, 400);
  }
  const txRef = `SN_MAIN_${Date.now().toString(36).toUpperCase()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  // atomic: deduct balance + write ledger row in one DB transaction (see schema_fixes.sql)
  const { data, error } = await supabase.rpc("request_starknet_withdrawal", {
    p_user_id: pilot.user_id, p_amount: amount, p_token: tokenSymbol, p_address: walletAddr, p_tx_ref: txRef,
  });
  if (error) {
    const msg = /insufficient/i.test(error.message) ? "Insufficient settled USD wallet balance." : error.message;
    return jsonResponse({ success: false, error: msg }, 400);
  }
  return jsonResponse({
    success: true, tx_reference: txRef, network: "SN_MAIN", token_symbol: tokenSymbol, amount,
    starknet_address: walletAddr, remaining_balance: Number(data?.remaining_balance ?? 0),
    status: "QUEUED", rpc_configured: Boolean(STARKNET_RPC_URL),
    admin_account_configured: Boolean(STARKNET_ADMIN_ACCOUNT_ADDRESS), admin_signer_configured: Boolean(STARKNET_ADMIN_PRIVATE_KEY),
  });
}

// ---------- admin vault (these routes did not exist in the old file) ----------
async function handleAdminVerify(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!VAULT_ADMIN_SECRET) return jsonResponse({ success: false, error: "VAULT_ADMIN_SECRET is not set on the server." }, 500);
  if (!isAdmin(getAdminToken(req, body))) return jsonResponse({ success: false, error: "Clearance verification signature invalid." }, 401);
  return jsonResponse({ success: true });
}
async function handleGrantKpis(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAdmin(getAdminToken(req, body))) return jsonResponse({ success: false, error: "Unauthorized." }, 401);
  if (!supabase) return jsonResponse({ success: false, error: "Database not configured." }, 500);
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const count = async (q: any) => (await q).count || 0;
  const [total, bound, dau, adEvents, winsCount, countries, recent, settled] = await Promise.all([
    count(supabase.from("leaderboard").select("*", { count: "exact", head: true }).not("telegram_id", "is", null)),
    count(supabase.from("leaderboard").select("*", { count: "exact", head: true }).not("starknet_wallet_address", "is", null)),
    count(supabase.from("leaderboard").select("*", { count: "exact", head: true }).gte("updated_at", since)),
    count(supabase.from("processed_ad_events").select("*", { count: "exact", head: true })),
    count(supabase.from("community_epoch_winners").select("*", { count: "exact", head: true })),
    supabase.from("leaderboard").select("country_code").not("telegram_id", "is", null).limit(50000),
    supabase.from("community_epoch_winners").select("epoch_type, region_tier, payout_usd, settled_at").order("settled_at", { ascending: false }).limit(6),
    supabase.from("payout_audit_ledger").select("payout_amount").eq("status", "SETTLED_SUCCESS"),
  ]);
  const by: Record<string, number> = {};
  for (const r of (countries.data || []) as any[]) {
    const c = String(r.country_code || "XX").toUpperCase();
    by[c] = (by[c] || 0) + 1;
  }
  return jsonResponse({
    success: true, total_users: total, bound_starknet_wallets: bound, dau_24h: dau,
    country_breakdown: Object.entries(by).map(([country_code, count]) => ({ country_code, count })),
    ad_events: adEvents, epoch_wins: winsCount, recent_wins: recent.data || [],
    settled_total: ((settled.data || []) as any[]).reduce((s, r) => s + Number(r.payout_amount || 0), 0),
  });
}
async function handleAdminAudit(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAdmin(getAdminToken(req, body))) return jsonResponse({ success: false, error: "Unauthorized." }, 401);
  if (!supabase) return jsonResponse({ success: false, error: "Database not configured." }, 500);
  const { data, error } = await supabase.from("payout_audit_ledger")
    .select("payout_id, bank_account, payout_amount, payout_gateway, status, tx_reference, created_at")
    .order("created_at", { ascending: false }).limit(20);
  if (error) return jsonResponse({ success: false, error: error.message }, 500);
  return jsonResponse({ success: true, payouts: data || [] });
}
async function handleExecuteDraw(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAdmin(getAdminToken(req, body))) return jsonResponse({ success: false, error: "Unauthorized." }, 401);
  if (!supabase) return jsonResponse({ success: false, error: "Database not configured." }, 500);
  const { data, error } = await supabase.rpc("execute_community_reward_epoch", { p_force_weekly: Boolean(body.p_force_weekly) });
  if (error) return jsonResponse({ success: false, error: error.message }, 500);
  return jsonResponse({ success: true, result: data });
}

async function handleHealth(_req: Request) {
  const out: Record<string, unknown> = {
    success: true,
    telegram_token_set: Boolean(TELEGRAM_BOT_TOKEN),
    telegram_token_looks_valid: /^\d{6,12}:[A-Za-z0-9_-]{30,}$/.test(TELEGRAM_BOT_TOKEN),
    telegram_bot_id: TELEGRAM_BOT_TOKEN.split(":")[0] || null,
    telegram_token_length: TELEGRAM_BOT_TOKEN.length,
    vault_secret_set: Boolean(VAULT_ADMIN_SECRET),
    database_url_set: Boolean(SUPABASE_URL),
    database_key_set: Boolean(DB_KEY),
    ad_rate_usd_per_ad: AD_RATE_USD,
  };
  if (!supabase) {
    out.database_ok = false;
    out.database_error = "no database client (SUPABASE_URL or key missing)";
    return jsonResponse(out);
  }
  const lb = await supabase.from("leaderboard").select("*", { count: "exact", head: true });
  out.database_ok = !lb.error;
  out.database_error = lb.error ? lb.error.message : null;
  out.leaderboard_rows = lb.count ?? null;
  const tr = await supabase.from("leaderboard").select("user_id").eq("user_id", "00000000-0000-0000-0000-000000000000").maybeSingle();
  out.treasury_row_exists = Boolean(tr.data);
  const ev = await supabase.from("processed_ad_events").select("*", { count: "exact", head: true });
  out.credited_ad_events = ev.count ?? null;
  return jsonResponse(out);
}

async function handleCronTick(req: Request) {
  const url = new URL(req.url);
  const provided = String(req.headers.get("X-Cron-Secret") || url.searchParams.get("secret") || "").trim();
  if (CRON_SECRET && !safeEqual(provided, CRON_SECRET)) return jsonResponse({ success: false, error: "Unauthorized cron tick." }, 401);
  return jsonResponse({
    success: true, cron_secret_configured: Boolean(CRON_SECRET), hmac_secret_configured: Boolean(HMAC_SERVER_SECRET),
    vault_secret_configured: Boolean(VAULT_ADMIN_SECRET), telegram_token_configured: Boolean(TELEGRAM_BOT_TOKEN),
    database_configured: Boolean(supabase), utc_date: getUtcDateStr(),
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });
  const path = new URL(req.url).pathname;
  const m = req.method;
  try {
    if (path === "/api/v1/meta/location-data" && m === "GET") return await handleLocationMeta(req);
    if (path === "/api/v1/auth/telegram-sync" && m === "POST") return await handleTelegramSync(req);
    if (path === "/api/v1/ads/postback" && (m === "GET" || m === "POST")) return await handleAdPostback(req);
    if (path === "/api/v1/ads/verify-view" && m === "POST") return await handleVerifyAdView(req);
    if (path === "/api/v1/auth/bind-starknet-wallet" && m === "POST") return await handleBindStarknetWallet(req);
    if (path === "/api/v1/finance/withdraw" && m === "POST") return await handleFinanceWithdraw(req);
    if (path === "/api/v1/admin/verify-vault" && m === "POST") return await handleAdminVerify(req);
    if (path === "/api/v1/admin/grant-kpis" && m === "POST") return await handleGrantKpis(req);
    if (path === "/api/v1/admin/audit" && m === "POST") return await handleAdminAudit(req);
    if (path === "/api/v1/cron/execute-draw" && m === "POST") return await handleExecuteDraw(req);
    if (path === "/api/v1/health" && m === "GET") return await handleHealth(req);
    if (path === "/api/v1/cron/tick" && (m === "GET" || m === "POST")) return await handleCronTick(req);
    return jsonResponse({ service: "CD Flight Core Edge API", network: "SN_MAIN", status: "ok", timestamp: new Date().toISOString() });
  } catch (err) {
    return jsonResponse({ success: false, error: err instanceof Error ? err.message : "Internal server error" }, 500);
  }
});
