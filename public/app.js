/*
CD FLIGHT CORE - TELEGRAM MINI APP & STARKNET MAINNET (SN_MAIN) ENGINE * 300 Stages (30,000 Pts/Stage) + Endless Mode Beyond Stage 300
* Ad Waterfall Order:
1. GigaPub (Primary: id=9489, placement "main", window.showGiga)
2. OnClickA (Fallback #1: Spot ID 6156331, https://js.onclckvd.com/in-stream-ad-admanager/tma.js, window.initCdTma)
3. Monetag (Final Fallback: Zone 12268390, https://libtl.com/sdk.js, show_12268390)
* Straight 70% User/Community / 30% House Engagement Reward Pool
* Strict Zero-Credit Rule & Neutral Failure Message ("No reward was given.")
*/
const BACKEND_SUPABASE_URL = "https://uywlwejnkjurmwlmlkbm.supabase.co/functions/v1/smooth-task";
const BACKEND_DENO_URL = "https://cd-flight-core.nnayaway-creator.deno.net";
// The order the game tries to reach the money program. The first one that answers is used.
// Now: Deno first, Supabase is the fallback if Deno does not answer.
// Supabase first?  Change to:  ["supabase", "deno"]      Supabase only?  Change to:  ["supabase"]
const BACKEND_PRIORITY = ["deno", "supabase"];
const BACKEND_URL_BY_NAME = { supabase: BACKEND_SUPABASE_URL, deno: BACKEND_DENO_URL };
// The game talks to the money program (Supabase Edge Function "smooth-task", or Deno if you choose it below).
let BACKEND_EDGE_URL = BACKEND_URL_BY_NAME[BACKEND_PRIORITY[0]] || BACKEND_SUPABASE_URL;
let BACKEND_SOURCE = BACKEND_PRIORITY[0] || "supabase";
let BACKEND_NOTES = [];
async function pickBackendUrl() {
 BACKEND_NOTES = [];
 const candidates = BACKEND_PRIORITY.filter((n) => BACKEND_URL_BY_NAME[n]).map((n) => ({ url: BACKEND_URL_BY_NAME[n], source: n }));
 for (const c of candidates) {
  try {
   const controller = new AbortController();
   const timer = setTimeout(() => controller.abort(), 6000);
   const r = await fetch(`${c.url}/api/v1/meta/location-data?country=NG`, { signal: controller.signal, cache: "no-store" });
   clearTimeout(timer);
   const text = await r.text();
   let j = null;
   try { j = JSON.parse(text); } catch (_) {}
   if (r.ok && j && j.success && j.countryCode) {
    BACKEND_EDGE_URL = c.url;
    BACKEND_SOURCE = c.source;
    BACKEND_NOTES.push(`${c.source}: working`);
    if (window.CDEngine) window.CDEngine.backendUrl = c.url;
    return true;
   }
   if (j) {
    BACKEND_NOTES.push(`${c.source}: answered ${r.status} ${String(j.error || "").slice(0, 40)}`);
   } else {
    BACKEND_NOTES.push(`${c.source}: HTTP ${r.status} ${/<html|<!doctype/i.test(text) ? "web page, not the API" : "not the API"}`);
   }
  } catch (_) {
   BACKEND_NOTES.push(`${c.source}: blocked or unreachable`);
  }
 }
 return false;
}
const SUPABASE_URL = "https://uywlwejnkjurmwlmlkbm.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5d2x3ZWpua2p1cm13bG1sa2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NTcxMTEsImV4cCI6MjEwODMzMzExMX0.vDNLM-MufxaMBnd7-XwmDmlV27OSBj4tdGffEU7AzZI";
const STARKNET_NETWORK_ID = "SN_MAIN";
const MIN_WITHDRAWAL_USD = 1.0;
const DAILY_POOL_TICKET_CAP = 5;
const STAGE_CYCLE_POINTS = 30000;
const TOTAL_CAMPAIGN_STAGES = 300;
const BASE_ROSTER_COUNT = 30;
const COMMUNITY_SHARE_RATIO = 0.7;
const HOUSE_SHARE_RATIO = 0.3;
const STAGE_DIFFICULTY_SCALE = 0.5;
const NO_REWARD_MESSAGE = "No reward was given.";
const GIGAPUB_CONFIG = {
 enabled: true,
 projectId: "9489",
 placementId: "main",
 scriptUrl: "https://ad.gigapub.tech/script?id=9489",
 sdkFn: "showGiga",
 waitTimeoutMs: 6000,
 adTimeoutMs: 45000,
};
const ONCLICKA_CONFIG = {
 enabled: true,
 spotId: "475050",
 scriptUrl: "https://js.onclckvd.com/in-stream-ad-admanager/tma.js",
 initFn: "initCdTma",
 waitTimeoutMs: 6000,
 adTimeoutMs: 45000,
};
const MONETAG_CONFIG = {
 enabled: true,
 zoneId: "12268390",
 sdkFn: "show_12268390",
 scriptUrl: "https://libtl.com/sdk.js",
 waitTimeoutMs: 6000,
 adTimeoutSec: 45,
};
const NATION_STATE_CATALOG = {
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
const BASE_30_ENEMY_PROFILES = [
 { escortName: "Ion Dart", vanguardName: "Relay Skiff", rgb: [56, 189, 248], escortHull:
"DART", vanguardHull: "SKIFF", fireMode: "SINGLE" },
 { escortName: "Slag Striker", vanguardName: "Cinder Pod", rgb: [34, 211, 238], escortHull: "WEDGE", vanguardHull: "POD", fireMode: "SINGLE" },
 { escortName: "Gyre Interceptor", vanguardName: "Drift Spinner", rgb: [129, 140, 248],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Helios Seeker", vanguardName: "Flare Drone", rgb: [245, 158, 11], escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
 { escortName: "Miasma Raider", vanguardName: "Rift Stalker", rgb: [251, 113, 133], escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Citadel Sentinel", vanguardName: "Aegis Probe", rgb: [239, 68, 68], escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
 { escortName: "Cryo Lancer", vanguardName: "Rime Wasp", rgb: [52, 211, 153], escortHull: "DART", vanguardHull: "POD", fireMode: "SINGLE" },
 { escortName: "Shroud Wraith", vanguardName: "Mirage Node", rgb: [167, 139, 250],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Magma Crusher", vanguardName: "Pyro Hopper", rgb: [249, 115, 22],
escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
 { escortName: "Umbra Reaver", vanguardName: "Corona Drone", rgb: [236, 72, 153],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
 { escortName: "Nether Corsair", vanguardName: "Abyss Skiff", rgb: [20, 184, 166], escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "AIM" },
 { escortName: "Cipher Enforcer", vanguardName: "ZK Seeker", rgb: [220, 38, 38], escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
 { escortName: "Aether Strider", vanguardName: "Flux Wasp", rgb: [96, 165, 250], escortHull: "DART", vanguardHull: "POD", fireMode: "AIM" },
 { escortName: "Astral Vindicator", vanguardName: "Starlight Core", rgb: [192, 132, 252],
escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
 { escortName: "Titan Vanguard", vanguardName: "Forge Drone", rgb: [250, 204, 21],
escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
 { escortName: "Singularity Hawk", vanguardName: "Eventide Orb", rgb: [251, 146, 60],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Omega Praetorian", vanguardName: "Apex Skiff", rgb: [244, 63, 94], escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
 { escortName: "Sovereign Guard", vanguardName: "Imperial Drone", rgb: [185, 28, 28],
escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
 { escortName: "Pulse Strider", vanguardName: "Arc Skiff", rgb: [14, 165, 233], escortHull:
"DART", vanguardHull: "SKIFF", fireMode: "AIM" },
 { escortName: "Cinder Warden", vanguardName: "Ember Pod", rgb: [234, 88, 12], escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
 { escortName: "Vector Phantom", vanguardName: "Phase Spinner", rgb: [139, 92, 246],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Solaris Hunter", vanguardName: "Prism Drone", rgb: [234, 179, 8], escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
 { escortName: "Obsidian Stalker", vanguardName: "Basalt Skiff", rgb: [100, 116, 139],
escortHull: "DART", vanguardHull: "SKIFF", fireMode: "AIM" },
 { escortName: "Valence Enforcer", vanguardName: "Node Sentinel", rgb: [16, 185, 129],
escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
 { escortName: "Quasar Striker", vanguardName: "Beam Wasp", rgb: [59, 130, 246], escortHull: "DART", vanguardHull: "POD", fireMode: "AIM" },
 { escortName: "Nebula Corsair", vanguardName: "Dust Skiff", rgb: [217, 70, 239], escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
 { escortName: "Boreal Lancer", vanguardName: "Glacier Drone", rgb: [45, 212, 191],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Tectonic Breaker", vanguardName: "Rift Crusher", rgb: [225, 29, 72],
escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
 { escortName: "Horizon Seeker", vanguardName: "Rim Spinner", rgb: [245, 158, 11],
escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
 { escortName: "Apex Sovereign", vanguardName: "Crown Dreadnought", rgb: [220, 38, 38], escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
];
const BASE_30_BOSS_PROFILES = [
 { name: "ORBITAL SCOUT", isMajor: false, baseHp: 320, rgb: [56, 189, 248] },
 { name: "ASTEROID WARDEN", isMajor: false, baseHp: 410, rgb: [34, 211, 238] },
 { name: "VORTEX INTERCEPTOR", isMajor: false, baseHp: 510, rgb: [129, 140, 248] },
 { name: "SOLAR CORVETTE", isMajor: false, baseHp: 620, rgb: [245, 158, 11] },
 { name: "NEBULA DREADNOUGHT", isMajor: false, baseHp: 740, rgb: [251, 113, 133] },
 { name: "MAJOR BOSS: STARK CITADEL", isMajor: true, baseHp: 1450, rgb: [239, 68, 68] }, { name: "KRYPTON FRIGATE", isMajor: false, baseHp: 870, rgb: [52, 211, 153] },
 { name: "PHANTOM CARRIER", isMajor: false, baseHp: 1010, rgb: [167, 139, 250] },
 { name: "PLASMA BASTION", isMajor: false, baseHp: 1160, rgb: [249, 115, 22] },
 { name: "ECLIPSE DESTROYER", isMajor: false, baseHp: 1320, rgb: [236, 72, 153] },
 { name: "VOID HARBINGER", isMajor: false, baseHp: 1490, rgb: [20, 184, 166] },
 { name: "MAJOR BOSS: ZERO-KNOWLEDGE LEVIATHAN", isMajor: true, baseHp: 2550, rgb: [220, 38, 38] },
 { name: "CHRONO VALKYRIE", isMajor: false, baseHp: 1670, rgb: [96, 165, 250] },
 { name: "ASTRAL JUGGERNAUT", isMajor: false, baseHp: 1860, rgb: [192, 132, 252] },
 { name: "HYPERION COLOSSUS", isMajor: false, baseHp: 2060, rgb: [250, 204, 21] },
 { name: "SINGULARITY SERAPH", isMajor: false, baseHp: 2270, rgb: [251, 146, 60] },
 { name: "OMEGA ARCHON", isMajor: false, baseHp: 2490, rgb: [244, 63, 94] },
 { name: "MAJOR BOSS: SOVEREIGN OVERLORD", isMajor: true, baseHp: 3750, rgb: [185, 28, 28] },
 { name: "PULSAR COMMANDER", isMajor: false, baseHp: 2720, rgb: [14, 165, 233] },
 { name: "PYROCLAST TITAN", isMajor: false, baseHp: 2960, rgb: [234, 88, 12] },
 { name: "PHASE SPECTER", isMajor: false, baseHp: 3210, rgb: [139, 92, 246] },
 { name: "HELIOS MONOLITH", isMajor: false, baseHp: 3470, rgb: [234, 179, 8] },
 { name: "BASALT BEHEMOTH", isMajor: false, baseHp: 3740, rgb: [100, 116, 139] },
 { name: "MAJOR BOSS: STARKNET CORE GUARDIAN", isMajor: true, baseHp: 5200, rgb: [16, 185, 129] },
 { name: "QUASAR ARBITER", isMajor: false, baseHp: 4020, rgb: [59, 130, 246] },
 { name: "NEBULA REAPER", isMajor: false, baseHp: 4310, rgb: [217, 70, 239] },
 { name: "BOREAL WARDEN", isMajor: false, baseHp: 4610, rgb: [45, 212, 191] },
 { name: "TECTONIC COLOSSUS", isMajor: false, baseHp: 4920, rgb: [225, 29, 72] },
 { name: "HORIZON PARAGON", isMajor: false, baseHp: 5240, rgb: [245, 158, 11] },
 { name: "MAJOR BOSS: COLLECTIVE APEX", isMajor: true, baseHp: 7100, rgb: [220, 38, 38] },
];
function formatDebugTag(err, fallback = "caught_error") {
 const raw = err?.message || err?.code || err || fallback;
 return String(raw).replace(/\s+/g, "_").slice(0, 90);
}
function darkenRgbString(rgbArr, cycleIndex) {
 const shadeFactor = Math.max(0.45, 1 - Math.min(cycleIndex, 9) * 0.055);
 const r = Math.max(20, Math.round(rgbArr[0] * shadeFactor));
 const g = Math.max(20, Math.round(rgbArr[1] * shadeFactor));
 const b = Math.max(20, Math.round(rgbArr[2] * shadeFactor));
 return `rgb(${r}, ${g}, ${b})`;
}
function buildStageProfile(stageNum) {
 const s = Math.max(1, stageNum);
 const cycleIndex = Math.floor((s - 1) / BASE_ROSTER_COUNT);
 const slotIndex = (s - 1) % BASE_ROSTER_COUNT;
 const baseEnemy = BASE_30_ENEMY_PROFILES[slotIndex];
 const baseBoss = BASE_30_BOSS_PROFILES[slotIndex];
 const tierSuffix = cycleIndex === 0 ? "" : `T${cycleIndex + 1}`;
 const isMajor = Boolean(baseBoss.isMajor || s % 6 === 0);
 const rawEscalation = (s - 1) * 0.16 + cycleIndex * 0.4;
 const hpScale = 1 + rawEscalation * STAGE_DIFFICULTY_SCALE;
 return {
  stage: s,
  cycleIndex,
  escortName: `${baseEnemy.escortName}${tierSuffix}`,
  vanguardName: `${baseEnemy.vanguardName}${tierSuffix}`,
  color: darkenRgbString(baseEnemy.rgb, cycleIndex),
  escortHull: baseEnemy.escortHull,
  vanguardHull: baseEnemy.vanguardHull,
  fireMode: baseEnemy.fireMode,
  bossName: `${baseBoss.name}${tierSuffix}`,
  isMajor,
  bossHp: Math.max(100, Math.round(baseBoss.baseHp * hpScale)),
  bossColor: darkenRgbString(baseBoss.rgb, cycleIndex),
 };
}
const STAGE_300_PROFILES = Array.from({ length: TOTAL_CAMPAIGN_STAGES }, (_, idx) =>
 buildStageProfile(idx + 1)
);
function getProfileForStage(stageNum) {
 const s = Math.max(1, stageNum);
 if (s <= TOTAL_CAMPAIGN_STAGES) return STAGE_300_PROFILES[s - 1];
 return buildStageProfile(s);
}
class RetroAudioSynth {
 constructor() {
  this.ctx = null;
 }
 init() {
  if (!this.ctx) {
   const AudioCtx = window.AudioContext || window.webkitAudioContext;
   if (AudioCtx) this.ctx = new AudioCtx();
  }
  if (this.ctx && this.ctx.state === "suspended") {
   this.ctx.resume().catch(() => {});
  }
 }
 playLaser() {
  this.init();
  if (!this.ctx) return;
  try {
   const osc = this.ctx.createOscillator();
   const gain = this.ctx.createGain();
   osc.type = "sawtooth";
   osc.frequency.setValueAtTime(840, this.ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.09);
   gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
   gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.09);
   osc.connect(gain);
   gain.connect(this.ctx.destination);
   osc.start();
   osc.stop(this.ctx.currentTime + 0.09);
  } catch (_) {}
 }
 playBlast() {
  this.init();
  if (!this.ctx) return;
  try {
   const osc = this.ctx.createOscillator();
   const gain = this.ctx.createGain();
   osc.type = "triangle";
   osc.frequency.setValueAtTime(170, this.ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(42, this.ctx.currentTime + 0.18);
   gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
   gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
   osc.connect(gain);
   gain.connect(this.ctx.destination);
   osc.start();
   osc.stop(this.ctx.currentTime + 0.18);
  } catch (_) {}
 }
 playPowerup() {
  this.init();
  if (!this.ctx) return;
  try {
   const osc = this.ctx.createOscillator();
   const gain = this.ctx.createGain();
   osc.type = "sine";
   osc.frequency.setValueAtTime(300, this.ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(920, this.ctx.currentTime + 0.18);
   gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
   gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
   osc.connect(gain);
   gain.connect(this.ctx.destination);
   osc.start();
   osc.stop(this.ctx.currentTime + 0.18);
  } catch (_) {}
 }
 playCrash() {
  this.init();
  if (!this.ctx) return;
  try {
   const osc = this.ctx.createOscillator();
   const gain = this.ctx.createGain();
   osc.type = "sawtooth";
   osc.frequency.setValueAtTime(190, this.ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(24, this.ctx.currentTime + 0.45);
   gain.gain.setValueAtTime(0.32, this.ctx.currentTime);
   gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);
   osc.connect(gain);
   gain.connect(this.ctx.destination);
   osc.start();
   osc.stop(this.ctx.currentTime + 0.45);
  } catch (_) {}
 }
}
window.audioSynth = new RetroAudioSynth();
let userTelegramId = null;
let userStarknetWalletAddress = null;
let activeAdRequestInFlight = false;
let onclickaShowFn = null;
let monetagPreloadedKey = "";
function getUtcDateStr() {
 return new Date().toISOString().slice(0, 10);
}
function getStageThresholdScore(stageNum) {
 return Math.max(1, stageNum) * STAGE_CYCLE_POINTS;
}
function getBasePlayerHpForStage(stageNum) {
 const s = Math.max(1, stageNum);
 const cappedStage = Math.min(s, TOTAL_CAMPAIGN_STAGES);
 const extraBeyond300 = Math.max(0, s - TOTAL_CAMPAIGN_STAGES);
 return 120 + (cappedStage - 1) * 8 + extraBeyond300 * 150;
}
function getMaxPlayerHp(stageNum, hullLevel = 1) {
 return getBasePlayerHpForStage(stageNum) + Math.max(0, hullLevel - 1) * 25;
}
function getTelegramInitDataString() {
 try {
  const tg = window.Telegram?.WebApp;
  if (tg?.initData) {
   try { sessionStorage.setItem("cd_tg_initdata", tg.initData); } catch (_) {}
   return tg.initData;
  }
  const hash = String(window.location.hash || "").replace(/^#/, "");
  if (hash) {
   const fromHash = new URLSearchParams(hash).get("tgWebAppData");
   if (fromHash) {
    try { sessionStorage.setItem("cd_tg_initdata", fromHash); } catch (_) {}
    return fromHash;
   }
  }
  const sdkSaved = sessionStorage.getItem("__telegram__initParams");
  if (sdkSaved) {
   const parsed = JSON.parse(sdkSaved);
   if (parsed?.tgWebAppData) return String(parsed.tgWebAppData);
  }
  return sessionStorage.getItem("cd_tg_initdata") || "";
 } catch (_) {
  return "";
 }
}
function waitForTelegramInitData(maxMs = 3000) {
 return new Promise((resolve) => {
  const started = Date.now();
  const tick = () => {
   if (getTelegramInitDataString()) return resolve(true);
   if (Date.now() - started >= maxMs) return resolve(false);
   setTimeout(tick, 200);
  };
  tick();
 });
}
async function refreshDiagLine() {
 const el = document.getElementById("cd-diag-line");
 if (!el) return;
 const dataLen = getTelegramInitDataString().length;
 let server = "offline";
 try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  const r = await fetch(`${BACKEND_EDGE_URL}/api/v1/meta/location-data?country=NG`, { signal: controller.signal, cache: "no-store" });
  clearTimeout(timer);
  const j = await r.json().catch(() => null);
  server = r.ok && j && j.success ? `online (${BACKEND_SOURCE})` : "offline";
 } catch (_) {
  server = "offline";
 }
 el.innerText = `Telegram: ${window.Telegram?.WebApp ? "ok" : "missing"} | Login data: ${dataLen ? "yes" : "none"} | Server: ${server}`
  + `\nLogin check: ${window.CD_LOGIN_NOTE || (dataLen ? "not finished" : "no login data from Telegram")}`
  + (server.startsWith("online") || !BACKEND_NOTES.length ? "" : `\n${BACKEND_NOTES.join(" | ")}`);
}
function getTelegramWebAppUser() {
 const tg = window.Telegram?.WebApp;
 if (tg && typeof tg.ready === "function" && !tg._cdReadyCalled) {
  try {
   tg.ready();
   if (typeof tg.expand === "function") tg.expand();
   tg._cdReadyCalled = true;
  } catch (_) {}
 }
 if (tg?.initDataUnsafe?.user?.id) {
  return tg.initDataUnsafe.user;
 }
 const rawInit = getTelegramInitDataString();
 if (rawInit) {
  try {
   const params = new URLSearchParams(rawInit);
   const userStr = params.get("user");
   if (userStr) return JSON.parse(userStr);
  } catch (_) {}
 }
 return null;
}
function syncTelegramPilotWelcome() {
 const tgUser = getTelegramWebAppUser();
 if (!tgUser?.id) {
  console.warn("[CD Debug] No Telegram user in WebApp context", {
   hasWebApp: Boolean(window.Telegram?.WebApp),
   hasInitData: Boolean(getTelegramInitDataString()),
   unsafeUserId: window.Telegram?.WebApp?.initDataUnsafe?.user?.id || null,
  });
 }
 if (tgUser?.id && window.CDEngine?.user) {
  window.CDEngine.user.telegramId = tgUser.id;
  userTelegramId = tgUser.id;
  const handle = tgUser.username ? `@${tgUser.username}` : "";
  const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim();
  const derivedName = handle || fullName || `Pilot_${tgUser.id}`;
  const displayLabel = handle
   ? `${handle} • ID:${tgUser.id}`
   : fullName
   ? `${fullName} • ID:${tgUser.id}`
   : `Pilot • ID:${tgUser.id}`;
  window.CDEngine.user.username = derivedName;
  window.CDEngine.user.displayLabel = displayLabel;
  window.CDEngine.user.id = `tg_${tgUser.id}`;
  localStorage.setItem("cd_pilot_session_id", `tg_${tgUser.id}`);
 } else if (window.CDEngine?.user) {
  const idPart = window.CDEngine.user.id ? ` • ID:${window.CDEngine.user.id}` : " • ID:--"; window.CDEngine.user.displayLabel = `${window.CDEngine.user.username || "Pilot"}${idPart}`;
 }
 const label = window.CDEngine?.user?.displayLabel || "Pilot • ID:--";
 const topIdentityChip = document.getElementById("hud-top-tg-identity");
 if (topIdentityChip) topIdentityChip.innerText = label;
 const welcomeEl = document.getElementById("pilot-welcome-tag");
 if (welcomeEl) {
  welcomeEl.innerText = tgUser?.id
   ? `WELCOME BACK, ${label}`
   : "GUEST MODE: open the game from the bot's menu button to earn and save progress";
 }
 const pilotBadge = document.getElementById("hud-pilot-badge");
 if (pilotBadge) pilotBadge.innerText = label;
}
function ensurePilotSessionId() {
 if (!window.CDEngine?.user) return "pilot_guest";
 const tgUser = getTelegramWebAppUser();
 if (tgUser?.id) {
  window.CDEngine.user.id = `tg_${tgUser.id}`;
  localStorage.setItem("cd_pilot_session_id", `tg_${tgUser.id}`);
  syncTelegramPilotWelcome();
  return window.CDEngine.user.id;
 }
 if (!window.CDEngine.user.id) {
  let localPilot = localStorage.getItem("cd_pilot_session_id");
  if (!localPilot) {
   localPilot = `pilot_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`; localStorage.setItem("cd_pilot_session_id", localPilot);
  }
  window.CDEngine.user.id = localPilot;
  syncTelegramPilotWelcome();
 }
 return window.CDEngine.user.id;
}
function ensureSdkScriptLoaded(scriptUrl, attrSelector, maxWaitMs = 2500) {
 return new Promise((resolve) => {
  if (!scriptUrl) return resolve(false);
  const existing = attrSelector ? document.querySelector(attrSelector) : null;
  if (existing && existing.dataset.loaded === "true") return resolve(true);
  let settled = false;
  const finish = (ok) => {
   if (settled) return;
   settled = true;
   clearTimeout(timer);
   resolve(ok);
  };
  const timer = setTimeout(() => finish(Boolean(existing)), maxWaitMs);
  if (existing) {
   existing.addEventListener(
    "load",
    () => {
     existing.dataset.loaded = "true";
     finish(true);
    },
    { once: true }
   );
   existing.addEventListener("error", () => finish(false), { once: true });
   return;
  }
  const s = document.createElement("script");
  s.src = scriptUrl;
  s.async = true;
  s.onload = () => {
   s.dataset.loaded = "true";
   finish(true);
  };
  s.onerror = () => finish(false);
  document.head.appendChild(s);
 });
}
async function waitForGlobalFn(fnName, maxWaitMs = 2500) {
 if (typeof window[fnName] === "function") return window[fnName];
 const started = Date.now();
 while (Date.now() - started < maxWaitMs) {
  await new Promise((resolve) => setTimeout(resolve, 120));
  if (typeof window[fnName] === "function") return window[fnName];
 }
 return null;
}
function withTimeout(promise, ms, label) {
 return Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)), ]);
}
function buildAdEventId(stageKey, pilotId = "guest") {
 const cleanPilot = String(pilotId || "guest").replace(/[^a-zA-Z0-9_]/g, "");
 const nonce =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
   ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
   : Math.random().toString(36).slice(2, 14);
 return `CD-${stageKey}-${cleanPilot}-${Date.now()}-${nonce}`;
}
function buildAdRequestVar(stageKey, pilotId, placementTag) {
 return `${stageKey}:${placementTag}:${pilotId || "anon"}:${Date.now()}`;
}
async function preloadMonetagRewardedAd(stageKey = "POOL", pilotId = "") {
 if (!MONETAG_CONFIG.enabled) return "";
 const id = pilotId || ensurePilotSessionId();
 monetagPreloadedKey = buildAdEventId(stageKey, id);
 await ensureSdkScriptLoaded(
  MONETAG_CONFIG.scriptUrl,
  `script[data-zone="${MONETAG_CONFIG.zoneId}"]`,
  MONETAG_CONFIG.waitTimeoutMs
 );
 await waitForGlobalFn(MONETAG_CONFIG.sdkFn, MONETAG_CONFIG.waitTimeoutMs); return monetagPreloadedKey;
}
// 1. Primary Ad Network: GigaPub (id=9489)
async function playGigaPubRewardedAd(stageKey, pilotId = "") {
 const freshEventId = buildAdEventId(stageKey, pilotId);
 const requestVar = buildAdRequestVar(stageKey, pilotId, GIGAPUB_CONFIG.projectId);
 if (!GIGAPUB_CONFIG.enabled || !GIGAPUB_CONFIG.projectId) {
  return { played: false, network: "GIGAPUB", zoneId: GIGAPUB_CONFIG.projectId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "disabled",
estimated_revenue_usd: 0 };
 }
 await ensureSdkScriptLoaded(GIGAPUB_CONFIG.scriptUrl, "#gigapub-tma-sdk",
GIGAPUB_CONFIG.waitTimeoutMs);
 const gigaFn = await waitForGlobalFn(GIGAPUB_CONFIG.sdkFn,
GIGAPUB_CONFIG.waitTimeoutMs);
 if (typeof gigaFn !== "function") {
  return { played: false, network: "GIGAPUB", zoneId: GIGAPUB_CONFIG.projectId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "unavailable",
estimated_revenue_usd: 0 };
 }
 try {
  const gigaResult = await withTimeout(
   Promise.resolve(gigaFn(GIGAPUB_CONFIG.placementId)),
   GIGAPUB_CONFIG.adTimeoutMs,
   "GigaPub"
  );
  const rawEventType =
   gigaResult && typeof gigaResult === "object"
    ? String(gigaResult.reward_event_type || gigaResult.status || "").toLowerCase()
    : "";
  if (["closed", "skipped", "error", "unvalued", "non_valued", "failed",
"cancelled"].includes(rawEventType)) {
   return { played: false, network: "GIGAPUB", zoneId: GIGAPUB_CONFIG.projectId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: rawEventType || "unvalued", estimated_revenue_usd: 0 };
  }
  const rawPrice = Number(gigaResult?.estimated_price ?? gigaResult?.revenue_usd ??
gigaResult?.reward_amount ?? 0);
  const estimatedRevenueUsd = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0; return {
   played: true,
   network: "GIGAPUB",
   zoneId: GIGAPUB_CONFIG.projectId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: "valued",
   estimated_revenue_usd: estimatedRevenueUsd,
  };
 } catch (err) {
  return {
   played: false,
   network: "GIGAPUB",
   zoneId: GIGAPUB_CONFIG.projectId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: `err:${formatDebugTag(err, "gigapub_error")}`,
   estimated_revenue_usd: 0,
  };
 }
}
// 3. Fallback #2: OnClickA TMA (Spot ID 6156331)
async function playOnClickARewardedAd(stageKey, pilotId = "") {
 const freshEventId = buildAdEventId(stageKey, pilotId);
 const requestVar = buildAdRequestVar(stageKey, pilotId, ONCLICKA_CONFIG.spotId ||
"ONCLICKA");
 if (!ONCLICKA_CONFIG.enabled || !ONCLICKA_CONFIG.spotId) {
  return { played: false, network: "ONCLICKA", zoneId: ONCLICKA_CONFIG.spotId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "unconfigured",
estimated_revenue_usd: 0 };
 }
 await ensureSdkScriptLoaded(ONCLICKA_CONFIG.scriptUrl, "#onclicka-tma-sdk",
ONCLICKA_CONFIG.waitTimeoutMs);
 try {
  if (typeof onclickaShowFn !== "function") {
   if (typeof window.show === "function") {
    onclickaShowFn = window.show;
   } else {
    const initFn = await waitForGlobalFn(ONCLICKA_CONFIG.initFn,
ONCLICKA_CONFIG.waitTimeoutMs);
    if (typeof initFn === "function") {
     const maybeShow = await withTimeout(
      Promise.resolve(initFn({ id: Number(ONCLICKA_CONFIG.spotId) })),
      ONCLICKA_CONFIG.waitTimeoutMs,
      "OnClickA init"
     );
     onclickaShowFn = typeof maybeShow === "function" ? maybeShow : window.show;
    }
   }
  }
  if (typeof onclickaShowFn !== "function") {
   return { played: false, network: "ONCLICKA", zoneId: ONCLICKA_CONFIG.spotId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "unavailable",
estimated_revenue_usd: 0 };
  }
  const res = await withTimeout(
   Promise.resolve(onclickaShowFn()),
   ONCLICKA_CONFIG.adTimeoutMs,
   "OnClickA"
  );
  const rawEventType =
   res && typeof res === "object"
    ? String(res.reward_event_type || res.status || "").toLowerCase()
    : "";
  if (["closed", "skipped", "error", "unvalued", "non_valued", "failed",
"cancelled"].includes(rawEventType)) {
   return { played: false, network: "ONCLICKA", zoneId: ONCLICKA_CONFIG.spotId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: rawEventType || "unvalued", estimated_revenue_usd: 0 };
  }
  const rawPrice = Number(res?.estimated_price ?? res?.revenue_usd ?? res?.reward_amount ?? 0);
  return {
   played: true,
   network: "ONCLICKA",
   zoneId: ONCLICKA_CONFIG.spotId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: "valued",
   estimated_revenue_usd: Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0,
  };
 } catch (err) {
  return {
   played: false,
   network: "ONCLICKA",
   zoneId: ONCLICKA_CONFIG.spotId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: `err:${formatDebugTag(err, "onclicka_error")}`,
   estimated_revenue_usd: 0,
  };
 }
}
// 3. Fallback #2 (Final Fallback): Monetag (Zone 12268390, show_12268390)
async function playMonetagRewardedAd(stageKey, pilotId = "") {
 const freshEventId = monetagPreloadedKey || buildAdEventId(stageKey, pilotId);
 monetagPreloadedKey = "";
 const requestVar = buildAdRequestVar(stageKey, pilotId, MONETAG_CONFIG.zoneId);
 if (!MONETAG_CONFIG.enabled) {
  return { played: false, network: "MONETAG", zoneId: MONETAG_CONFIG.zoneId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "disabled",
estimated_revenue_usd: 0 };
 }
 await ensureSdkScriptLoaded(
  MONETAG_CONFIG.scriptUrl,
  `script[data-zone="${MONETAG_CONFIG.zoneId}"]`,
  MONETAG_CONFIG.waitTimeoutMs
 );
 const monetagFn = await waitForGlobalFn(MONETAG_CONFIG.sdkFn,
MONETAG_CONFIG.waitTimeoutMs);
 if (typeof monetagFn !== "function") {
  return { played: false, network: "MONETAG", zoneId: MONETAG_CONFIG.zoneId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: "unavailable",
estimated_revenue_usd: 0 };
 }
 try {
  const monetagResult = await monetagFn({
   ymid: freshEventId,
   requestVar,
  });
  const rewardEventType =
   monetagResult && typeof monetagResult === "object"
    ? String(monetagResult.reward_event_type || monetagResult.status || "").toLowerCase() : "";
  if (["closed", "skipped", "error", "unvalued", "non_valued", "failed",
"cancelled"].includes(rewardEventType)) {
   return { played: false, network: "MONETAG", zoneId: MONETAG_CONFIG.zoneId, stage: stageKey, eventId: freshEventId, requestVar, reward_event_type: rewardEventType ||
"unvalued", estimated_revenue_usd: 0 };
  }
  const rawPrice = Number(monetagResult?.estimated_price ?? monetagResult?.revenue_usd ?? monetagResult?.reward_amount ?? 0);
  const estimatedRevenueUsd = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0; return {
   played: true,
   network: "MONETAG",
   zoneId: MONETAG_CONFIG.zoneId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: "valued",
   estimated_revenue_usd: estimatedRevenueUsd,
  };
 } catch (err) {
  return {
   played: false,
   network: "MONETAG",
   zoneId: MONETAG_CONFIG.zoneId,
   stage: stageKey,
   eventId: freshEventId,
   requestVar,
   reward_event_type: `err:${formatDebugTag(err, "monetag_error")}`,
   estimated_revenue_usd: 0,
  };
 }
}
class CDFlightEngine {
 constructor() {
  this.backendUrl = BACKEND_EDGE_URL;
  this.supabase = window.supabase?.createClient(SUPABASE_URL,
SUPABASE_ANON_KEY) || null;
  this.network = STARKNET_NETWORK_ID;
  this.adWaterfall = [
   playGigaPubRewardedAd,
   playOnClickARewardedAd,
   playMonetagRewardedAd,
  ];
  this.fallbackAdProvider = null;
  this.user = {
   id: null,
   telegramId: null,
   username: "TMA_Pilot",
   displayLabel: "Pilot • ID:--",
   starknetWalletAddress: "",
   realMoneyWallet: Number(localStorage.getItem("cd_settled_usd_wallet") || "0") || 0.0,
   houseShareLedger: Number(localStorage.getItem("cd_house_share_usd") || "0") || 0.0, dailyAdViews: 0,
   lastAdLocalDate: getUtcDateStr(),
   currentEnergy: 500,
  };
  this.geo = {
   countryCode: "NG",
   countryName: "Nigeria",
   stateCode: "GLOBAL",
   stateName: "National Corridor",
   regionId: "NG:GLOBAL",
  };
  this.armory = {
   laser: 1,
   hull: 1,
   shield: 1,
   magnet: 1,
   combo_tech: 1,
  };
 }
 getRegionId() {
  const cc = (this.geo.countryCode || "NG").toUpperCase();
  const sc = (this.geo.stateCode || "GLOBAL").toUpperCase();
  return sc === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${sc}`;
 }
 async syncLocationCatalog(countryCode) {
  const cc = (countryCode || this.geo.countryCode || "NG").toUpperCase();
  try {
   const controller = new AbortController();
   const timer = setTimeout(() => controller.abort(), 3000);
   const resp = await fetch(
    `${this.backendUrl}/api/v1/meta/location-data?country=${encodeURIComponent(cc)}`, { signal: controller.signal }
   );
   clearTimeout(timer);
   if (resp.ok) {
    const data = await resp.json();
    if (data?.countryCode) {
     this.geo.countryCode = data.countryCode;
     this.geo.countryName = data.countryName || data.countryCode;
     populateStateRegionSelector(data.countryCode, data.regions || []);
     return;
    }
   }
  } catch (_) {}
  const fallback = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.NG;
  populateStateRegionSelector(fallback.countryCode, fallback.regions);
 }
 async runAdWaterfall(stageKey, pilotId) {
  const trace = [];
  for (const playFn of this.adWaterfall) {
   if (typeof playFn !== "function") continue;
   const attempt = await playFn(stageKey, pilotId);
   if (
    attempt &&
    attempt.played === true &&
    String(attempt.reward_event_type).toLowerCase() === "valued"
   ) {
    return attempt;
   }
   trace.push(`${attempt?.network || "NET"}:${attempt?.reward_event_type || "empty"}`);
  }
  if (typeof this.fallbackAdProvider === "function") {
   const fbEventId = buildAdEventId(`${stageKey}_HOOK`, pilotId);
   const fbReqVar = buildAdRequestVar(`${stageKey}_HOOK`, pilotId, "HOOK");
   const fbRes = await this.fallbackAdProvider({
    stageKey,
    pilotId,
    eventId: fbEventId,
    requestVar: fbReqVar,
    communityShareRatio: COMMUNITY_SHARE_RATIO,
    houseShareRatio: HOUSE_SHARE_RATIO,
   });
   if (
    fbRes &&
    fbRes.played === true &&
    String(fbRes.reward_event_type || "").toLowerCase() === "valued"
   ) {
    const amt = Number(fbRes.estimated_revenue_usd ?? fbRes.estimated_price ?? 0);
    return {
     played: true,
     network: String(fbRes.network || "CUSTOM_HOOK").toUpperCase(),
     zoneId: String(fbRes.zoneId || ""),
     stage: stageKey,
     eventId: String(fbRes.eventId || fbEventId),
     requestVar: String(fbRes.requestVar || fbReqVar),
     reward_event_type: "valued",
     estimated_revenue_usd: Number.isFinite(amt) && amt > 0 ? amt : 0,
    };
   }
   trace.push(`${String(fbRes?.network || "CUSTOM_HOOK").toUpperCase()}:${String(fbRes?.reward_event_type || "empty").toLowerCase()}`);
  }
  return {
   played: false,
   network: "NONE",
   stage: stageKey,
   eventId: buildAdEventId(stageKey, pilotId),
   requestVar: "",
   reward_event_type: "unavailable",
   estimated_revenue_usd: 0,
   reason: `${NO_REWARD_MESSAGE} (${trace.join(" -> ")})`,
  };
 }
 async dispatchVerifiedAdReward(isSundayGrand = false, isRevive = false) {
  if (activeAdRequestInFlight) {
   return { ok: false, error: `${NO_REWARD_MESSAGE} [BUSY:ad_in_flight]` };
  }
  activeAdRequestInFlight = true;
  try {
   const pilotId = ensurePilotSessionId();
   const adStageKey = isRevive ? "REVIVE" : isSundayGrand ? "WEEKLY" : "POOL";
   const adPlay = await this.runAdWaterfall(adStageKey, pilotId);
   if (!adPlay.played || String(adPlay.reward_event_type).toLowerCase() !== "valued") {
    return { ok: false, error: adPlay.reason || NO_REWARD_MESSAGE };
   }
   const eventId = adPlay.eventId || buildAdEventId(adStageKey, pilotId);
   const adType = isRevive ? "RESPAWN_REVIVE" : isSundayGrand ? "SUNDAY_GRAND" : "DAILY_REGIONAL";
   const payload = {
    event_id: eventId,
    ymid: eventId,
    request_var: adPlay.requestVar || "",
    user_id: pilotId,
    telegram_id:
     this.user.telegramId ||
     window.Telegram?.WebApp?.initDataUnsafe?.user?.id ||
     null,
    ad_type: adType,
    is_revive: Boolean(isRevive),
    ad_network: adPlay.network || "GIGAPUB",
    ad_placement_id: adPlay.zoneId || GIGAPUB_CONFIG.projectId,
    gigapub_project_id: GIGAPUB_CONFIG.projectId,
    monetag_zone_id: MONETAG_CONFIG.zoneId,
    reward_event_type: "valued",
    estimated_price: Number(adPlay.estimated_revenue_usd || 0),
    verified_revenue_usd: Number(adPlay.estimated_revenue_usd || 0),
    country_code: this.geo.countryCode,
    country_name: this.geo.countryName,
    state_code: this.geo.stateCode,
    state_name: this.geo.stateName,
    local_date: getUtcDateStr(),
    community_share_ratio: COMMUNITY_SHARE_RATIO,
    house_share_ratio: HOUSE_SHARE_RATIO,
    timestamp: Date.now(),
   };
   // The ad network confirms the ad with a server postback a few seconds after the ad ends.
   // We ask the backend up to 3 times; credit is only ever created by that postback (zero-credit rule).
   let resp = null;
   let result = {};
   for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
     resp = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
      method: "POST",
      headers: {
       "Content-Type": "application/json",
       "X-Client-Timestamp": String(Date.now()),
       "X-Telegram-Init-Data": getTelegramInitDataString(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
     });
    } finally {
     clearTimeout(timer);
    }
    result = await resp.json().catch(() => ({}));
    if (resp.ok && result.success && result.verified !== false && !result.error) break;
    if (!(resp.status === 202 || result.pending)) break;
   }
   if (
    !resp.ok ||
    !result.success ||
    result.verified === false ||
    result.error
   ) {
    const reason = result?.error || `http_${resp.status}_unverified`;
    return { ok: false, error: `${NO_REWARD_MESSAGE} [VERIFY:${formatDebugTag(reason, "unverified")}]` };
   }
   if (typeof result.real_money_wallet === "number") {
    this.user.realMoneyWallet = Number(result.real_money_wallet);
    localStorage.setItem("cd_settled_usd_wallet", String(this.user.realMoneyWallet));
   }
   if (typeof result.house_share === "number") {
    this.user.houseShareLedger = Number(
     (Number(this.user.houseShareLedger || 0) + Number(result.house_share || 0)).toFixed(8) );
    localStorage.setItem("cd_house_share_usd", String(this.user.houseShareLedger));
   }
   if (!isRevive && !isSundayGrand) {
    if (typeof result.daily_ad_views === "number") {
     this.user.dailyAdViews = result.daily_ad_views;
    } else {
     this.user.dailyAdViews = Number(this.user.dailyAdViews || 0) + 1;
    }
    remainingDailyTickets = Math.max(0, DAILY_POOL_TICKET_CAP -
this.user.dailyAdViews);
    userRegionalTickets += 1;
    userNationalTickets += 1;
   } else if (!isRevive && isSundayGrand) {
    userNationalTickets += 1;
   }
   // Real ticket counts from the database (survive restarts)
   if (typeof result.regional_tickets_held === "number") userRegionalTickets = result.regional_tickets_held;
   if (typeof result.national_tickets_held === "number") userNationalTickets = result.national_tickets_held;
   syncWalletAndPoolHud();
   return { ok: true, result };
  } catch (err) {
   return { ok: false, error: `${NO_REWARD_MESSAGE} [NET_ERR:${formatDebugTag(err, "fetch_failed")}]` };
  } finally {
   activeAdRequestInFlight = false;
  }
 }
 async bindStarknetWallet(walletAddress) {
  const cleanAddr = String(walletAddress || "").trim().toLowerCase();
  if (!/^0x[0-9a-f]{50,64}$/.test(cleanAddr)) {
   throw new Error("Enter a valid Starknet Mainnet 0x address (50-64 hex chars).");
  }
  const pilotId = ensurePilotSessionId();
  this.user.starknetWalletAddress = cleanAddr;
  userStarknetWalletAddress = cleanAddr;
  localStorage.setItem("cd_starknet_wallet", cleanAddr);
  syncWalletAndPoolHud();
  try {
   const resp = await fetch(`${this.backendUrl}/api/v1/auth/bind-starknet-wallet`, {
    method: "POST",
    headers: {
     "Content-Type": "application/json",
     "X-Client-Timestamp": String(Date.now()),
     "X-Telegram-Init-Data": getTelegramInitDataString(),
    },
    body: JSON.stringify({ user_id: pilotId, starknet_address: cleanAddr }),
   });
   const data = await resp.json();
   if (resp.ok && data?.success) return data;
  } catch (_) {}
  return { success: true, message: "Starknet wallet bound for session." };
 }
 async dispatchStarknetWithdrawal(amount, tokenSymbol = "USDC", walletOverride = "") { const numAmt = Number(amount);
  const sym = tokenSymbol === "STRK" ? "STRK" : "USDC";
  const walletAddr = String(walletOverride || this.user.starknetWalletAddress || "")
   .trim()
   .toLowerCase();
  ensurePilotSessionId();
  if (!Number.isFinite(numAmt) || numAmt < MIN_WITHDRAWAL_USD) {
   throw new Error(`Minimum Starknet Mainnet withdrawal is $${MIN_WITHDRAWAL_USD.toFixed(2)}.`);
  }
  if (!/^0x[0-9a-f]{50,64}$/.test(walletAddr)) {
   throw new Error("Bind or enter a valid Starknet Mainnet wallet address first.");
  }
  if (Number(this.user.realMoneyWallet || 0) < numAmt) {
   throw new Error("Insufficient settled USD wallet balance.");
  }
  const resp = await fetch(`${this.backendUrl}/api/v1/finance/withdraw`, {
   method: "POST",
   headers: {
    "Content-Type": "application/json",
    "X-Client-Timestamp": String(Date.now()),
    "X-Telegram-Init-Data": getTelegramInitDataString(),
   },
   body: JSON.stringify({
    user_id: this.user.id,
    amount: numAmt,
    tokenSymbol: sym,
    starknet_address: walletAddr,
   }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.success) {
   throw new Error(data.error || "Starknet settlement failed.");
  }
  if (typeof data.remaining_balance === "number") {
   this.user.realMoneyWallet = data.remaining_balance;
  } else {
   this.user.realMoneyWallet = Math.max(0, Number(this.user.realMoneyWallet || 0) - numAmt); }
  localStorage.setItem("cd_settled_usd_wallet", String(this.user.realMoneyWallet));
  syncWalletAndPoolHud();
  return data;
 }
}
window.CDEngine = new CDFlightEngine();
let canvas = null;
let ctx = null;
let gameLoopId = null;
let ambientLoopId = null;
let gameActive = false;
let gamePaused = false;
let reviveCountThisRun = 0;
let highScore = Number(localStorage.getItem("cd_jet_high_score") || "0") || 0;
let arcadeCash = Number(localStorage.getItem("cd_jet_arcade_cash") || "0") || 0;
let liveScore = 0;
let comboCount = 1;
let comboDecayTimer = 0;
let currentStage = 1;
let stageBanner = { text: "", alpha: 0, yOffset: 0 };
let playerMaxHp = getBasePlayerHpForStage(1);
let playerHp = playerMaxHp;
let playerInvulnFrames = 0;
let screenShakeFrames = 0;
let jetX = 180;
let jetY = 480;
let momentumSpeed = 2.0;
let weaponMode = "PLASMA";
let shieldActive = false;
let spawnFrameCounter = 0;
let gameSessionStartTime = 0;
let bossSpawnedForStage = {};
let bossDefeatedForStage = {};
let bullets = [];
let enemyBullets = [];
let entities = [];
let activeBoss = null;
let particles = [];
let stars = [];
let floatingTexts = [];
let userRegionalTickets = 0;
let userNationalTickets = 0;
let remainingDailyTickets = DAILY_POOL_TICKET_CAP;
let sheetExpanded = false;
function steerJetToClientX(clientX) {
 if (!canvas || !gameActive || gamePaused) return;
 const rect = canvas.getBoundingClientRect();
 if (!rect.width) return;
 const scaleX = canvas.width / rect.width;
 const localX = (clientX - rect.left) * scaleX;
 jetX = Math.max(22, Math.min(canvas.width - 22, localX));
}
function drawCollectiveDisruptiveBackdrop() {
 if (!ctx || !canvas) return;
 ctx.save();
 ctx.textAlign = "center";
 ctx.textBaseline = "middle";
 const mainFontSize = Math.max(18, Math.min(34, Math.round(canvas.width * 0.068)));
 const subFontSize = Math.max(10, Math.min(16, Math.round(canvas.width * 0.033)));
 ctx.font = `900 ${mainFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
 ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
 ctx.fillText("COLLECTIVE DISRUPTIVE", canvas.width * 0.5, canvas.height * 0.44);
 ctx.font = `700 ${subFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
 ctx.fillStyle = "rgba(251, 191, 36, 0.08)";
 ctx.fillText("CD FLIGHT CORE", canvas.width * 0.5, canvas.height * 0.44 + mainFontSize * 0.9);
 ctx.restore();
}
function setupCanvas() {
 canvas = document.getElementById("game-canvas");
 if (!canvas) return;
 ctx = canvas.getContext("2d");
 const rect = canvas.parentElement?.getBoundingClientRect();
 canvas.width = Math.max(300, Math.floor(rect?.width || window.innerWidth || 360));
 canvas.height = Math.max(420, Math.floor(rect?.height || window.innerHeight * 0.72 || 560)); jetX = canvas.width / 2;
 jetY = canvas.height - 92;
 if (stars.length === 0) {
  for (let i = 0; i < 75; i++) {
   stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.9 + 0.5,
    speed: Math.random() * 2.2 + 0.8,
    alpha: Math.random() * 0.75 + 0.25,
   });
  }
 }
}
function getArmoryCost(itemKey) {
 const lvl = Number(window.CDEngine.armory[itemKey] || 1);
 if (itemKey === "laser") return 450 * lvl;
 if (itemKey === "hull") return 550 * lvl;
 if (itemKey === "repair") return 250 + currentStage * 40;
 if (itemKey === "shield") return 650 * lvl;
 if (itemKey === "magnet") return 500 * lvl;
 if (itemKey === "combo_tech") return 600 * lvl;
 return 450;
}
function earnArcadeCash(baseAmount) {
 const comboTechLvl = Number(window.CDEngine.armory.combo_tech || 1);
 const stageScale = 1 + Math.min(currentStage, TOTAL_CAMPAIGN_STAGES) * 0.005;
 const multiplier = (1 + Math.max(0, comboTechLvl - 1) * 0.05) * stageScale;
 const gained = Math.max(1, Math.round(baseAmount * multiplier));
 arcadeCash = Math.round(arcadeCash + gained);
 localStorage.setItem("cd_jet_arcade_cash", String(arcadeCash));
 syncScoreAndCashHud();
 return gained;
}
function addLiveScore(points) {
 liveScore += Math.max(0, Math.round(points));
 if (liveScore > highScore) {
  highScore = liveScore;
  localStorage.setItem("cd_jet_high_score", String(highScore));
 }
 syncScoreAndCashHud();
}
function buyArmoryUpgrade(itemKey) {
 const cost = getArmoryCost(itemKey);
 if (arcadeCash < cost) {
  alert(`Need ${cost.toLocaleString()} Arcade Cash (Current: ${arcadeCash.toLocaleString()}).`);
  return;
 }
 if (itemKey === "repair") {
  if (playerHp >= playerMaxHp) {
   alert("Hull HP is already at maximum.");
   return;
  }
  arcadeCash -= cost;
  localStorage.setItem("cd_jet_arcade_cash", String(arcadeCash));
  playerHp = Math.min(playerMaxHp, Math.round(playerHp + playerMaxHp * 0.3));
 } else if (window.CDEngine.armory[itemKey] !== undefined) {
  arcadeCash -= cost;
  localStorage.setItem("cd_jet_arcade_cash", String(arcadeCash));
  window.CDEngine.armory[itemKey] += 1;
  if (itemKey === "hull") {
   const prevMax = playerMaxHp;
   playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
   playerHp = Math.min(playerMaxHp, playerHp + Math.max(0, playerMaxHp - prevMax)); }
 }
 if (itemKey === "shield") shieldActive = true;
 if (window.audioSynth) window.audioSynth.playPowerup();
 syncScoreAndCashHud();
 syncHpAndBossHud();
}
function syncScoreAndCashHud() {
 const liveNode = document.getElementById("hud-live-score");
 if (liveNode) liveNode.innerText = `Score: ${liveScore.toLocaleString()}`;
 const highNode = document.getElementById("hud-high-score");
 if (highNode) highNode.innerText = highScore.toLocaleString();
 const cashNode = document.getElementById("hud-arcade-cash");
 if (cashNode) cashNode.innerText = arcadeCash.toLocaleString();
}
function syncHpAndBossHud() {
 const hpLabel = document.getElementById("hud-hp-label");
 if (hpLabel) hpLabel.innerText = `HP ${Math.max(0, Math.ceil(playerHp))}/${playerMaxHp}`; const hpFill = document.getElementById("hud-hp-fill");
 if (hpFill) {
  const pct = Math.max(0, Math.min(100, (playerHp / Math.max(1, playerMaxHp)) * 100));
  hpFill.style.width = `${pct}%`;
 }
 const bossBarWrap = document.getElementById("boss-hud-bar");
 const bossNameEl = document.getElementById("boss-hud-name");
 const bossHpFill = document.getElementById("boss-hud-fill");
 if (bossBarWrap && bossNameEl && bossHpFill) {
  if (activeBoss && activeBoss.hp > 0) {
   bossBarWrap.classList.remove("hidden");
   bossNameEl.innerText = activeBoss.name;
   const bPct = Math.max(0, Math.min(100, (activeBoss.hp / Math.max(1, activeBoss.maxHp)) * 100));
   bossHpFill.style.width = `${bPct}%`;
  } else {
   bossBarWrap.classList.add("hidden");
  }
 }
}
function syncLocationAndPoolHud() {
 const locNode = document.getElementById("hud-location-region");
 if (locNode) {
  locNode.innerText = `${window.CDEngine.geo.countryName} • ${window.CDEngine.geo.stateName} (${window.CDEngine.getRegionId()})`;
 }
 const regNode = document.getElementById("hud-regional-tickets");
 if (regNode) regNode.innerText = `${userRegionalTickets} Held`;
 const natNode = document.getElementById("hud-national-tickets");
 if (natNode) natNode.innerText = `${userNationalTickets} Held`;
 const dailyBadge = document.getElementById("hud-daily-tickets-left");
 if (dailyBadge) {
  dailyBadge.innerText = `${remainingDailyTickets}/${DAILY_POOL_TICKET_CAP} DAILY POOL TICKETS`;
 }
}
function syncWalletAndPoolHud() {
 syncTelegramPilotWelcome();
 syncScoreAndCashHud();
 syncLocationAndPoolHud();
 const balNode = document.getElementById("hud-settlement-balance");
 if (balNode) {
  balNode.innerText = `$${Number(window.CDEngine.user.realMoneyWallet || 0).toFixed(4)} USD`;
 }
 const walletInput = document.getElementById("starknet-wallet-input");
 if (walletInput && window.CDEngine.user.starknetWalletAddress && !walletInput.value) {
  walletInput.value = window.CDEngine.user.starknetWalletAddress;
 }
 const boundBadge = document.getElementById("starknet-bound-badge");
 if (boundBadge) {
  const addr = window.CDEngine.user.starknetWalletAddress;
  boundBadge.innerText = addr
   ? `BOUND: ${addr.slice(0, 8)}...${addr.slice(-6)}`
   : "NO STARKNET WALLET BOUND";
 }
}
function populateStateRegionSelector(countryCode, regionsList) {
 const countrySel = document.getElementById("pilot-country-select");
 if (countrySel && countryCode) countrySel.value = countryCode;
 const stateSel = document.getElementById("pilot-state-select");
 if (!stateSel) return;
 const list =
  Array.isArray(regionsList) && regionsList.length > 0
   ? regionsList
   : (NATION_STATE_CATALOG[countryCode] || NATION_STATE_CATALOG.NG).regions; stateSel.innerHTML = "";
 list.forEach((r) => {
  const opt = document.createElement("option");
  opt.value = r.stateCode;
  opt.innerText = `${r.stateName} (${r.stateCode})`;
  stateSel.appendChild(opt);
 });
 if (list.some((r) => r.stateCode === window.CDEngine.geo.stateCode)) {
  stateSel.value = window.CDEngine.geo.stateCode;
 } else {
  stateSel.value = list[0]?.stateCode || "GLOBAL";
 }
 window.CDEngine.geo.stateCode = stateSel.value;
 window.CDEngine.geo.stateName =
  list.find((r) => r.stateCode === stateSel.value)?.stateName ||
  list[0]?.stateName ||
  "National Corridor";
 window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
 syncLocationAndPoolHud();
}
async function handleNationOrStateChange() {
 const countrySel = document.getElementById("pilot-country-select");
 const stateSel = document.getElementById("pilot-state-select");
 const cc = (countrySel?.value || "NG").toUpperCase();
 const catalogEntry = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.NG;
 if (cc !== window.CDEngine.geo.countryCode) {
  window.CDEngine.geo.countryCode = cc;
  window.CDEngine.geo.countryName = catalogEntry.countryName;
  await window.CDEngine.syncLocationCatalog(cc);
 }
 const sc = (stateSel?.value || "GLOBAL").toUpperCase();
 const matched = catalogEntry.regions.find((r) => r.stateCode === sc) || catalogEntry.regions[0]; window.CDEngine.geo.stateCode = matched?.stateCode || sc;
 window.CDEngine.geo.stateName = matched?.stateName || sc;
 window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
 syncLocationAndPoolHud();
}
function _spawnBossForCurrentStage(stageNum) {
 const profile = getProfileForStage(stageNum);
 const stageTag = stageNum > TOTAL_CAMPAIGN_STAGES ? `[S${stageNum}∞]` :
`[S${stageNum}]`;
 activeBoss = {
  stage: stageNum,
  name: `${profile.bossName} ${stageTag}`,
  isMajor: profile.isMajor,
  hp: profile.bossHp,
  maxHp: profile.bossHp,
  color: profile.bossColor,
  x: (canvas?.width || 360) / 2,
  y: 88,
  r: profile.isMajor ? 38 : 28,
  vx: (profile.isMajor ? 3.4 : 2.5) * (Math.random() > 0.5 ? 1 : -1) *
STAGE_DIFFICULTY_SCALE,
  fireCooldown: Math.round(26 / STAGE_DIFFICULTY_SCALE),
 };
 stageBanner.text = `STAGE ${stageNum} BOSS: ${profile.bossName} - DEFEAT TO ADVANCE!`;
 stageBanner.alpha = 1.0;
 stageBanner.yOffset = (canvas?.height || 500) * 0.42;
 syncHpAndBossHud();
}
function handleBossDefeated(bossObj) {
 bossDefeatedForStage[bossObj.stage] = true;
 const missingHp = Math.max(0, playerMaxHp - playerHp);
 if (missingHp > 0) {
  playerHp = Math.min(playerMaxHp, Math.round(playerHp + missingHp * 0.15));
 }
 const baseCash = bossObj.isMajor ? 65 : 30;
 const cashEarned = earnArcadeCash(baseCash);
 addLiveScore(bossObj.isMajor ? 1500 : 750);
 floatingTexts.push({
  x: bossObj.x,
  y: bossObj.y,
  text: `BOSS DOWN! +${cashEarned} CASH & +15% MISSING HP`,
  alpha: 1.0,
  scale: 1.15,
 });
 if (window.audioSynth) window.audioSynth.playBlast();
 activeBoss = null;
 syncHpAndBossHud();
}
function damagePlayerJet(amount) {
 if (playerInvulnFrames > 0 || !gameActive) return;
 if (shieldActive) {
  shieldActive = false;
  playerInvulnFrames = 26;
  floatingTexts.push({
   x: jetX,
   y: jetY - 24,
   text: "SHIELD ABSORBED HIT!",
   alpha: 1.0,
   scale: 1.0,
  });
  return;
 }
 const scaledDamage = Math.max(1, Math.round(amount * STAGE_DIFFICULTY_SCALE)); playerHp = Math.max(0, playerHp - scaledDamage);
 playerInvulnFrames = 24;
 screenShakeFrames = 8;
 comboCount = 1;
 if (window.audioSynth) window.audioSynth.playCrash();
 syncHpAndBossHud();
 if (playerHp <= 0) triggerGameOverOverlay();
}
function triggerGameOverOverlay() {
 gameActive = false;
 if (gameLoopId) cancelAnimationFrame(gameLoopId);
 const overlay = document.getElementById("flight-status-overlay");
 if (overlay) {
  overlay.classList.remove("hidden");
  overlay.classList.remove("pointer-events-none");
 }
 const reviveBtn = document.getElementById("btn-revive-ad");
 if (reviveBtn) {
  reviveBtn.disabled = false;
  reviveBtn.innerText =
   reviveCountThisRun > 0
    ? `WATCH AD TO REVIVE AGAIN (#${reviveCountThisRun + 1} • 70/30)`
    : "WATCH AD TO REVIVE (70% COMMUNITY / 30% HOUSE)";
 }
 startAmbientHangarLoop();
}
async function watchAdToReviveJet() {
 const btn = document.getElementById("btn-revive-ad");
 if (btn) {
  btn.disabled = true;
  btn.innerText = "PLAYING & VERIFYING REVIVE AD...";
 }
 const res = await window.CDEngine.dispatchVerifiedAdReward(false, true);
 if (!res.ok) {
  alert(res.error || NO_REWARD_MESSAGE);
  if (btn) {
   btn.disabled = false;
   btn.innerText =
    reviveCountThisRun > 0
     ? `WATCH AD TO REVIVE AGAIN (#${reviveCountThisRun + 1} • 70/30)`
     : "WATCH AD TO REVIVE (70% COMMUNITY / 30% HOUSE)";
  }
  return;
 }
 if (ambientLoopId) cancelAnimationFrame(ambientLoopId);
 reviveCountThisRun += 1;
 playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
 const reviveRatio = Math.max(0.35, 0.6 - (reviveCountThisRun - 1) * 0.08);
 playerHp = Math.max(35, Math.round(playerMaxHp * reviveRatio));
 playerInvulnFrames = 75;
 enemyBullets = [];
 gameActive = true;
 gamePaused = false;
 const overlay = document.getElementById("flight-status-overlay");
 if (overlay) {
  overlay.classList.add("hidden");
  overlay.classList.add("pointer-events-none");
 }
 syncHpAndBossHud();
 syncWalletAndPoolHud();
 runCanvasGameLoop();
}
function startJetGame() {
 ensurePilotSessionId();
 setupCanvas();
 if (ambientLoopId) cancelAnimationFrame(ambientLoopId);
 if (gameLoopId) cancelAnimationFrame(gameLoopId);
 gameActive = true;
 gamePaused = false;
 reviveCountThisRun = 0;
 liveScore = 0;
 comboCount = 1;
 comboDecayTimer = 0;
 currentStage = 1;
 bossSpawnedForStage = {};
 bossDefeatedForStage = {};
 activeBoss = null;
 bullets = [];
 enemyBullets = [];
 entities = [];
 particles = [];
 floatingTexts = [];
 weaponMode = "PLASMA";
 shieldActive = false;
 spawnFrameCounter = 0;
 gameSessionStartTime = Date.now();
 playerMaxHp = getMaxPlayerHp(1, window.CDEngine.armory.hull);
 playerHp = playerMaxHp;
 playerInvulnFrames = 35;
 stageBanner.text = `SORTIE LAUNCHED • ${window.CDEngine.user.displayLabel}`;
 stageBanner.alpha = 1.0;
 stageBanner.yOffset = canvas.height * 0.45;
 const overlay = document.getElementById("flight-status-overlay");
 if (overlay) {
  overlay.classList.add("hidden");
  overlay.classList.add("pointer-events-none");
 }
 const pauseMenu = document.getElementById("pause-menu-overlay");
 if (pauseMenu) pauseMenu.classList.add("hidden");
 syncScoreAndCashHud();
 syncHpAndBossHud();
 runCanvasGameLoop();
}
function restartGameSession() {
 const pauseMenu = document.getElementById("pause-menu-overlay");
 if (pauseMenu) pauseMenu.classList.add("hidden");
 gameActive = false;
 gamePaused = false;
 startJetGame();
}
function toggleGamePause() {
 if (!gameActive) return;
 gamePaused = !gamePaused;
 const pauseMenu = document.getElementById("pause-menu-overlay");
 if (gamePaused) {
  if (pauseMenu) pauseMenu.classList.remove("hidden");
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
 } else {
  if (pauseMenu) pauseMenu.classList.add("hidden");
  runCanvasGameLoop();
 }
}
function createParticleExplosion(x, y, color, count = 16) {
 for (let i = 0; i < count; i++) {
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 4 + 1;
  particles.push({
   x,
   y,
   vx: Math.cos(angle) * speed,
   vy: Math.sin(angle) * speed,
   size: Math.random() * 2.5 + 1,
   color,
   life: 1.0,
  });
 }
}
function drawSatelliteObstacle(ent) {
 ctx.save();
 ctx.translate(ent.x, ent.y);
 ctx.rotate(ent.spin || 0);
 ctx.fillStyle = "#0284c7";
 ctx.strokeStyle = "#7dd3fc";
 ctx.lineWidth = 1.5;
 ctx.fillRect(-24, -5, 11, 10);
 ctx.strokeRect(-24, -5, 11, 10);
 ctx.fillRect(13, -5, 11, 10);
 ctx.strokeRect(13, -5, 11, 10);
 ctx.fillStyle = "#cbd5e1";
 ctx.fillRect(-8, -8, 16, 16);
 ctx.strokeStyle = "#fbbf24";
 ctx.beginPath();
 ctx.moveTo(0, -8);
 ctx.lineTo(0, -16);
 ctx.stroke();
 const blinkOn = Math.floor(spawnFrameCounter / 12) % 2 === 0;
 ctx.fillStyle = blinkOn ? "#f43f5e" : "#fbbf24";
 ctx.beginPath();
 ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
 ctx.fill();
 ctx.restore();
}
function drawPlayerJetWithThrusters() {
 ctx.save();
 ctx.translate(jetX, jetY);
 if (playerInvulnFrames > 0 && Math.floor(playerInvulnFrames / 4) % 2 === 0) {
  ctx.globalAlpha = 0.55;
 }
 const flicker = 9 + Math.sin(spawnFrameCounter * 0.85) * 5 + Math.random() * 4;
 const innerFlicker = flicker * 0.55;
 ctx.fillStyle = "#334155";
 ctx.fillRect(-11, 11, 6, 4);
 ctx.fillRect(5, 11, 6, 4);
 ctx.fillStyle = "#f97316";
 ctx.beginPath();
 ctx.moveTo(-11, 15);
 ctx.lineTo(-8, 15 + flicker);
 ctx.lineTo(-5, 15);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle = "#fde047";
 ctx.beginPath();
 ctx.moveTo(-9.5, 15);
 ctx.lineTo(-8, 15 + innerFlicker);
 ctx.lineTo(-6.5, 15);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle = "#f97316";
 ctx.beginPath();
 ctx.moveTo(5, 15);
 ctx.lineTo(8, 15 + flicker);
 ctx.lineTo(11, 15);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle = "#fde047";
 ctx.beginPath();
 ctx.moveTo(6.5, 15);
 ctx.lineTo(8, 15 + innerFlicker);
 ctx.lineTo(9.5, 15);
 ctx.closePath();
 ctx.fill();
 ctx.fillStyle = "#2563eb";
 ctx.strokeStyle = "#93c5fd";
 ctx.lineWidth = 2;
 ctx.beginPath();
 ctx.moveTo(0, -24);
 ctx.lineTo(20, 14);
 ctx.lineTo(0, 8);
 ctx.lineTo(-20, 14);
 ctx.closePath();
 ctx.fill();
 ctx.stroke();
 ctx.fillStyle = "#38bdf8";
 ctx.beginPath();
 ctx.moveTo(0, -11);
 ctx.lineTo(5, 1);
 ctx.lineTo(-5, 1);
 ctx.closePath();
 ctx.fill();
 if (shieldActive) {
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -2, 30, 0, Math.PI * 2);
  ctx.stroke();
 }
 ctx.restore();
}
function startAmbientHangarLoop() {
 if (ambientLoopId) cancelAnimationFrame(ambientLoopId);
 const ambientSat = {
  x: (canvas?.width || 360) * 0.72,
  y: 120,
  vx: -0.45,
  vy: 0.35,
  spin: 0.2,
 };
 const tickAmbient = () => {
  if (gameActive || !canvas || !ctx) return;
  spawnFrameCounter++;
  jetX =
   canvas.width / 2 +
   Math.sin(spawnFrameCounter * 0.025) * Math.min(48, canvas.width * 0.14);
  jetY = canvas.height - 102;
  ctx.fillStyle = "#04060d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawCollectiveDisruptiveBackdrop();
  for (const st of stars) {
   st.y += st.speed * 0.75;
   if (st.y > canvas.height) {
    st.y = -4;
    st.x = Math.random() * canvas.width;
   }
   ctx.globalAlpha = st.alpha;
   ctx.fillStyle = "#38bdf8";
   ctx.fillRect(st.x, st.y, st.r, st.r);
  }
  ctx.globalAlpha = 1.0;
  ambientSat.x += ambientSat.vx;
  ambientSat.y += ambientSat.vy;
  ambientSat.spin += 0.01;
  if (ambientSat.y > canvas.height * 0.65) {
   ambientSat.y = -60;
   ambientSat.x = Math.random() * (canvas.width - 60) + 30;
  }
  drawSatelliteObstacle(ambientSat);
  drawPlayerJetWithThrusters();
  ambientLoopId = requestAnimationFrame(tickAmbient);
 };
 ambientLoopId = requestAnimationFrame(tickAmbient);
}
function runCanvasGameLoop() {
 if (!gameActive || gamePaused || !canvas || !ctx) return;
 const currentThreshold = getStageThresholdScore(currentStage);
 if (liveScore >= currentThreshold && !activeBoss && !bossDefeatedForStage[currentStage]) { if (!bossSpawnedForStage[currentStage]) {
   bossSpawnedForStage[currentStage] = true;
   _spawnBossForCurrentStage(currentStage);
  }
 } else if (liveScore >= currentThreshold && !activeBoss &&
bossDefeatedForStage[currentStage]) {
  currentStage += 1;
  const prevMax = playerMaxHp;
  playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
  if (playerMaxHp > prevMax) {
   playerHp = Math.min(playerMaxHp, playerHp + (playerMaxHp - prevMax));
  }
  stageBanner.text =
   currentStage > TOTAL_CAMPAIGN_STAGES
    ? `STAGE ${currentStage} (ENDLESS LOOP)`
    : `STAGE ${currentStage} OF ${TOTAL_CAMPAIGN_STAGES}`;
  stageBanner.alpha = 1.0;
  stageBanner.yOffset = canvas.height / 2;
  syncHpAndBossHud();
 }
 const baseSpeed = 3.6 + Math.min(currentStage, 60) * 0.14 * STAGE_DIFFICULTY_SCALE; momentumSpeed = Math.min(7.5, baseSpeed);
 const sessionElapsedTime = (Date.now() - gameSessionStartTime) / 1000;
 if (sessionElapsedTime >= 60) {
  const rawTimeFactor = 1.0 + (sessionElapsedTime - 60) / 40;
  const easedTimeFactor = 1.0 + (rawTimeFactor - 1.0) * STAGE_DIFFICULTY_SCALE;
  momentumSpeed = Math.min(8.5, momentumSpeed * easedTimeFactor);
 }
 const stageNode = document.getElementById("hud-stage-name");
 if (stageNode) {
  stageNode.innerText =
   currentStage > TOTAL_CAMPAIGN_STAGES
    ? `STAGE ${currentStage}/∞`
    : `STAGE ${currentStage}/${TOTAL_CAMPAIGN_STAGES}`;
 }
 spawnFrameCounter++;
 if (comboDecayTimer > 0) {
  comboDecayTimer--;
  if (comboDecayTimer === 0) comboCount = 1;
 }
 if (playerInvulnFrames > 0) playerInvulnFrames--;
 const profile = getProfileForStage(currentStage);
 ctx.save();
 if (screenShakeFrames > 0) {
  screenShakeFrames--;
  ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
 }
 ctx.fillStyle = "#04060d";
 ctx.fillRect(0, 0, canvas.width, canvas.height);
 drawCollectiveDisruptiveBackdrop();
 for (const st of stars) {
  st.y += st.speed * (momentumSpeed * 0.35);
  if (st.y > canvas.height) {
   st.y = -4;
   st.x = Math.random() * canvas.width;
  }
  ctx.globalAlpha = st.alpha;
  ctx.fillStyle = profile.color;
  ctx.fillRect(st.x, st.y, st.r, st.r);
 }
 ctx.globalAlpha = 1.0;
 const fireInterval = Math.max(9, 15 - Math.floor((window.CDEngine.armory.laser || 1) * 0.65)); if (spawnFrameCounter % fireInterval === 0) {
  const dmg = 13 + ((window.CDEngine.armory.laser || 1) - 1) * 3.5;
  if (weaponMode === "LASER") {
   bullets.push({ x: jetX - 11, y: jetY - 20, vx: 0, vy: -14, dmg, color: "#38bdf8" });
   bullets.push({ x: jetX + 11, y: jetY - 20, vx: 0, vy: -14, dmg, color: "#38bdf8" });
  } else if (weaponMode === "SPREAD") {
   bullets.push({ x: jetX - 8, y: jetY - 20, vx: -2.2, vy: -12.5, dmg, color: "#f59e0b" });
   bullets.push({ x: jetX, y: jetY - 22, vx: 0, vy: -13.5, dmg, color: "#fde047" });
   bullets.push({ x: jetX + 8, y: jetY - 20, vx: 2.2, vy: -12.5, dmg, color: "#f59e0b" });
  } else {
   bullets.push({ x: jetX, y: jetY - 20, vx: 0, vy: -12.5, dmg, color: "#34d399" });
  }
 }
 const baseSpawnInterval = Math.max(7, 19 - Math.min(currentStage, 14));
 const spawnInterval = Math.round(baseSpawnInterval / STAGE_DIFFICULTY_SCALE);
 if (spawnFrameCounter % spawnInterval === 0) {
  const roll = Math.random();
  const isPowerup = roll > 0.93;
  const isSatellite = !isPowerup && roll > 0.64;
  const isVanguard = !isPowerup && !isSatellite && roll > 0.36;
  const stageHpFactor = 1 + (currentStage - 1) * 0.14 * STAGE_DIFFICULTY_SCALE;
  const hp = isPowerup
   ? 1
   : Math.max(10, Math.round((28 + (currentStage % BASE_ROSTER_COUNT) * 11) *
stageHpFactor));
  entities.push({
   x: Math.random() * (canvas.width - 56) + 28,
   y: -36,
   vx: (Math.random() - 0.5) * (2.2 + Math.min(currentStage, 25) * 0.2) *
STAGE_DIFFICULTY_SCALE,
   vy: momentumSpeed * (isPowerup ? 0.9 : isSatellite ? 0.96 : 1.05),
   type: isPowerup ? "POWERUP" : isSatellite ? "SATELLITE" : "ENEMY",
   subType: isPowerup
    ? Math.random() > 0.5
     ? "SHIELD"
     : "OVERDRIVE_CRATE"
    : isSatellite
    ? "SOLAR_SAT"
    : isVanguard
    ? profile.vanguardHull
    : profile.escortHull,
   label: isPowerup
    ? ""
    : isSatellite
    ? "Orbital Sat"
    : isVanguard
    ? profile.vanguardName
    : profile.escortName,
   color: isPowerup ? "#10b981" : isSatellite ? "#38bdf8" : profile.color,
   r: isPowerup ? 15 : isSatellite ? 18 : isVanguard ? 18 : 15,
   spin: (Math.random() - 0.5) * 0.08,
   hp,
   maxHp: hp,
   fireTimer: Math.round((28 + Math.floor(Math.random() * 26)) /
STAGE_DIFFICULTY_SCALE),
  });
 }
 for (let i = bullets.length - 1; i >= 0; i--) {
  const b = bullets[i];
  b.x += b.vx;
  b.y += b.vy;
  ctx.fillStyle = b.color;
  ctx.fillRect(b.x - 2, b.y - 7, 4, 12);
  if (b.y < -20 || b.x < -20 || b.x > canvas.width + 20) {
   bullets.splice(i, 1);
   continue;
  }
  let hitConsumed = false;
  if (activeBoss && activeBoss.hp > 0) {
   if (Math.hypot(b.x - activeBoss.x, b.y - activeBoss.y) < activeBoss.r + 6) {
    activeBoss.hp -= b.dmg;
    hitConsumed = true;
    createParticleExplosion(b.x, b.y, activeBoss.color, 4);
    syncHpAndBossHud();
    if (activeBoss.hp <= 0) handleBossDefeated(activeBoss);
   }
  }
  if (!hitConsumed) {
   for (let j = entities.length - 1; j >= 0; j--) {
    const ent = entities[j];
    if (ent.type === "POWERUP") continue;
    if (Math.hypot(b.x - ent.x, b.y - ent.y) < ent.r + 5) {
     ent.hp -= b.dmg;
     hitConsumed = true;
     createParticleExplosion(b.x, b.y, ent.color, 5);
     if (ent.hp <= 0) {
      entities.splice(j, 1);
      comboCount = Math.min(25, comboCount + 1);
      comboDecayTimer = 165;
      addLiveScore(350 * comboCount);
      const gainedCash = earnArcadeCash(ent.type === "SATELLITE" ? 4 : 2);
      floatingTexts.push({
       x: ent.x,
       y: ent.y,
       text: `+${gainedCash} CASH (x${comboCount})`,
       alpha: 1.0,
       scale: 1.0,
      });
      if (window.audioSynth) window.audioSynth.playBlast();
     }
     break;
    }
   }
  }
  if (hitConsumed) bullets.splice(i, 1);
 }
 if (activeBoss && activeBoss.hp > 0) {
  activeBoss.x += activeBoss.vx;
  if (activeBoss.x < activeBoss.r + 16 || activeBoss.x > canvas.width - activeBoss.r - 16) {
   activeBoss.vx *= -1;
  }
  ctx.save();
  ctx.translate(activeBoss.x, activeBoss.y);
  ctx.fillStyle = activeBoss.color;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, activeBoss.r);
  ctx.lineTo(activeBoss.r, -activeBoss.r * 0.4);
  ctx.lineTo(activeBoss.r * 0.45, -activeBoss.r);
  ctx.lineTo(-activeBoss.r * 0.45, -activeBoss.r);
  ctx.lineTo(-activeBoss.r, -activeBoss.r * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  activeBoss.fireCooldown--;
  if (activeBoss.fireCooldown <= 0) {
   const baseCooldown = activeBoss.isMajor ? 22 : 34;
   activeBoss.fireCooldown = Math.round(baseCooldown / STAGE_DIFFICULTY_SCALE); const aimAngle = Math.atan2(jetY - activeBoss.y, jetX - activeBoss.x);
   const speed = (5.6 + Math.min(currentStage, 35) * 0.16) * STAGE_DIFFICULTY_SCALE; const spreads = activeBoss.isMajor ? [-0.22, 0, 0.22] : [0];
   for (const offset of spreads) {
    const ang = aimAngle + offset;
    enemyBullets.push({
     x: activeBoss.x,
     y: activeBoss.y + activeBoss.r,
     vx: Math.cos(ang) * speed,
     vy: Math.max(2.4, Math.sin(ang) * speed),
     dmg: Math.round(
      (activeBoss.isMajor ? 34 : 24) *
       (1 + Math.min(currentStage, 50) * 0.03 * STAGE_DIFFICULTY_SCALE)
     ),
     color: activeBoss.color,
    });
   }
  }
  if (Math.hypot(activeBoss.x - jetX, activeBoss.y - jetY) < activeBoss.r + 18) {
   damagePlayerJet(
    Math.round(32 * (1 + Math.min(currentStage, 50) * 0.035 * STAGE_DIFFICULTY_SCALE)) );
  }
 }
 for (let i = enemyBullets.length - 1; i >= 0; i--) {
  const eb = enemyBullets[i];
  eb.x += eb.vx;
  eb.y += eb.vy;
  ctx.fillStyle = eb.color;
  ctx.beginPath();
  ctx.arc(eb.x, eb.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (eb.y > canvas.height + 20) {
   enemyBullets.splice(i, 1);
   continue;
  }
  if (Math.hypot(eb.x - jetX, eb.y - jetY) < 20) {
   enemyBullets.splice(i, 1);
   damagePlayerJet(eb.dmg);
  }
 }
 for (let i = entities.length - 1; i >= 0; i--) {
  const ent = entities[i];
  ent.x += ent.vx;
  ent.y += ent.vy;
  if (ent.spin) ent.x += Math.sin(spawnFrameCounter * 0.07 + i) * 0.65;
  if (ent.x < ent.r + 12 || ent.x > canvas.width - ent.r - 12) ent.vx *= -1;
  if (ent.type === "ENEMY" && ent.y > 40 && ent.y < canvas.height * 0.65) {
   ent.fireTimer--;
   if (ent.fireTimer <= 0) {
    const baseEnemyCooldown = Math.max(36, 75 - Math.min(currentStage, 35));
    ent.fireTimer = Math.round(baseEnemyCooldown / STAGE_DIFFICULTY_SCALE);
    const ang = Math.atan2(jetY - ent.y, jetX - ent.x);
    const spd = (4.6 + Math.min(currentStage, 30) * 0.12) * STAGE_DIFFICULTY_SCALE; enemyBullets.push({
     x: ent.x,
     y: ent.y + ent.r,
     vx: Math.cos(ang) * spd,
     vy: Math.max(2.0, Math.sin(ang) * spd),
     dmg: Math.round(
      (16 + Math.min(currentStage, 30) * 0.5) *
       (1 + Math.min(currentStage, 50) * 0.02 * STAGE_DIFFICULTY_SCALE)
     ),
     color: ent.color,
    });
   }
  }
  if (ent.type === "POWERUP") {
   ctx.save();
   ctx.translate(ent.x, ent.y);
   ctx.fillStyle = ent.subType === "SHIELD" ? "#0284c7" : "#f59e0b";
   ctx.fillRect(-12, -12, 24, 24);
   ctx.fillStyle = "#ffffff";
   ctx.font = "bold 9px monospace";
   ctx.textAlign = "center";
   ctx.fillText(ent.subType === "SHIELD" ? "SHD" : "+12", 0, 3);
   ctx.restore();
  } else if (ent.type === "SATELLITE") {
   drawSatelliteObstacle(ent);
  } else {
   ctx.save();
   ctx.translate(ent.x, ent.y);
   ctx.fillStyle = ent.color;
   ctx.beginPath();
   ctx.moveTo(0, ent.r);
   ctx.lineTo(ent.r, -ent.r);
   ctx.lineTo(-ent.r, -ent.r);
   ctx.closePath();
   ctx.fill();
   ctx.restore();
  }
  if (Math.hypot(ent.x - jetX, ent.y - jetY) < ent.r + 18) {
   entities.splice(i, 1);
   if (ent.type === "POWERUP") {
    if (window.audioSynth) window.audioSynth.playPowerup();
    if (ent.subType === "SHIELD") {
     shieldActive = true;
     weaponMode = Math.random() > 0.5 ? "LASER" : "SPREAD";
    } else {
     const crateCash = earnArcadeCash(12);
     floatingTexts.push({
      x: jetX,
      y: jetY - 26,
      text: `OVERDRIVE CRATE +${crateCash} CASH`,
      alpha: 1.0,
      scale: 1.1,
     });
    }
   } else {
    damagePlayerJet(
     Math.round(
      (26 + Math.min(currentStage, 40) * 0.95) *
       (1 + Math.min(currentStage, 50) * 0.025 * STAGE_DIFFICULTY_SCALE)
     )
    );
   }
   continue;
  }
  if (ent.y > canvas.height + 40) entities.splice(i, 1);
 }
 drawPlayerJetWithThrusters();
 for (let i = particles.length - 1; i >= 0; i--) {
  const p = particles[i];
  p.x += p.vx;
  p.y += p.vy;
  p.life -= 0.03;
  if (p.life <= 0) {
   particles.splice(i, 1);
   continue;
  }
  ctx.globalAlpha = Math.max(0, p.life);
  ctx.fillStyle = p.color;
  ctx.fillRect(p.x, p.y, p.size, p.size);
 }
 ctx.globalAlpha = 1.0;
 for (let i = floatingTexts.length - 1; i >= 0; i--) {
  const ft = floatingTexts[i];
  ft.y -= 0.9;
  ft.alpha -= 0.02;
  if (ft.alpha <= 0) {
   floatingTexts.splice(i, 1);
   continue;
  }
  ctx.globalAlpha = Math.max(0, ft.alpha);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText(ft.text, ft.x, ft.y);
 }
 ctx.globalAlpha = 1.0;
 if (stageBanner.alpha > 0) {
  stageBanner.yOffset -= 0.45;
  stageBanner.alpha -= 0.014;
  ctx.save();
  ctx.globalAlpha = Math.max(0, stageBanner.alpha);
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.fillText(stageBanner.text, canvas.width / 2, stageBanner.yOffset);
  ctx.restore();
 }
 ctx.restore();
 if (gameActive && !gamePaused) {
  gameLoopId = requestAnimationFrame(runCanvasGameLoop);
 }
}
const SHARE_CONFIG = {
 // Link people tap to open your bot. Change it if your bot or direct app link is different.
 link: "https://t.me/cd_space_fighter_bot/app",
 text: "Fly with me in CD Flight Core: shoot, earn and share in the community reward pools!",
};
function shareGameInvite() {
 const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(SHARE_CONFIG.link)}&text=${encodeURIComponent(SHARE_CONFIG.text)}`;
 try {
  const tg = window.Telegram?.WebApp;
  if (tg && typeof tg.openTelegramLink === "function") {
   tg.openTelegramLink(shareUrl);
  } else {
   window.open(shareUrl, "_blank");
  }
 } catch (_) {
  window.open(shareUrl, "_blank");
 }
}
function toggleFintechSheet() {
 const sheet = document.getElementById("bottom-fintech-sheet");
 const handleText = document.getElementById("sheet-handle-text");
 sheetExpanded = !sheetExpanded;
 if (sheet) {
  sheet.classList.toggle("collapsed", !sheetExpanded);
  sheet.classList.toggle("expanded", sheetExpanded);
 }
 if (handleText) {
  handleText.innerText = sheetExpanded
   ? "▼ TAP TO CLOSE STARKNET & POOL HUB ▼"
   : "▲ TAP TO UNFOLD STARKNET & POOL HUB ▲";
 }
}
async function claimDailyPoolAd() {
 ensurePilotSessionId();
 const res = await window.CDEngine.dispatchVerifiedAdReward(false, false);
 if (!res.ok) {
  alert(res.error || NO_REWARD_MESSAGE);
  return;
 }
 alert(
  `Engagement reward pooled (70% User/Community / 30% House) for ${window.CDEngine.geo.stateName} (${window.CDEngine.getRegionId()}).`
 );
}
async function claimSundayWeeklyAd() {
 ensurePilotSessionId();
 const res = await window.CDEngine.dispatchVerifiedAdReward(true, false);
 if (!res.ok) {
  alert(res.error || NO_REWARD_MESSAGE);
  return;
 }
 alert("Weekly community reward pool ad verified and split 70% User/Community / 30% House.");
}
async function bindStarknetWalletFromUi() {
 const input = document.getElementById("starknet-wallet-input");
 const addr = input ? input.value.trim() : "";
 try {
  const res = await window.CDEngine.bindStarknetWallet(addr);
  alert(res.message || "Starknet wallet bound.");
 } catch (err) {
  alert("Wallet bind error: " + err.message);
 }
}
async function claimStarknetSettlement() {
 const amtInput = document.getElementById("starknet-withdraw-amount");
 const tokenSel = document.getElementById("starknet-withdraw-token");
 const walletInput = document.getElementById("starknet-wallet-input");
 const amount = Number(amtInput?.value || MIN_WITHDRAWAL_USD);
 const tokenSymbol = tokenSel?.value === "STRK" ? "STRK" : "USDC";
 const walletAddr = walletInput?.value?.trim() || window.CDEngine.user.starknetWalletAddress; try {
  const res = await window.CDEngine.dispatchStarknetWithdrawal(amount, tokenSymbol,
walletAddr);
  alert(`Starknet Mainnet (${tokenSymbol}) settlement dispatched!\nTx Ref: ${res.tx_reference}`);
 } catch (err) {
  alert("Settlement error: " + err.message);
 }
}
async function executeTelegramSilentAuthentication() {
 const initData = getTelegramInitDataString();
 syncTelegramPilotWelcome();
 if (!initData) return;
 try {
  const urlParams = new URLSearchParams(window.location.search);
  const refParam = urlParams.get("ref") || null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const resp = await fetch(`${window.CDEngine.backendUrl}/api/v1/auth/telegram-sync`, {
   method: "POST",
   headers: {
    "Content-Type": "application/json",
    "X-Client-Timestamp": String(Date.now()),
    "X-Telegram-Init-Data": initData,
   },
   body: JSON.stringify({
    initData,
    referred_by_token: refParam,
    country_code: window.CDEngine.geo.countryCode,
    state_code: window.CDEngine.geo.stateCode,
    state_name: window.CDEngine.geo.stateName,
   }),
   signal: controller.signal,
  });
  clearTimeout(timer);
  const data = await resp.json();
  window.CD_LOGIN_NOTE = resp.ok && data.success ? "verified" : String(data.error || `HTTP ${resp.status}`).slice(0, 110);
  if (resp.ok && data.success) {
   window.CDEngine.user.id = data.user_id || ensurePilotSessionId();
   window.CDEngine.user.synced = true;
   window.CDEngine.user.telegramId = data.telegram_id;
   userTelegramId = data.telegram_id;
   if (data.username) {
    window.CDEngine.user.username = data.username.startsWith("@")
     ? data.username
     : `@${data.username}`;
   }
   if (typeof data.real_money_wallet === "number") {
    window.CDEngine.user.realMoneyWallet = Number(data.real_money_wallet || 0);
    localStorage.setItem("cd_settled_usd_wallet",
String(window.CDEngine.user.realMoneyWallet));
   }
   window.CDEngine.user.dailyAdViews = Number(data.daily_ad_views || 0);
   remainingDailyTickets = Math.max(0, DAILY_POOL_TICKET_CAP -
window.CDEngine.user.dailyAdViews);
   userNationalTickets = Number(data.weekly_pool_vouchers || 0);
   if (typeof data.regional_tickets_held === "number") userRegionalTickets = data.regional_tickets_held;
   if (typeof data.national_tickets_held === "number") userNationalTickets = data.national_tickets_held;
   if (data.starknet_wallet_address) {
    window.CDEngine.user.starknetWalletAddress = data.starknet_wallet_address;
    userStarknetWalletAddress = data.starknet_wallet_address;
   }
   if (data.country_code) {
    window.CDEngine.geo.countryCode = data.country_code;
    window.CDEngine.geo.countryName =
     data.country_name || NATION_STATE_CATALOG[data.country_code]?.countryName || data.country_code;
   }
   if (data.state_code) {
    window.CDEngine.geo.stateCode = data.state_code;
    window.CDEngine.geo.stateName = data.state_name || data.state_code;
    window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
   }
   await window.CDEngine.syncLocationCatalog(window.CDEngine.geo.countryCode);
   syncWalletAndPoolHud();
  }
 } catch (err) {
  console.warn("[CD Debug] Telegram auth sync failed:", err);
 }
}
const syncBackendPilotSession = async () => {
 await pickBackendUrl();
 await waitForTelegramInitData(3000);
 ensurePilotSessionId();
 await executeTelegramSilentAuthentication();
 refreshDiagLine();
 if (getTelegramInitDataString() && !window.CDEngine?.user?.synced) {
  await new Promise((r) => setTimeout(r, 1500));
  await executeTelegramSilentAuthentication();
 }
};
window.addEventListener("DOMContentLoaded", async () => {
 const pilotId = ensurePilotSessionId();
 setupCanvas();
 syncScoreAndCashHud();
 syncHpAndBossHud();
 startAmbientHangarLoop();
 ensureSdkScriptLoaded(GIGAPUB_CONFIG.scriptUrl, "#gigapub-tma-sdk",
GIGAPUB_CONFIG.waitTimeoutMs);
 preloadMonetagRewardedAd("POOL", pilotId);
 if (ONCLICKA_CONFIG.enabled && ONCLICKA_CONFIG.spotId) {
  ensureSdkScriptLoaded(ONCLICKA_CONFIG.scriptUrl, "#onclicka-tma-sdk",
ONCLICKA_CONFIG.waitTimeoutMs).then(() => {
   if (typeof window.show === "function") { onclickaShowFn = window.show; return; }
   waitForGlobalFn(ONCLICKA_CONFIG.initFn,
ONCLICKA_CONFIG.waitTimeoutMs).then((initFn) => {
    if (typeof initFn === "function") {
     Promise.resolve(initFn({ id: Number(ONCLICKA_CONFIG.spotId) }))
      .then((showFn) => {
       if (typeof showFn === "function") onclickaShowFn = showFn;
      })
      .catch(() => {});
    }
   });
  });
 }
 const reviveBtn = document.getElementById("btn-revive-ad");
 if (reviveBtn) {
  reviveBtn.disabled = false;
  reviveBtn.innerText = "WATCH AD TO REVIVE (70% COMMUNITY / 30% HOUSE)";
 }
 const savedWallet = localStorage.getItem("cd_starknet_wallet") || "";
 if (savedWallet) {
  window.CDEngine.user.starknetWalletAddress = savedWallet;
  userStarknetWalletAddress = savedWallet;
 }
 try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  const geoResp = await fetch("https://ipapi.co/json/", { signal: controller.signal });
  clearTimeout(timer);
  if (geoResp.ok) {
   const geoData = await geoResp.json();
   const cc = String(geoData?.country_code || "NG").toUpperCase();
   window.CDEngine.geo.countryCode = cc;
   window.CDEngine.geo.countryName =
    geoData?.country_name || NATION_STATE_CATALOG[cc]?.countryName || cc;
   if (geoData?.region_code) window.CDEngine.geo.stateCode =
String(geoData.region_code).toUpperCase();
   if (geoData?.region) window.CDEngine.geo.stateName = String(geoData.region);
  }
 } catch (_) {}
 await window.CDEngine.syncLocationCatalog(window.CDEngine.geo.countryCode);
 syncWalletAndPoolHud();
 if (window.Telegram?.WebApp) {
  try {
   window.Telegram.WebApp.ready();
   window.Telegram.WebApp.expand();
  } catch (_) {}
 }
 syncTelegramPilotWelcome();
 await syncBackendPilotSession();
 setTimeout(() => {
  ensurePilotSessionId();
  syncBackendPilotSession();
 }, 800);
 if (canvas) {
  canvas.addEventListener("pointermove", (e) => {
   steerJetToClientX(e.clientX);
  });
  canvas.addEventListener("pointerdown", (e) => {
   steerJetToClientX(e.clientX);
  });
  canvas.addEventListener(
   "touchstart",
   (e) => {
    if (!gameActive || gamePaused) return;
    const t = e.touches?.[0] || e.changedTouches?.[0];
    if (t) steerJetToClientX(t.clientX);
   },
   { passive: true }
  );
  canvas.addEventListener(
   "touchmove",
   (e) => {
    if (!gameActive || gamePaused) return;
    if (e.cancelable) e.preventDefault();
    const t = e.touches?.[0] || e.changedTouches?.[0];
    if (t) steerJetToClientX(t.clientX);
   },
   { passive: false }
  );
 }
 window.addEventListener("resize", () => {
  if (!canvas) return;
  const prevW = canvas.width || 360;
  const rect = canvas.parentElement?.getBoundingClientRect();
  const nextW = Math.max(300, Math.floor(rect?.width || window.innerWidth || 360));
  const nextH = Math.max(420, Math.floor(rect?.height || window.innerHeight * 0.72 || 560)); canvas.width = nextW;
  canvas.height = nextH;
  jetX = Math.max(22, Math.min(nextW - 22, (jetX / prevW) * nextW));
  jetY = nextH - 92;
 });
});
