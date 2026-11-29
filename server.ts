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
const VAULT_ADMIN_SECRET = Deno.env.get("VAULT_ADMIN_SECRET") || "";
const CRON_SECRET = Deno.env.get("CRON_SECRET") || "";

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

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp, X-Telegram-Init-Data",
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
  NG: {
    countryCode: "NG",
    countryName: "Nigeria",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AB", stateName: "Abia State" },
      { stateCode: "AD", stateName: "Adamawa State" },
      { stateCode: "AK", stateName: "Akwa Ibom State" },
      { stateCode: "AN", stateName: "Anambra State" },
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
      { stateCode: "FC", stateName: "Abuja FCT" },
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
      { stateCode: "GLOBAL", stateName: "Global / General" },
      { stateCode: "AL", stateName: "Alabama" },
      { stateCode: "AK", stateName: "Alaska" },
      { stateCode: "AZ", stateName: "Arizona" },
      { stateCode: "AR", stateName: "Arkansas" },
      { stateCode: "CA", stateName: "California" },
      { stateCode: "CO", stateName: "Colorado" },
      { stateCode: "CT", stateName: "Connecticut" },
      { stateCode: "DE", stateName: "Delaware" },
      { stateCode: "DC", stateName: "District of Columbia" },
      { stateCode: "FL", stateName: "Florida" },
      { stateCode: "GA", stateName: "Georgia" },
      { stateCode: "HI", stateName: "Hawaii" },
      { stateCode: "ID", stateName: "Idaho" },
      { stateCode: "IL", stateName: "Illinois" },
      { stateCode: "IN", stateName: "Indiana" },
      { stateCode: "IA", stateName: "Iowa" },
      { stateCode: "KS", stateName: "Kansas" },
      { stateCode: "KY", stateName: "Kentucky" },
      { stateCode: "LA", stateName: "Louisiana" },
      { stateCode: "ME", stateName: "Maine" },
      { stateCode: "MD", stateName: "Maryland" },
      { stateCode: "MA", stateName: "Massachusetts" },
      { stateCode: "MI", stateName: "Michigan" },
      { stateCode: "MN", stateName: "Minnesota" },
      { stateCode: "MS", stateName: "Mississippi" },
      { stateCode: "MO", stateName: "Missouri" },
      { stateCode: "MT", stateName: "Montana" },
      { stateCode: "NE", stateName: "Nebraska" },
      { stateCode: "NV", stateName: "Nevada" },
      { stateCode: "NH", stateName: "New Hampshire" },
      { stateCode: "NJ", stateName: "New Jersey" },
      { stateCode: "NM", stateName: "New Mexico" },
      { stateCode: "NY", stateName: "New York" },
      { stateCode: "NC", stateName: "North Carolina" },
      { stateCode: "ND", stateName: "North Dakota" },
      { stateCode: "OH", stateName: "Ohio" },
      { stateCode: "OK", stateName: "Oklahoma" },
      { stateCode: "OR", stateName: "Oregon" },
      { stateCode: "PA", stateName: "Pennsylvania" },
      { stateCode: "RI", stateName: "Rhode Island" },
      { stateCode: "SC", stateName: "South Carolina" },
      { stateCode: "SD", stateName: "South Dakota" },
      { stateCode: "TN", stateName: "Tennessee" },
      { stateCode: "TX", stateName: "Texas" },
      { stateCode: "UT", stateName: "Utah" },
      { stateCode: "VT", stateName: "Vermont" },
      { stateCode: "VA", stateName: "Virginia" },
      { stateCode: "WA", stateName: "Washington" },
      { stateCode: "WV", stateName: "West Virginia" },
      { stateCode: "WI", stateName: "Wisconsin" },
      { stateCode: "WY", stateName: "Wyoming" },
    ],
  },
  GH: {
    countryCode: "GH",
    countryName: "Ghana",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AA", stateName: "Greater Accra Region" },
      { stateCode: "AH", stateName: "Ashanti Region" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "30", stateName: "Nairobi County" },
      { stateCode: "21", stateName: "Mombasa County" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "GP", stateName: "Gauteng Province" },
      { stateCode: "WC", stateName: "Western Cape Province" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "LND", stateName: "London Core" },
      { stateCode: "MAN", stateName: "Greater Manchester" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "BE", stateName: "Berlin" },
      { stateCode: "BY", stateName: "Bavaria" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "ON", stateName: "Ontario" },
      { stateCode: "BC", stateName: "British Columbia" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "SP", stateName: "Sao Paulo" },
      { stateCode: "RJ", stateName: "Rio de Janeiro" },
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
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "MH", stateName: "Maharashtra" },
      { stateCode: "DL", stateName: "Delhi Core" },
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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}

function normalizeRegionId(countryCode: string, stateCode: string): string {
  const cc = (countryCode || "US").trim().toUpperCase().slice(0, 5) || "US";
  const sc =
    (stateCode || "GLOBAL")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "") || "GLOBAL";
  return sc === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${sc}`;
}

function resolveJurisdiction(
  rawCountry?: string | null,
  rawStateCode?: string | null,
  rawStateName?: string | null,
) {
  const cc =
    String(rawCountry || "US")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 5) || "US";
  const entry = JURISDICTION_MAP[cc];
  const countryName = entry?.countryName || cc;
  const sc =
    String(rawStateCode || "GLOBAL")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "") || "GLOBAL";
  const matched = entry?.regions.find((r) => r.stateCode === sc);
  const stateName =
    String(rawStateName || "").trim() ||
    matched?.stateName ||
    (sc === "GLOBAL" ? "National Corridor" : sc);
  const regionId = normalizeRegionId(cc, sc);
  const regions = entry?.regions || [
    { stateCode: "GLOBAL", stateName: "National Corridor" },
    ...(sc !== "GLOBAL" ? [{ stateCode: sc, stateName }] : []),
  ];
  return {
    countryCode: cc,
    countryName,
    stateCode: sc,
    stateName,
    regionId,
    regions,
  };
}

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
      [parsedUser.first_name, parsedUser.last_name]
        .filter(Boolean)
        .join("_") ||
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

function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function isAdminAuthorized(req: Request): boolean {
  const authHeader = req.headers.get("Authorization") || "";
  const bearerToken = authHeader.replace(/^Bearer\s+/i, "").trim();
  return Boolean(
    bearerToken &&
      ((VAULT_ADMIN_SECRET && bearerToken === VAULT_ADMIN_SECRET) ||
        (CRON_SECRET && bearerToken === CRON_SECRET)),
  );
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  try {
    // 60-second replay protection check on POST requests (excluding /cron/)
    if (req.method === "POST" && !path.includes("/cron/")) {
      const clientTimestampStr = req.headers.get("X-Client-Timestamp");
      if (!clientTimestampStr) {
        return jsonResponse(
          {
            error:
              "Security Lock Active: Missing execution verification timestamp header.",
          },
          400,
        );
      }
      const clientTimestamp = Number(clientTimestampStr);
      const serverTimestamp = Date.now();
      if (
        !Number.isFinite(clientTimestamp) ||
        Math.abs(serverTimestamp - clientTimestamp) > 60000
      ) {
        return jsonResponse(
          {
            error:
              "Security Lock Active: Request timestamp skew exceeds 60-second tolerance.",
          },
          400,
        );
      }
    }

    // 1. WEB3 STATE / REGION METADATA ENDPOINT
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const jur = resolveJurisdiction(
        url.searchParams.get("country"),
        url.searchParams.get("state"),
      );
      return jsonResponse({
        success: true,
        network: "SN_MAIN",
        countryCode: jur.countryCode,
        countryName: jur.countryName,
        regions: jur.regions,
        availableCountries: Object.values(JURISDICTION_MAP).map((c) => ({
          countryCode: c.countryCode,
          countryName: c.countryName,
        })),
      });
    }

    // 2. TELEGRAM MINI APP SILENT AUTHENTICATION SYNC (WEB3 ONLY)
    if (path === "/api/v1/auth/telegram-sync" && req.method === "POST") {
      const body = await req.json();
      const initData = String(body?.initData || "");
      const referredByToken = body?.referred_by_token;
      const jur = resolveJurisdiction(
        body?.country_code,
        body?.state_code,
        body?.state_name,
      );

      if (!initData) {
        return jsonResponse(
          { error: "Missing native Telegram initData telemetry." },
          400,
        );
      }

      const verified = await verifyTelegramInitData(initData);
      if (!verified.valid || !verified.user?.id) {
        return jsonResponse(
          {
            error:
              "Identity intercept: Cryptographic Telegram initData verification failed.",
          },
          401,
        );
      }

      const telegramId = verified.user.id;
      const username = verified.user.username || `TG_Pilot_${telegramId}`;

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
        return jsonResponse(
          {
            error:
              "Flight clearance permanently revoked by central database integrity rules.",
          },
          403,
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
              country_code: jur.countryCode,
              country_name: jur.countryName,
              state_code: jur.stateCode,
              state_name: jur.stateName,
              region_tier: jur.regionId,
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
                real_money_wallet:
                  Number(referrer.real_money_wallet || 0) + 0.002,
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

      return jsonResponse({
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
        country_code: pilot.country_code || jur.countryCode,
        country_name: pilot.country_name || jur.countryName,
        state_code: pilot.state_code || jur.stateCode,
        state_name: pilot.state_name || jur.stateName,
        region_id: pilot.region_tier || jur.regionId,
        origin: "WEB3_STARKNET",
      });
    }

    // 3. BIND USER SELF-CUSTODIAL STARKNET WALLET (ARGENT / BRAAVOS / OKX)
    if (path === "/api/v1/auth/bind-starknet-wallet" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.user?.id) {
        return jsonResponse(
          { error: "Access Denied: Invalid Telegram session signature." },
          401,
        );
      }

      const body = await req.json();
      const userId = String(body?.user_id || "").trim();
      const cleanAddr = String(body?.starknet_address || "")
        .trim()
        .toLowerCase();
      const starknetRegex = /^0x[0-9a-f]{50,64}$/;

      if (!userId || !starknetRegex.test(cleanAddr)) {
        return jsonResponse(
          {
            error:
              "Invalid Starknet address. Must start with 0x followed by 50-64 hex characters.",
          },
          400,
        );
      }

      const { data: pilot, error: pilotError } = await supabase
        .from("leaderboard")
        .select("user_id, is_blacklisted")
        .eq("user_id", userId)
        .eq("telegram_id", verified.user.id)
        .maybeSingle();

      if (pilotError || !pilot || pilot.is_blacklisted) {
        return jsonResponse(
          { error: "Access Denied: Pilot profile verification failed." },
          403,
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
        return jsonResponse(
          { error: `Database wallet sync failed: ${updateError.message}` },
          500,
        );
      }

      return jsonResponse({
        success: true,
        network: "SN_MAIN",
        starknet_wallet_address: cleanAddr,
        message:
          "Starknet wallet bound successfully! Ready for Starknet Mainnet settlement.",
      });
    }

    // 4. VERIFY & RECORD REWARDED AD IMPRESSION (POOL + REVIVE + 30/70 SPLIT)
    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      const body = await req.json();
      const userId = String(body?.user_id || "").trim();
      const adType = String(body?.ad_type || "DAILY_REGIONAL")
        .trim()
        .toUpperCase();
      const isRevive = Boolean(body?.is_revive);
      const adNetwork = String(body?.ad_network || "ADSGRAM")
        .trim()
        .toUpperCase();
      const jur = resolveJurisdiction(
        body?.country_code,
        body?.state_code,
        body?.state_name,
      );
      const localDate = String(body?.local_date || getUtcDateKey()).trim();
      const eventId =
        String(body?.event_id || "").trim() ||
        `AD-${userId}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
      const grossRevenueUsd = Math.max(
        0.0001,
        Number(body?.gross_revenue_usd ?? 0.002) || 0.002,
      );

      if (!userId) {
        return jsonResponse({ error: "Missing pilot user_id." }, 400);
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
        return jsonResponse(
          {
            error:
              "Security Lock Active: Valid Telegram Mini App session required.",
          },
          401,
        );
      }

      const { data: pilot, error: pilotErr } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, is_blacklisted, daily_ad_views, last_ad_local_date, real_money_wallet, current_energy",
        )
        .eq("user_id", userId)
        .eq("telegram_id", verifiedTg.user.id)
        .maybeSingle();

      if (pilotErr || !pilot || pilot.is_blacklisted) {
        return jsonResponse(
          {
            error:
              "Pilot profile unlinked or account permanently blacklisted.",
          },
          403,
        );
      }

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
          p_revenue_usd: grossRevenueUsd,
          p_country_code: jur.countryCode,
          p_country_name: jur.countryName,
          p_state_code: jur.stateCode,
          p_state_name: jur.stateName,
          p_local_date: localDate,
          p_voucher_code: null,
          p_daily_quota_cap: 5,
          p_is_revive: isRevive,
        },
      );

      if (rpcError) {
        throw new Error(`Ad impression RPC failed: ${rpcError.message}`);
      }

      return jsonResponse({
        success: true,
        event_id: eventId,
        region_id: jur.regionId,
        is_revive: isRevive,
        rpc: rpcResult,
        player_revive_credit: Number(rpcResult?.player_revive_credit || 0),
        treasury_share: Number(rpcResult?.treasury_share || 0),
        state_pool_added: Number(rpcResult?.state_pool_added || 0),
        nation_pool_added: Number(rpcResult?.nation_pool_added || 0),
        real_money_wallet: Number(
          rpcResult?.real_money_wallet ?? pilot.real_money_wallet ?? 0,
        ),
        daily_ad_views: Number(
          rpcResult?.daily_ad_views ?? pilot.daily_ad_views ?? 0,
        ),
      });
    }

    // 5. STARKNET MAINNET (SN_MAIN) SETTLEMENT & PAYOUT AUDIT LEDGER
    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      const telegramInitData = req.headers.get("X-Telegram-Init-Data") || "";
      const verified = await verifyTelegramInitData(telegramInitData);
      if (!verified.valid || !verified.user?.id) {
        return jsonResponse(
          {
            error:
              "Access Denied: Invalid Telegram session signature for Starknet settlement.",
          },
          401,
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
        return jsonResponse(
          {
            error:
              "Minimum Starknet Mainnet settlement threshold is $1.00 USD equivalent (1.00+).",
          },
          400,
        );
      }

      const { data: user, error: userError } = await supabase
        .from("leaderboard")
        .select(
          "user_id, telegram_id, real_money_wallet, is_blacklisted, starknet_wallet_address, username",
        )
        .eq("user_id", userId)
        .eq("telegram_id", verified.user.id)
        .maybeSingle();

      if (userError || !user || user.is_blacklisted) {
        return jsonResponse(
          {
            error:
              "Account ineligible, suspended, or not found in central registry.",
          },
          403,
        );
      }

      const boundAddr = String(user.starknet_wallet_address || "")
        .trim()
        .toLowerCase();
      const recipientAddress = targetAddr || boundAddr;
      const starknetRegex = /^0x[0-9a-f]{50,64}$/;

      if (!recipientAddress || !starknetRegex.test(recipientAddress)) {
        return jsonResponse(
          {
            error:
              "Settlement Refused: Valid Starknet Mainnet wallet address required.",
          },
          400,
        );
      }

      if (boundAddr && recipientAddress !== boundAddr) {
        return jsonResponse(
          {
            error:
              "Access Denied: Target address does not match bound Starknet wallet.",
          },
          403,
        );
      }

      const currentWallet = Number(user.real_money_wallet || 0);
      if (currentWallet < 1.0 || amount > currentWallet) {
        return jsonResponse(
          {
            error:
              "Insufficient wallet balance or below $1.00 minimum settlement threshold.",
          },
          400,
        );
      }

      if (!STARKNET_ADMIN_PRIVATE_KEY || !STARKNET_ADMIN_ACCOUNT_ADDRESS) {
        return jsonResponse(
          {
            error:
              "Edge Configuration Lock: Starknet Mainnet signer credentials not configured.",
          },
          500,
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
        return jsonResponse(
          {
            error:
              "Concurrent transaction conflict or balance protection block triggered.",
          },
          409,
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

        return jsonResponse({
          success: true,
          network: "SN_MAIN",
          tokenSymbol,
          remaining_balance: newWalletBalance,
          gateway_routed: gatewayLabel,
          tx_reference: finalTxHash,
          reference: finalTxHash,
        });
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

        return jsonResponse(
          {
            error: `Starknet settlement reverted and wallet restored: ${errMsg}`,
            restored_balance: currentWallet,
          },
          500,
        );
      }
    }

    // 6. OPERATOR VAULT CLEARANCE VERIFICATION
    if (path === "/api/v1/admin/verify-vault" && req.method === "POST") {
      const body = await req.json();
      const adminSecret = String(body?.admin_secret || "");

      if (
        !VAULT_ADMIN_SECRET ||
        !adminSecret ||
        adminSecret !== VAULT_ADMIN_SECRET
      ) {
        await supabase.from("security_incident_logs").insert([
          {
            incident_type: "UNAUTHORIZED_VAULT_ACCESS_ATTEMPT",
            payload_snapshot: JSON.stringify({ path, timestamp: Date.now() }),
          },
        ]);
        return jsonResponse(
          { error: "Access Denied: Invalid Vault Admin Secret." },
          401,
        );
      }

      return jsonResponse({
        success: true,
        network: "SN_MAIN",
        treasury_id: HOUSE_TREASURY_ID,
        message: "Vault clearance verified.",
      });
    }

    // 7. GRANT KPIS ENDPOINT FOR OPERATOR VAULT
    if (path === "/api/v1/admin/grant-kpis" && req.method === "POST") {
      if (!isAdminAuthorized(req)) {
        return jsonResponse(
          { error: "Unauthorized: Valid Vault Admin Secret required." },
          401,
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
        const cc = String(p.country_code || "US").toUpperCase();
        countryCounts.set(cc, (countryCounts.get(cc) || 0) + 1);
      }

      const countryBreakdown = Array.from(countryCounts.entries())
        .map(([country_code, count]) => ({ country_code, count }))
        .sort((a, b) => b.count - a.count);

      return jsonResponse({
        success: true,
        network: "SN_MAIN",
        total_users: totalUsers,
        bound_starknet_wallets: boundWallets,
        dau_24h: dau24h,
        country_breakdown: countryBreakdown,
      });
    }

    // 8. COMMUNITY REWARD EPOCH EXECUTION (CALLS execute_community_reward_epoch)
    if (
      path === "/api/v1/cron/execute-draw" &&
      (req.method === "POST" || req.method === "GET")
    ) {
      if (!isAdminAuthorized(req)) {
        const authHeader = req.headers.get("Authorization") || "";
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
        return jsonResponse(
          {
            error:
              "Unauthorized: Valid CRON_SECRET or VAULT_ADMIN_SECRET Bearer token required.",
          },
          401,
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
        return jsonResponse(
          { error: `Community reward epoch RPC failed: ${rpcError.message}` },
          500,
        );
      }

      return jsonResponse({
        success: true,
        network: "SN_MAIN",
        result: epochResult,
      });
    }

    return jsonResponse({ error: `Route not found: ${path}` }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: `Edge Gateway Fault: ${message}` }, 500);
  }
});
