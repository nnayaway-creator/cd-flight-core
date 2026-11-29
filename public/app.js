/* ============================================================================
   CD FLIGHT CORE — COLLECTIVE DISRUPTIVE
   Telegram Mini App Engine (SN_MAIN / 70% Community Pool / 30% House)
   Global Country & State / Province / County / Region Catalog
   ============================================================================ */

const BACKEND_EDGE_URL = "https://cd-flight-core.nnayaway-creator.deno.net";
const SUPABASE_URL = "https://uywlwejnkjurmwlmlkbm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5d2x3ZWpua2p1cm13bG1sa2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NTcxMTEsImV4cCI6MjEwODMzMzExMX0.vDNLM-MufxaMBnd7-XwmDmlV27OSBj4tdGffEU7AzZI";
const TELEGRAM_BOT_URL = "https://t.me/cd_space_fighter_bot";
const TELEGRAM_WEB_APP_URL = "https://t.me/cd_space_fighter_bot/app";
const STARKNET_NETWORK_ID = "SN_MAIN";
const STARKNET_USDC_CONTRACT = "0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06c3cc4b7fff";
const STARKNET_STRK_CONTRACT = "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d";
const MIN_WITHDRAWAL_USD = 1.0;
const DAILY_POOL_TICKET_CAP = 5;
const STAGE_CYCLE_POINTS = 30000;
const TOTAL_CAMPAIGN_STAGES = 300;
const ADSGRAM_BLOCK_ID = "59836";

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const NATION_STATE_CATALOG = {
  "NG": {
    "countryCode": "NG",
    "countryName": "Nigeria",
    "regions": [
      {
        "stateCode": "AN",
        "stateName": "Anambra State"
      },
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AB",
        "stateName": "Abia State"
      },
      {
        "stateCode": "AD",
        "stateName": "Adamawa State"
      },
      {
        "stateCode": "AK",
        "stateName": "Akwa Ibom State"
      },
      {
        "stateCode": "BA",
        "stateName": "Bauchi State"
      },
      {
        "stateCode": "BY",
        "stateName": "Bayelsa State"
      },
      {
        "stateCode": "BE",
        "stateName": "Benue State"
      },
      {
        "stateCode": "BO",
        "stateName": "Borno State"
      },
      {
        "stateCode": "CR",
        "stateName": "Cross River State"
      },
      {
        "stateCode": "DE",
        "stateName": "Delta State"
      },
      {
        "stateCode": "EB",
        "stateName": "Ebonyi State"
      },
      {
        "stateCode": "ED",
        "stateName": "Edo State"
      },
      {
        "stateCode": "EK",
        "stateName": "Ekiti State"
      },
      {
        "stateCode": "EN",
        "stateName": "Enugu State"
      },
      {
        "stateCode": "FC",
        "stateName": "Abuja FCT"
      },
      {
        "stateCode": "GO",
        "stateName": "Gombe State"
      },
      {
        "stateCode": "IM",
        "stateName": "Imo State"
      },
      {
        "stateCode": "JI",
        "stateName": "Jigawa State"
      },
      {
        "stateCode": "KD",
        "stateName": "Kaduna State"
      },
      {
        "stateCode": "KN",
        "stateName": "Kano State"
      },
      {
        "stateCode": "KT",
        "stateName": "Katsina State"
      },
      {
        "stateCode": "KE",
        "stateName": "Kebbi State"
      },
      {
        "stateCode": "KO",
        "stateName": "Kogi State"
      },
      {
        "stateCode": "KW",
        "stateName": "Kwara State"
      },
      {
        "stateCode": "LA",
        "stateName": "Lagos State"
      },
      {
        "stateCode": "NA",
        "stateName": "Nasarawa State"
      },
      {
        "stateCode": "NI",
        "stateName": "Niger State"
      },
      {
        "stateCode": "OG",
        "stateName": "Ogun State"
      },
      {
        "stateCode": "ON",
        "stateName": "Ondo State"
      },
      {
        "stateCode": "OS",
        "stateName": "Osun State"
      },
      {
        "stateCode": "OY",
        "stateName": "Oyo State"
      },
      {
        "stateCode": "PL",
        "stateName": "Plateau State"
      },
      {
        "stateCode": "RI",
        "stateName": "Rivers State"
      },
      {
        "stateCode": "SO",
        "stateName": "Sokoto State"
      },
      {
        "stateCode": "TA",
        "stateName": "Taraba State"
      },
      {
        "stateCode": "YO",
        "stateName": "Yobe State"
      },
      {
        "stateCode": "ZA",
        "stateName": "Zamfara State"
      }
    ]
  },
  "US": {
    "countryCode": "US",
    "countryName": "United States",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "Global / General"
      },
      {
        "stateCode": "AL",
        "stateName": "Alabama"
      },
      {
        "stateCode": "AK",
        "stateName": "Alaska"
      },
      {
        "stateCode": "AZ",
        "stateName": "Arizona"
      },
      {
        "stateCode": "AR",
        "stateName": "Arkansas"
      },
      {
        "stateCode": "CA",
        "stateName": "California"
      },
      {
        "stateCode": "CO",
        "stateName": "Colorado"
      },
      {
        "stateCode": "CT",
        "stateName": "Connecticut"
      },
      {
        "stateCode": "DE",
        "stateName": "Delaware"
      },
      {
        "stateCode": "DC",
        "stateName": "District of Columbia"
      },
      {
        "stateCode": "FL",
        "stateName": "Florida"
      },
      {
        "stateCode": "GA",
        "stateName": "Georgia"
      },
      {
        "stateCode": "HI",
        "stateName": "Hawaii"
      },
      {
        "stateCode": "ID",
        "stateName": "Idaho"
      },
      {
        "stateCode": "IL",
        "stateName": "Illinois"
      },
      {
        "stateCode": "IN",
        "stateName": "Indiana"
      },
      {
        "stateCode": "IA",
        "stateName": "Iowa"
      },
      {
        "stateCode": "KS",
        "stateName": "Kansas"
      },
      {
        "stateCode": "KY",
        "stateName": "Kentucky"
      },
      {
        "stateCode": "LA",
        "stateName": "Louisiana"
      },
      {
        "stateCode": "ME",
        "stateName": "Maine"
      },
      {
        "stateCode": "MD",
        "stateName": "Maryland"
      },
      {
        "stateCode": "MA",
        "stateName": "Massachusetts"
      },
      {
        "stateCode": "MI",
        "stateName": "Michigan"
      },
      {
        "stateCode": "MN",
        "stateName": "Minnesota"
      },
      {
        "stateCode": "MS",
        "stateName": "Mississippi"
      },
      {
        "stateCode": "MO",
        "stateName": "Missouri"
      },
      {
        "stateCode": "MT",
        "stateName": "Montana"
      },
      {
        "stateCode": "NE",
        "stateName": "Nebraska"
      },
      {
        "stateCode": "NV",
        "stateName": "Nevada"
      },
      {
        "stateCode": "NH",
        "stateName": "New Hampshire"
      },
      {
        "stateCode": "NJ",
        "stateName": "New Jersey"
      },
      {
        "stateCode": "NM",
        "stateName": "New Mexico"
      },
      {
        "stateCode": "NY",
        "stateName": "New York"
      },
      {
        "stateCode": "NC",
        "stateName": "North Carolina"
      },
      {
        "stateCode": "ND",
        "stateName": "North Dakota"
      },
      {
        "stateCode": "OH",
        "stateName": "Ohio"
      },
      {
        "stateCode": "OK",
        "stateName": "Oklahoma"
      },
      {
        "stateCode": "OR",
        "stateName": "Oregon"
      },
      {
        "stateCode": "PA",
        "stateName": "Pennsylvania"
      },
      {
        "stateCode": "RI",
        "stateName": "Rhode Island"
      },
      {
        "stateCode": "SC",
        "stateName": "South Carolina"
      },
      {
        "stateCode": "SD",
        "stateName": "South Dakota"
      },
      {
        "stateCode": "TN",
        "stateName": "Tennessee"
      },
      {
        "stateCode": "TX",
        "stateName": "Texas"
      },
      {
        "stateCode": "UT",
        "stateName": "Utah"
      },
      {
        "stateCode": "VT",
        "stateName": "Vermont"
      },
      {
        "stateCode": "VA",
        "stateName": "Virginia"
      },
      {
        "stateCode": "WA",
        "stateName": "Washington"
      },
      {
        "stateCode": "WV",
        "stateName": "West Virginia"
      },
      {
        "stateCode": "WI",
        "stateName": "Wisconsin"
      },
      {
        "stateCode": "WY",
        "stateName": "Wyoming"
      }
    ]
  },
  "GH": {
    "countryCode": "GH",
    "countryName": "Ghana",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AH",
        "stateName": "Ashanti Region"
      },
      {
        "stateCode": "BA",
        "stateName": "Bono Region"
      },
      {
        "stateCode": "BE",
        "stateName": "Bono East Region"
      },
      {
        "stateCode": "AF",
        "stateName": "Ahafo Region"
      },
      {
        "stateCode": "CP",
        "stateName": "Central Region"
      },
      {
        "stateCode": "EP",
        "stateName": "Eastern Region"
      },
      {
        "stateCode": "AA",
        "stateName": "Greater Accra Region"
      },
      {
        "stateCode": "NE",
        "stateName": "North East Region"
      },
      {
        "stateCode": "NP",
        "stateName": "Northern Region"
      },
      {
        "stateCode": "OT",
        "stateName": "Oti Region"
      },
      {
        "stateCode": "SV",
        "stateName": "Savannah Region"
      },
      {
        "stateCode": "UE",
        "stateName": "Upper East Region"
      },
      {
        "stateCode": "UW",
        "stateName": "Upper West Region"
      },
      {
        "stateCode": "TV",
        "stateName": "Volta Region"
      },
      {
        "stateCode": "WP",
        "stateName": "Western Region"
      },
      {
        "stateCode": "WN",
        "stateName": "Western North Region"
      }
    ]
  },
  "KE": {
    "countryCode": "KE",
    "countryName": "Kenya",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "01",
        "stateName": "Baringo"
      },
      {
        "stateCode": "02",
        "stateName": "Bomet"
      },
      {
        "stateCode": "03",
        "stateName": "Bungoma"
      },
      {
        "stateCode": "04",
        "stateName": "Busia"
      },
      {
        "stateCode": "05",
        "stateName": "Elgeyo-Marakwet"
      },
      {
        "stateCode": "06",
        "stateName": "Embu"
      },
      {
        "stateCode": "07",
        "stateName": "Garissa"
      },
      {
        "stateCode": "08",
        "stateName": "Homa Bay"
      },
      {
        "stateCode": "09",
        "stateName": "Isiolo"
      },
      {
        "stateCode": "10",
        "stateName": "Kajiado"
      },
      {
        "stateCode": "11",
        "stateName": "Kakamega"
      },
      {
        "stateCode": "12",
        "stateName": "Kericho"
      },
      {
        "stateCode": "13",
        "stateName": "Kiambu"
      },
      {
        "stateCode": "14",
        "stateName": "Kilifi"
      },
      {
        "stateCode": "15",
        "stateName": "Kirinyaga"
      },
      {
        "stateCode": "16",
        "stateName": "Kisii"
      },
      {
        "stateCode": "17",
        "stateName": "Kisumu"
      },
      {
        "stateCode": "18",
        "stateName": "Kitui"
      },
      {
        "stateCode": "19",
        "stateName": "Kwale"
      },
      {
        "stateCode": "20",
        "stateName": "Laikipia"
      },
      {
        "stateCode": "21",
        "stateName": "Lamu"
      },
      {
        "stateCode": "22",
        "stateName": "Machakos"
      },
      {
        "stateCode": "23",
        "stateName": "Makueni"
      },
      {
        "stateCode": "24",
        "stateName": "Mandera"
      },
      {
        "stateCode": "25",
        "stateName": "Marsabit"
      },
      {
        "stateCode": "26",
        "stateName": "Meru"
      },
      {
        "stateCode": "27",
        "stateName": "Migori"
      },
      {
        "stateCode": "28",
        "stateName": "Mombasa"
      },
      {
        "stateCode": "29",
        "stateName": "Murang'a"
      },
      {
        "stateCode": "30",
        "stateName": "Nairobi"
      },
      {
        "stateCode": "31",
        "stateName": "Nakuru"
      },
      {
        "stateCode": "32",
        "stateName": "Nandi"
      },
      {
        "stateCode": "33",
        "stateName": "Narok"
      },
      {
        "stateCode": "34",
        "stateName": "Nyamira"
      },
      {
        "stateCode": "35",
        "stateName": "Nyandarua"
      },
      {
        "stateCode": "36",
        "stateName": "Nyeri"
      },
      {
        "stateCode": "37",
        "stateName": "Samburu"
      },
      {
        "stateCode": "38",
        "stateName": "Siaya"
      },
      {
        "stateCode": "39",
        "stateName": "Taita-Taveta"
      },
      {
        "stateCode": "40",
        "stateName": "Tana River"
      },
      {
        "stateCode": "41",
        "stateName": "Tharaka-Nithi"
      },
      {
        "stateCode": "42",
        "stateName": "Trans Nzoia"
      },
      {
        "stateCode": "43",
        "stateName": "Turkana"
      },
      {
        "stateCode": "44",
        "stateName": "Uasin Gishu"
      },
      {
        "stateCode": "45",
        "stateName": "Vihiga"
      },
      {
        "stateCode": "46",
        "stateName": "Wajir"
      },
      {
        "stateCode": "47",
        "stateName": "West Pokot"
      }
    ]
  },
  "ZA": {
    "countryCode": "ZA",
    "countryName": "South Africa",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "EC",
        "stateName": "Eastern Cape"
      },
      {
        "stateCode": "FS",
        "stateName": "Free State"
      },
      {
        "stateCode": "GP",
        "stateName": "Gauteng"
      },
      {
        "stateCode": "KZN",
        "stateName": "KwaZulu-Natal"
      },
      {
        "stateCode": "LP",
        "stateName": "Limpopo"
      },
      {
        "stateCode": "MP",
        "stateName": "Mpumalanga"
      },
      {
        "stateCode": "NC",
        "stateName": "Northern Cape"
      },
      {
        "stateCode": "NW",
        "stateName": "North West"
      },
      {
        "stateCode": "WC",
        "stateName": "Western Cape"
      }
    ]
  },
  "GB": {
    "countryCode": "GB",
    "countryName": "United Kingdom",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "ENG",
        "stateName": "England"
      },
      {
        "stateCode": "SCT",
        "stateName": "Scotland"
      },
      {
        "stateCode": "WLS",
        "stateName": "Wales"
      },
      {
        "stateCode": "NIR",
        "stateName": "Northern Ireland"
      },
      {
        "stateCode": "LND",
        "stateName": "Greater London"
      },
      {
        "stateCode": "SE",
        "stateName": "South East England"
      },
      {
        "stateCode": "SW",
        "stateName": "South West England"
      },
      {
        "stateCode": "EE",
        "stateName": "East of England"
      },
      {
        "stateCode": "WM",
        "stateName": "West Midlands"
      },
      {
        "stateCode": "EM",
        "stateName": "East Midlands"
      },
      {
        "stateCode": "YH",
        "stateName": "Yorkshire and the Humber"
      },
      {
        "stateCode": "NW",
        "stateName": "North West England"
      },
      {
        "stateCode": "NE",
        "stateName": "North East England"
      }
    ]
  },
  "DE": {
    "countryCode": "DE",
    "countryName": "Germany",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "BW",
        "stateName": "Baden-Wurttemberg"
      },
      {
        "stateCode": "BY",
        "stateName": "Bavaria"
      },
      {
        "stateCode": "BE",
        "stateName": "Berlin"
      },
      {
        "stateCode": "BB",
        "stateName": "Brandenburg"
      },
      {
        "stateCode": "HB",
        "stateName": "Bremen"
      },
      {
        "stateCode": "HH",
        "stateName": "Hamburg"
      },
      {
        "stateCode": "HE",
        "stateName": "Hesse"
      },
      {
        "stateCode": "MV",
        "stateName": "Mecklenburg-Vorpommern"
      },
      {
        "stateCode": "NI",
        "stateName": "Lower Saxony"
      },
      {
        "stateCode": "NW",
        "stateName": "North Rhine-Westphalia"
      },
      {
        "stateCode": "RP",
        "stateName": "Rhineland-Palatinate"
      },
      {
        "stateCode": "SL",
        "stateName": "Saarland"
      },
      {
        "stateCode": "SN",
        "stateName": "Saxony"
      },
      {
        "stateCode": "ST",
        "stateName": "Saxony-Anhalt"
      },
      {
        "stateCode": "SH",
        "stateName": "Schleswig-Holstein"
      },
      {
        "stateCode": "TH",
        "stateName": "Thuringia"
      }
    ]
  },
  "CA": {
    "countryCode": "CA",
    "countryName": "Canada",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AB",
        "stateName": "Alberta"
      },
      {
        "stateCode": "BC",
        "stateName": "British Columbia"
      },
      {
        "stateCode": "MB",
        "stateName": "Manitoba"
      },
      {
        "stateCode": "NB",
        "stateName": "New Brunswick"
      },
      {
        "stateCode": "NL",
        "stateName": "Newfoundland and Labrador"
      },
      {
        "stateCode": "NS",
        "stateName": "Nova Scotia"
      },
      {
        "stateCode": "ON",
        "stateName": "Ontario"
      },
      {
        "stateCode": "PE",
        "stateName": "Prince Edward Island"
      },
      {
        "stateCode": "QC",
        "stateName": "Quebec"
      },
      {
        "stateCode": "SK",
        "stateName": "Saskatchewan"
      },
      {
        "stateCode": "NT",
        "stateName": "Northwest Territories"
      },
      {
        "stateCode": "NU",
        "stateName": "Nunavut"
      },
      {
        "stateCode": "YT",
        "stateName": "Yukon"
      }
    ]
  },
  "BR": {
    "countryCode": "BR",
    "countryName": "Brazil",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AC",
        "stateName": "Acre"
      },
      {
        "stateCode": "AL",
        "stateName": "Alagoas"
      },
      {
        "stateCode": "AP",
        "stateName": "Amapa"
      },
      {
        "stateCode": "AM",
        "stateName": "Amazonas"
      },
      {
        "stateCode": "BA",
        "stateName": "Bahia"
      },
      {
        "stateCode": "CE",
        "stateName": "Ceara"
      },
      {
        "stateCode": "DF",
        "stateName": "Distrito Federal"
      },
      {
        "stateCode": "ES",
        "stateName": "Espirito Santo"
      },
      {
        "stateCode": "GO",
        "stateName": "Goias"
      },
      {
        "stateCode": "MA",
        "stateName": "Maranhao"
      },
      {
        "stateCode": "MT",
        "stateName": "Mato Grosso"
      },
      {
        "stateCode": "MS",
        "stateName": "Mato Grosso do Sul"
      },
      {
        "stateCode": "MG",
        "stateName": "Minas Gerais"
      },
      {
        "stateCode": "PA",
        "stateName": "Para"
      },
      {
        "stateCode": "PB",
        "stateName": "Paraiba"
      },
      {
        "stateCode": "PR",
        "stateName": "Parana"
      },
      {
        "stateCode": "PE",
        "stateName": "Pernambuco"
      },
      {
        "stateCode": "PI",
        "stateName": "Piaui"
      },
      {
        "stateCode": "RJ",
        "stateName": "Rio de Janeiro"
      },
      {
        "stateCode": "RN",
        "stateName": "Rio Grande do Norte"
      },
      {
        "stateCode": "RS",
        "stateName": "Rio Grande do Sul"
      },
      {
        "stateCode": "RO",
        "stateName": "Rondonia"
      },
      {
        "stateCode": "RR",
        "stateName": "Roraima"
      },
      {
        "stateCode": "SC",
        "stateName": "Santa Catarina"
      },
      {
        "stateCode": "SP",
        "stateName": "Sao Paulo"
      },
      {
        "stateCode": "SE",
        "stateName": "Sergipe"
      },
      {
        "stateCode": "TO",
        "stateName": "Tocantins"
      }
    ]
  },
  "IN": {
    "countryCode": "IN",
    "countryName": "India",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AP",
        "stateName": "Andhra Pradesh"
      },
      {
        "stateCode": "AR",
        "stateName": "Arunachal Pradesh"
      },
      {
        "stateCode": "AS",
        "stateName": "Assam"
      },
      {
        "stateCode": "BR",
        "stateName": "Bihar"
      },
      {
        "stateCode": "CG",
        "stateName": "Chhattisgarh"
      },
      {
        "stateCode": "GA",
        "stateName": "Goa"
      },
      {
        "stateCode": "GJ",
        "stateName": "Gujarat"
      },
      {
        "stateCode": "HR",
        "stateName": "Haryana"
      },
      {
        "stateCode": "HP",
        "stateName": "Himachal Pradesh"
      },
      {
        "stateCode": "JH",
        "stateName": "Jharkhand"
      },
      {
        "stateCode": "KA",
        "stateName": "Karnataka"
      },
      {
        "stateCode": "KL",
        "stateName": "Kerala"
      },
      {
        "stateCode": "MP",
        "stateName": "Madhya Pradesh"
      },
      {
        "stateCode": "MH",
        "stateName": "Maharashtra"
      },
      {
        "stateCode": "MN",
        "stateName": "Manipur"
      },
      {
        "stateCode": "ML",
        "stateName": "Meghalaya"
      },
      {
        "stateCode": "MZ",
        "stateName": "Mizoram"
      },
      {
        "stateCode": "NL",
        "stateName": "Nagaland"
      },
      {
        "stateCode": "OD",
        "stateName": "Odisha"
      },
      {
        "stateCode": "PB",
        "stateName": "Punjab"
      },
      {
        "stateCode": "RJ",
        "stateName": "Rajasthan"
      },
      {
        "stateCode": "SK",
        "stateName": "Sikkim"
      },
      {
        "stateCode": "TN",
        "stateName": "Tamil Nadu"
      },
      {
        "stateCode": "TS",
        "stateName": "Telangana"
      },
      {
        "stateCode": "TR",
        "stateName": "Tripura"
      },
      {
        "stateCode": "UP",
        "stateName": "Uttar Pradesh"
      },
      {
        "stateCode": "UK",
        "stateName": "Uttarakhand"
      },
      {
        "stateCode": "WB",
        "stateName": "West Bengal"
      },
      {
        "stateCode": "AN",
        "stateName": "Andaman and Nicobar Islands"
      },
      {
        "stateCode": "CH",
        "stateName": "Chandigarh"
      },
      {
        "stateCode": "DN",
        "stateName": "Dadra and Nagar Haveli and Daman and Diu"
      },
      {
        "stateCode": "DL",
        "stateName": "Delhi"
      },
      {
        "stateCode": "JK",
        "stateName": "Jammu and Kashmir"
      },
      {
        "stateCode": "LA",
        "stateName": "Ladakh"
      },
      {
        "stateCode": "LD",
        "stateName": "Lakshadweep"
      },
      {
        "stateCode": "PY",
        "stateName": "Puducherry"
      }
    ]
  },
  "FR": {
    "countryCode": "FR",
    "countryName": "France",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "ARA",
        "stateName": "Auvergne-Rhone-Alpes"
      },
      {
        "stateCode": "BFC",
        "stateName": "Bourgogne-Franche-Comte"
      },
      {
        "stateCode": "BRE",
        "stateName": "Brittany"
      },
      {
        "stateCode": "CVL",
        "stateName": "Centre-Val de Loire"
      },
      {
        "stateCode": "COR",
        "stateName": "Corsica"
      },
      {
        "stateCode": "GES",
        "stateName": "Grand Est"
      },
      {
        "stateCode": "HDF",
        "stateName": "Hauts-de-France"
      },
      {
        "stateCode": "IDF",
        "stateName": "Ile-de-France"
      },
      {
        "stateCode": "NOR",
        "stateName": "Normandy"
      },
      {
        "stateCode": "NAQ",
        "stateName": "Nouvelle-Aquitaine"
      },
      {
        "stateCode": "OCC",
        "stateName": "Occitanie"
      },
      {
        "stateCode": "PDL",
        "stateName": "Pays de la Loire"
      },
      {
        "stateCode": "PAC",
        "stateName": "Provence-Alpes-Cote d'Azur"
      }
    ]
  },
  "IT": {
    "countryCode": "IT",
    "countryName": "Italy",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "ABR",
        "stateName": "Abruzzo"
      },
      {
        "stateCode": "BAS",
        "stateName": "Basilicata"
      },
      {
        "stateCode": "CAL",
        "stateName": "Calabria"
      },
      {
        "stateCode": "CAM",
        "stateName": "Campania"
      },
      {
        "stateCode": "EMR",
        "stateName": "Emilia-Romagna"
      },
      {
        "stateCode": "FVG",
        "stateName": "Friuli-Venezia Giulia"
      },
      {
        "stateCode": "LAZ",
        "stateName": "Lazio"
      },
      {
        "stateCode": "LIG",
        "stateName": "Liguria"
      },
      {
        "stateCode": "LOM",
        "stateName": "Lombardy"
      },
      {
        "stateCode": "MAR",
        "stateName": "Marche"
      },
      {
        "stateCode": "MOL",
        "stateName": "Molise"
      },
      {
        "stateCode": "PMN",
        "stateName": "Piedmont"
      },
      {
        "stateCode": "PUG",
        "stateName": "Apulia"
      },
      {
        "stateCode": "SAR",
        "stateName": "Sardinia"
      },
      {
        "stateCode": "SIC",
        "stateName": "Sicily"
      },
      {
        "stateCode": "TOS",
        "stateName": "Tuscany"
      },
      {
        "stateCode": "TAA",
        "stateName": "Trentino-South Tyrol"
      },
      {
        "stateCode": "UMB",
        "stateName": "Umbria"
      },
      {
        "stateCode": "VDA",
        "stateName": "Aosta Valley"
      },
      {
        "stateCode": "VEN",
        "stateName": "Veneto"
      }
    ]
  },
  "ES": {
    "countryCode": "ES",
    "countryName": "Spain",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AN",
        "stateName": "Andalusia"
      },
      {
        "stateCode": "AR",
        "stateName": "Aragon"
      },
      {
        "stateCode": "AS",
        "stateName": "Asturias"
      },
      {
        "stateCode": "CB",
        "stateName": "Cantabria"
      },
      {
        "stateCode": "CL",
        "stateName": "Castilla y Leon"
      },
      {
        "stateCode": "CM",
        "stateName": "Castilla-La Mancha"
      },
      {
        "stateCode": "CT",
        "stateName": "Catalonia"
      },
      {
        "stateCode": "EX",
        "stateName": "Extremadura"
      },
      {
        "stateCode": "GA",
        "stateName": "Galicia"
      },
      {
        "stateCode": "IB",
        "stateName": "Balearic Islands"
      },
      {
        "stateCode": "RI",
        "stateName": "La Rioja"
      },
      {
        "stateCode": "MD",
        "stateName": "Madrid"
      },
      {
        "stateCode": "MC",
        "stateName": "Murcia"
      },
      {
        "stateCode": "NC",
        "stateName": "Navarre"
      },
      {
        "stateCode": "PV",
        "stateName": "Basque Country"
      },
      {
        "stateCode": "VC",
        "stateName": "Valencia"
      },
      {
        "stateCode": "CN",
        "stateName": "Canary Islands"
      }
    ]
  },
  "AU": {
    "countryCode": "AU",
    "countryName": "Australia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "NSW",
        "stateName": "New South Wales"
      },
      {
        "stateCode": "QLD",
        "stateName": "Queensland"
      },
      {
        "stateCode": "SA",
        "stateName": "South Australia"
      },
      {
        "stateCode": "TAS",
        "stateName": "Tasmania"
      },
      {
        "stateCode": "VIC",
        "stateName": "Victoria"
      },
      {
        "stateCode": "WA",
        "stateName": "Western Australia"
      },
      {
        "stateCode": "ACT",
        "stateName": "Australian Capital Territory"
      },
      {
        "stateCode": "NT",
        "stateName": "Northern Territory"
      }
    ]
  },
  "JP": {
    "countryCode": "JP",
    "countryName": "Japan",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "13",
        "stateName": "Tokyo"
      },
      {
        "stateCode": "27",
        "stateName": "Osaka"
      },
      {
        "stateCode": "01",
        "stateName": "Hokkaido"
      },
      {
        "stateCode": "14",
        "stateName": "Kanagawa"
      },
      {
        "stateCode": "23",
        "stateName": "Aichi"
      },
      {
        "stateCode": "26",
        "stateName": "Kyoto"
      },
      {
        "stateCode": "28",
        "stateName": "Hyogo"
      },
      {
        "stateCode": "40",
        "stateName": "Fukuoka"
      },
      {
        "stateCode": "34",
        "stateName": "Hiroshima"
      },
      {
        "stateCode": "04",
        "stateName": "Miyagi"
      },
      {
        "stateCode": "47",
        "stateName": "Okinawa"
      }
    ]
  },
  "KR": {
    "countryCode": "KR",
    "countryName": "South Korea",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "11",
        "stateName": "Seoul"
      },
      {
        "stateCode": "26",
        "stateName": "Busan"
      },
      {
        "stateCode": "27",
        "stateName": "Daegu"
      },
      {
        "stateCode": "28",
        "stateName": "Incheon"
      },
      {
        "stateCode": "29",
        "stateName": "Gwangju"
      },
      {
        "stateCode": "30",
        "stateName": "Daejeon"
      },
      {
        "stateCode": "31",
        "stateName": "Ulsan"
      },
      {
        "stateCode": "41",
        "stateName": "Gyeonggi"
      },
      {
        "stateCode": "42",
        "stateName": "Gangwon"
      },
      {
        "stateCode": "43",
        "stateName": "Chungbuk"
      },
      {
        "stateCode": "44",
        "stateName": "Chungnam"
      },
      {
        "stateCode": "45",
        "stateName": "Jeonbuk"
      },
      {
        "stateCode": "46",
        "stateName": "Jeonnam"
      },
      {
        "stateCode": "47",
        "stateName": "Gyeongbuk"
      },
      {
        "stateCode": "48",
        "stateName": "Gyeongnam"
      },
      {
        "stateCode": "49",
        "stateName": "Jeju"
      }
    ]
  },
  "MX": {
    "countryCode": "MX",
    "countryName": "Mexico",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AGU",
        "stateName": "Aguascalientes"
      },
      {
        "stateCode": "BCN",
        "stateName": "Baja California"
      },
      {
        "stateCode": "BCS",
        "stateName": "Baja California Sur"
      },
      {
        "stateCode": "CAM",
        "stateName": "Campeche"
      },
      {
        "stateCode": "CHP",
        "stateName": "Chiapas"
      },
      {
        "stateCode": "CHH",
        "stateName": "Chihuahua"
      },
      {
        "stateCode": "CMX",
        "stateName": "Mexico City"
      },
      {
        "stateCode": "COA",
        "stateName": "Coahuila"
      },
      {
        "stateCode": "COL",
        "stateName": "Colima"
      },
      {
        "stateCode": "DUR",
        "stateName": "Durango"
      },
      {
        "stateCode": "GUA",
        "stateName": "Guanajuato"
      },
      {
        "stateCode": "GRO",
        "stateName": "Guerrero"
      },
      {
        "stateCode": "HID",
        "stateName": "Hidalgo"
      },
      {
        "stateCode": "JAL",
        "stateName": "Jalisco"
      },
      {
        "stateCode": "MEX",
        "stateName": "State of Mexico"
      },
      {
        "stateCode": "MIC",
        "stateName": "Michoacan"
      },
      {
        "stateCode": "MOR",
        "stateName": "Morelos"
      },
      {
        "stateCode": "NAY",
        "stateName": "Nayarit"
      },
      {
        "stateCode": "NLE",
        "stateName": "Nuevo Leon"
      },
      {
        "stateCode": "OAX",
        "stateName": "Oaxaca"
      },
      {
        "stateCode": "PUE",
        "stateName": "Puebla"
      },
      {
        "stateCode": "QUE",
        "stateName": "Queretaro"
      },
      {
        "stateCode": "ROO",
        "stateName": "Quintana Roo"
      },
      {
        "stateCode": "SLP",
        "stateName": "San Luis Potosi"
      },
      {
        "stateCode": "SIN",
        "stateName": "Sinaloa"
      },
      {
        "stateCode": "SON",
        "stateName": "Sonora"
      },
      {
        "stateCode": "TAB",
        "stateName": "Tabasco"
      },
      {
        "stateCode": "TAM",
        "stateName": "Tamaulipas"
      },
      {
        "stateCode": "TLA",
        "stateName": "Tlaxcala"
      },
      {
        "stateCode": "VER",
        "stateName": "Veracruz"
      },
      {
        "stateCode": "YUC",
        "stateName": "Yucatan"
      },
      {
        "stateCode": "ZAC",
        "stateName": "Zacatecas"
      }
    ]
  },
  "AR": {
    "countryCode": "AR",
    "countryName": "Argentina",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "C",
        "stateName": "Buenos Aires City"
      },
      {
        "stateCode": "B",
        "stateName": "Buenos Aires Province"
      },
      {
        "stateCode": "S",
        "stateName": "Santa Fe"
      },
      {
        "stateCode": "X",
        "stateName": "Cordoba"
      },
      {
        "stateCode": "M",
        "stateName": "Mendoza"
      },
      {
        "stateCode": "T",
        "stateName": "Tucuman"
      },
      {
        "stateCode": "A",
        "stateName": "Salta"
      },
      {
        "stateCode": "E",
        "stateName": "Entre Rios"
      },
      {
        "stateCode": "H",
        "stateName": "Chaco"
      },
      {
        "stateCode": "N",
        "stateName": "Misiones"
      }
    ]
  },
  "EG": {
    "countryCode": "EG",
    "countryName": "Egypt",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "C",
        "stateName": "Cairo"
      },
      {
        "stateCode": "ALX",
        "stateName": "Alexandria"
      },
      {
        "stateCode": "GZ",
        "stateName": "Giza"
      },
      {
        "stateCode": "DK",
        "stateName": "Dakahlia"
      },
      {
        "stateCode": "SH",
        "stateName": "Sharqia"
      },
      {
        "stateCode": "KB",
        "stateName": "Qalyubia"
      },
      {
        "stateCode": "GH",
        "stateName": "Gharbia"
      },
      {
        "stateCode": "MN",
        "stateName": "Menoufia"
      },
      {
        "stateCode": "BH",
        "stateName": "Beheira"
      },
      {
        "stateCode": "IS",
        "stateName": "Ismailia"
      },
      {
        "stateCode": "PTS",
        "stateName": "Port Said"
      },
      {
        "stateCode": "S",
        "stateName": "Suez"
      },
      {
        "stateCode": "LX",
        "stateName": "Luxor"
      },
      {
        "stateCode": "ASN",
        "stateName": "Aswan"
      }
    ]
  },
  "MA": {
    "countryCode": "MA",
    "countryName": "Morocco",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "06",
        "stateName": "Casablanca-Settat"
      },
      {
        "stateCode": "04",
        "stateName": "Rabat-Sale-Kenitra"
      },
      {
        "stateCode": "07",
        "stateName": "Marrakech-Safi"
      },
      {
        "stateCode": "03",
        "stateName": "Fes-Meknes"
      },
      {
        "stateCode": "01",
        "stateName": "Tanger-Tetouan-Al Hoceima"
      },
      {
        "stateCode": "02",
        "stateName": "Oriental"
      },
      {
        "stateCode": "05",
        "stateName": "Beni Mellal-Khenifra"
      },
      {
        "stateCode": "08",
        "stateName": "Draa-Tafilalet"
      },
      {
        "stateCode": "09",
        "stateName": "Souss-Massa"
      },
      {
        "stateCode": "10",
        "stateName": "Guelmim-Oued Noun"
      },
      {
        "stateCode": "11",
        "stateName": "Laayoune-Sakia El Hamra"
      },
      {
        "stateCode": "12",
        "stateName": "Dakhla-Oued Ed-Dahab"
      }
    ]
  },
  "TZ": {
    "countryCode": "TZ",
    "countryName": "Tanzania",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "01",
        "stateName": "Arusha"
      },
      {
        "stateCode": "02",
        "stateName": "Dar es Salaam"
      },
      {
        "stateCode": "03",
        "stateName": "Dodoma"
      },
      {
        "stateCode": "04",
        "stateName": "Geita"
      },
      {
        "stateCode": "05",
        "stateName": "Iringa"
      },
      {
        "stateCode": "06",
        "stateName": "Kagera"
      },
      {
        "stateCode": "08",
        "stateName": "Kilimanjaro"
      },
      {
        "stateCode": "12",
        "stateName": "Mbeya"
      },
      {
        "stateCode": "14",
        "stateName": "Morogoro"
      },
      {
        "stateCode": "15",
        "stateName": "Mtwara"
      },
      {
        "stateCode": "16",
        "stateName": "Mwanza"
      },
      {
        "stateCode": "19",
        "stateName": "Pwani"
      },
      {
        "stateCode": "24",
        "stateName": "Tabora"
      },
      {
        "stateCode": "25",
        "stateName": "Tanga"
      }
    ]
  },
  "UG": {
    "countryCode": "UG",
    "countryName": "Uganda",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "C",
        "stateName": "Central Region"
      },
      {
        "stateCode": "E",
        "stateName": "Eastern Region"
      },
      {
        "stateCode": "N",
        "stateName": "Northern Region"
      },
      {
        "stateCode": "W",
        "stateName": "Western Region"
      },
      {
        "stateCode": "KLA",
        "stateName": "Kampala"
      },
      {
        "stateCode": "GUL",
        "stateName": "Gulu"
      },
      {
        "stateCode": "MBR",
        "stateName": "Mbarara"
      },
      {
        "stateCode": "JIN",
        "stateName": "Jinja"
      }
    ]
  },
  "RW": {
    "countryCode": "RW",
    "countryName": "Rwanda",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "01",
        "stateName": "Kigali"
      },
      {
        "stateCode": "02",
        "stateName": "Eastern Province"
      },
      {
        "stateCode": "03",
        "stateName": "Northern Province"
      },
      {
        "stateCode": "04",
        "stateName": "Southern Province"
      },
      {
        "stateCode": "05",
        "stateName": "Western Province"
      }
    ]
  },
  "ET": {
    "countryCode": "ET",
    "countryName": "Ethiopia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AA",
        "stateName": "Addis Ababa"
      },
      {
        "stateCode": "OR",
        "stateName": "Oromia"
      },
      {
        "stateCode": "AM",
        "stateName": "Amhara"
      },
      {
        "stateCode": "TI",
        "stateName": "Tigray"
      },
      {
        "stateCode": "SM",
        "stateName": "Somali"
      },
      {
        "stateCode": "AF",
        "stateName": "Afar"
      },
      {
        "stateCode": "BE",
        "stateName": "Benishangul-Gumuz"
      },
      {
        "stateCode": "GA",
        "stateName": "Gambela"
      },
      {
        "stateCode": "HA",
        "stateName": "Harari"
      },
      {
        "stateCode": "DD",
        "stateName": "Dire Dawa"
      },
      {
        "stateCode": "SI",
        "stateName": "Sidama"
      }
    ]
  },
  "AE": {
    "countryCode": "AE",
    "countryName": "United Arab Emirates",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AZ",
        "stateName": "Abu Dhabi"
      },
      {
        "stateCode": "DU",
        "stateName": "Dubai"
      },
      {
        "stateCode": "SH",
        "stateName": "Sharjah"
      },
      {
        "stateCode": "AJ",
        "stateName": "Ajman"
      },
      {
        "stateCode": "UQ",
        "stateName": "Umm Al Quwain"
      },
      {
        "stateCode": "RK",
        "stateName": "Ras Al Khaimah"
      },
      {
        "stateCode": "FU",
        "stateName": "Fujairah"
      }
    ]
  },
  "SA": {
    "countryCode": "SA",
    "countryName": "Saudi Arabia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "01",
        "stateName": "Riyadh"
      },
      {
        "stateCode": "02",
        "stateName": "Makkah"
      },
      {
        "stateCode": "03",
        "stateName": "Madinah"
      },
      {
        "stateCode": "04",
        "stateName": "Eastern Province"
      },
      {
        "stateCode": "05",
        "stateName": "Asir"
      },
      {
        "stateCode": "06",
        "stateName": "Tabuk"
      },
      {
        "stateCode": "07",
        "stateName": "Hail"
      },
      {
        "stateCode": "08",
        "stateName": "Northern Borders"
      },
      {
        "stateCode": "09",
        "stateName": "Jazan"
      },
      {
        "stateCode": "10",
        "stateName": "Najran"
      },
      {
        "stateCode": "11",
        "stateName": "Al Bahah"
      },
      {
        "stateCode": "12",
        "stateName": "Al Jawf"
      },
      {
        "stateCode": "14",
        "stateName": "Qassim"
      }
    ]
  },
  "ID": {
    "countryCode": "ID",
    "countryName": "Indonesia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "JK",
        "stateName": "Jakarta"
      },
      {
        "stateCode": "JB",
        "stateName": "West Java"
      },
      {
        "stateCode": "JT",
        "stateName": "Central Java"
      },
      {
        "stateCode": "JI",
        "stateName": "East Java"
      },
      {
        "stateCode": "YO",
        "stateName": "Yogyakarta"
      },
      {
        "stateCode": "BT",
        "stateName": "Banten"
      },
      {
        "stateCode": "BA",
        "stateName": "Bali"
      },
      {
        "stateCode": "SU",
        "stateName": "North Sumatra"
      },
      {
        "stateCode": "KI",
        "stateName": "East Kalimantan"
      },
      {
        "stateCode": "SL",
        "stateName": "South Sulawesi"
      }
    ]
  },
  "PH": {
    "countryCode": "PH",
    "countryName": "Philippines",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "00",
        "stateName": "Metro Manila (NCR)"
      },
      {
        "stateCode": "01",
        "stateName": "Ilocos Region"
      },
      {
        "stateCode": "02",
        "stateName": "Cagayan Valley"
      },
      {
        "stateCode": "03",
        "stateName": "Central Luzon"
      },
      {
        "stateCode": "4A",
        "stateName": "Calabarzon"
      },
      {
        "stateCode": "4B",
        "stateName": "Mimaropa"
      },
      {
        "stateCode": "05",
        "stateName": "Bicol Region"
      },
      {
        "stateCode": "06",
        "stateName": "Western Visayas"
      },
      {
        "stateCode": "07",
        "stateName": "Central Visayas"
      },
      {
        "stateCode": "08",
        "stateName": "Eastern Visayas"
      },
      {
        "stateCode": "11",
        "stateName": "Davao Region"
      },
      {
        "stateCode": "BAR",
        "stateName": "Bangsamoro (BARMM)"
      }
    ]
  },
  "VN": {
    "countryCode": "VN",
    "countryName": "Vietnam",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "HN",
        "stateName": "Hanoi"
      },
      {
        "stateCode": "SG",
        "stateName": "Ho Chi Minh City"
      },
      {
        "stateCode": "DN",
        "stateName": "Da Nang"
      },
      {
        "stateCode": "HP",
        "stateName": "Hai Phong"
      },
      {
        "stateCode": "CT",
        "stateName": "Can Tho"
      },
      {
        "stateCode": "BD",
        "stateName": "Binh Duong"
      },
      {
        "stateCode": "KH",
        "stateName": "Khanh Hoa"
      },
      {
        "stateCode": "TH",
        "stateName": "Thanh Hoa"
      }
    ]
  },
  "TH": {
    "countryCode": "TH",
    "countryName": "Thailand",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "10",
        "stateName": "Bangkok"
      },
      {
        "stateCode": "50",
        "stateName": "Chiang Mai"
      },
      {
        "stateCode": "20",
        "stateName": "Chonburi"
      },
      {
        "stateCode": "90",
        "stateName": "Songkhla"
      },
      {
        "stateCode": "40",
        "stateName": "Khon Kaen"
      },
      {
        "stateCode": "83",
        "stateName": "Phuket"
      }
    ]
  },
  "MY": {
    "countryCode": "MY",
    "countryName": "Malaysia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "14",
        "stateName": "Kuala Lumpur"
      },
      {
        "stateCode": "10",
        "stateName": "Selangor"
      },
      {
        "stateCode": "01",
        "stateName": "Johor"
      },
      {
        "stateCode": "07",
        "stateName": "Penang"
      },
      {
        "stateCode": "08",
        "stateName": "Perak"
      },
      {
        "stateCode": "12",
        "stateName": "Sabah"
      },
      {
        "stateCode": "13",
        "stateName": "Sarawak"
      },
      {
        "stateCode": "04",
        "stateName": "Melaka"
      },
      {
        "stateCode": "05",
        "stateName": "Negeri Sembilan"
      },
      {
        "stateCode": "06",
        "stateName": "Pahang"
      }
    ]
  },
  "SG": {
    "countryCode": "SG",
    "countryName": "Singapore",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "01",
        "stateName": "Central Singapore"
      },
      {
        "stateCode": "02",
        "stateName": "North East"
      },
      {
        "stateCode": "03",
        "stateName": "North West"
      },
      {
        "stateCode": "04",
        "stateName": "South East"
      },
      {
        "stateCode": "05",
        "stateName": "South West"
      }
    ]
  },
  "TR": {
    "countryCode": "TR",
    "countryName": "Turkey",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "34",
        "stateName": "Istanbul"
      },
      {
        "stateCode": "06",
        "stateName": "Ankara"
      },
      {
        "stateCode": "35",
        "stateName": "Izmir"
      },
      {
        "stateCode": "07",
        "stateName": "Antalya"
      },
      {
        "stateCode": "16",
        "stateName": "Bursa"
      },
      {
        "stateCode": "01",
        "stateName": "Adana"
      },
      {
        "stateCode": "42",
        "stateName": "Konya"
      },
      {
        "stateCode": "27",
        "stateName": "Gaziantep"
      }
    ]
  },
  "PL": {
    "countryCode": "PL",
    "countryName": "Poland",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "MZ",
        "stateName": "Masovian"
      },
      {
        "stateCode": "SL",
        "stateName": "Silesian"
      },
      {
        "stateCode": "MA",
        "stateName": "Lesser Poland"
      },
      {
        "stateCode": "WP",
        "stateName": "Greater Poland"
      },
      {
        "stateCode": "DS",
        "stateName": "Lower Silesian"
      },
      {
        "stateCode": "PM",
        "stateName": "Pomeranian"
      },
      {
        "stateCode": "LD",
        "stateName": "Lodz"
      },
      {
        "stateCode": "ZP",
        "stateName": "West Pomeranian"
      }
    ]
  },
  "NL": {
    "countryCode": "NL",
    "countryName": "Netherlands",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "NH",
        "stateName": "North Holland"
      },
      {
        "stateCode": "ZH",
        "stateName": "South Holland"
      },
      {
        "stateCode": "NB",
        "stateName": "North Brabant"
      },
      {
        "stateCode": "UT",
        "stateName": "Utrecht"
      },
      {
        "stateCode": "GE",
        "stateName": "Gelderland"
      },
      {
        "stateCode": "OV",
        "stateName": "Overijssel"
      },
      {
        "stateCode": "FR",
        "stateName": "Friesland"
      },
      {
        "stateCode": "GR",
        "stateName": "Groningen"
      },
      {
        "stateCode": "LI",
        "stateName": "Limburg"
      },
      {
        "stateCode": "DR",
        "stateName": "Drenthe"
      },
      {
        "stateCode": "FL",
        "stateName": "Flevoland"
      },
      {
        "stateCode": "ZE",
        "stateName": "Zeeland"
      }
    ]
  },
  "SE": {
    "countryCode": "SE",
    "countryName": "Sweden",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "AB",
        "stateName": "Stockholm"
      },
      {
        "stateCode": "O",
        "stateName": "Vastra Gotaland"
      },
      {
        "stateCode": "M",
        "stateName": "Skane"
      },
      {
        "stateCode": "C",
        "stateName": "Uppsala"
      },
      {
        "stateCode": "E",
        "stateName": "Ostergotland"
      },
      {
        "stateCode": "AC",
        "stateName": "Vasterbotten"
      },
      {
        "stateCode": "BD",
        "stateName": "Norrbotten"
      }
    ]
  },
  "NO": {
    "countryCode": "NO",
    "countryName": "Norway",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "03",
        "stateName": "Oslo"
      },
      {
        "stateCode": "46",
        "stateName": "Vestland"
      },
      {
        "stateCode": "50",
        "stateName": "Trondelag"
      },
      {
        "stateCode": "11",
        "stateName": "Rogaland"
      },
      {
        "stateCode": "31",
        "stateName": "Ostfold"
      },
      {
        "stateCode": "55",
        "stateName": "Troms"
      },
      {
        "stateCode": "56",
        "stateName": "Finnmark"
      }
    ]
  },
  "CH": {
    "countryCode": "CH",
    "countryName": "Switzerland",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "ZH",
        "stateName": "Zurich"
      },
      {
        "stateCode": "BE",
        "stateName": "Bern"
      },
      {
        "stateCode": "GE",
        "stateName": "Geneva"
      },
      {
        "stateCode": "VD",
        "stateName": "Vaud"
      },
      {
        "stateCode": "BS",
        "stateName": "Basel-Stadt"
      },
      {
        "stateCode": "TI",
        "stateName": "Ticino"
      },
      {
        "stateCode": "LU",
        "stateName": "Lucerne"
      },
      {
        "stateCode": "SG",
        "stateName": "St. Gallen"
      }
    ]
  },
  "PT": {
    "countryCode": "PT",
    "countryName": "Portugal",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "11",
        "stateName": "Lisbon"
      },
      {
        "stateCode": "13",
        "stateName": "Porto"
      },
      {
        "stateCode": "03",
        "stateName": "Braga"
      },
      {
        "stateCode": "06",
        "stateName": "Coimbra"
      },
      {
        "stateCode": "08",
        "stateName": "Faro (Algarve)"
      },
      {
        "stateCode": "14",
        "stateName": "Santarem"
      },
      {
        "stateCode": "15",
        "stateName": "Setubal"
      },
      {
        "stateCode": "30",
        "stateName": "Madeira"
      },
      {
        "stateCode": "20",
        "stateName": "Azores"
      }
    ]
  },
  "IE": {
    "countryCode": "IE",
    "countryName": "Ireland",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "D",
        "stateName": "Dublin"
      },
      {
        "stateCode": "CO",
        "stateName": "Cork"
      },
      {
        "stateCode": "G",
        "stateName": "Galway"
      },
      {
        "stateCode": "L",
        "stateName": "Limerick"
      },
      {
        "stateCode": "W",
        "stateName": "Waterford"
      },
      {
        "stateCode": "MH",
        "stateName": "Meath"
      },
      {
        "stateCode": "KE",
        "stateName": "Kildare"
      }
    ]
  },
  "BE": {
    "countryCode": "BE",
    "countryName": "Belgium",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "BRU",
        "stateName": "Brussels-Capital"
      },
      {
        "stateCode": "VLG",
        "stateName": "Flanders"
      },
      {
        "stateCode": "WAL",
        "stateName": "Wallonia"
      }
    ]
  },
  "AT": {
    "countryCode": "AT",
    "countryName": "Austria",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "9",
        "stateName": "Vienna"
      },
      {
        "stateCode": "4",
        "stateName": "Upper Austria"
      },
      {
        "stateCode": "3",
        "stateName": "Lower Austria"
      },
      {
        "stateCode": "6",
        "stateName": "Styria"
      },
      {
        "stateCode": "7",
        "stateName": "Tyrol"
      },
      {
        "stateCode": "2",
        "stateName": "Carinthia"
      },
      {
        "stateCode": "5",
        "stateName": "Salzburg"
      },
      {
        "stateCode": "8",
        "stateName": "Vorarlberg"
      },
      {
        "stateCode": "1",
        "stateName": "Burgenland"
      }
    ]
  },
  "CL": {
    "countryCode": "CL",
    "countryName": "Chile",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "RM",
        "stateName": "Santiago Metropolitan"
      },
      {
        "stateCode": "VS",
        "stateName": "Valparaiso"
      },
      {
        "stateCode": "BI",
        "stateName": "Biobio"
      },
      {
        "stateCode": "AR",
        "stateName": "Araucania"
      },
      {
        "stateCode": "AN",
        "stateName": "Antofagasta"
      },
      {
        "stateCode": "LL",
        "stateName": "Los Lagos"
      }
    ]
  },
  "CO": {
    "countryCode": "CO",
    "countryName": "Colombia",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "DC",
        "stateName": "Bogota D.C."
      },
      {
        "stateCode": "ANT",
        "stateName": "Antioquia"
      },
      {
        "stateCode": "VAC",
        "stateName": "Valle del Cauca"
      },
      {
        "stateCode": "ATL",
        "stateName": "Atlantico"
      },
      {
        "stateCode": "SAN",
        "stateName": "Santander"
      },
      {
        "stateCode": "BOL",
        "stateName": "Bolivar"
      },
      {
        "stateCode": "CUN",
        "stateName": "Cundinamarca"
      }
    ]
  },
  "PE": {
    "countryCode": "PE",
    "countryName": "Peru",
    "regions": [
      {
        "stateCode": "GLOBAL",
        "stateName": "National Corridor"
      },
      {
        "stateCode": "LIM",
        "stateName": "Lima"
      },
      {
        "stateCode": "ARE",
        "stateName": "Arequipa"
      },
      {
        "stateCode": "LAL",
        "stateName": "La Libertad"
      },
      {
        "stateCode": "CUS",
        "stateName": "Cusco"
      },
      {
        "stateCode": "PIU",
        "stateName": "Piura"
      },
      {
        "stateCode": "LAM",
        "stateName": "Lambayeque"
      }
    ]
  }
};

function buildFallbackCountryEntry(countryCode, countryName = "") {
  const cc = String(countryCode || "GL").toUpperCase().slice(0, 5);
  const label = (countryName || cc).trim();
  return {
    countryCode: cc,
    countryName: label,
    regions: [
      { stateCode: "GLOBAL", stateName: `${label} National Corridor` },
      { stateCode: "REG1", stateName: `${label} North / Region 1` },
      { stateCode": "REG2", stateName: `${label} South / Region 2` },
      { stateCode: "REG3", stateName: `${label} East / Region 3` },
      { stateCode: "REG4", stateName: `${label} West / Region 4` },
      { stateCode: "CAP", stateName: `${label} Central / Metro` },
    ],
  };
}

function ensureCountryInCatalog(countryCode, countryName = "") {
  const cc = String(countryCode || "NG").toUpperCase().slice(0, 5);
  if (!NATION_STATE_CATALOG[cc]) {
    NATION_STATE_CATALOG[cc] = buildFallbackCountryEntry(cc, countryName);
  } else if (countryName && (!NATION_STATE_CATALOG[cc].countryName || NATION_STATE_CATALOG[cc].countryName === cc)) {
    NATION_STATE_CATALOG[cc].countryName = countryName;
  }
  return NATION_STATE_CATALOG[cc];
}

function populateCountrySelector(selectedCode) {
  const countrySel = document.getElementById("pilot-country-select");
  if (!countrySel) return;
  const targetCc = String(selectedCode || window.CDEngine?.geo?.countryCode || "NG").toUpperCase();
  ensureCountryInCatalog(targetCc, window.CDEngine?.geo?.countryName || targetCc);

  const entries = Object.values(NATION_STATE_CATALOG).sort((a, b) => {
    if (a.countryCode === "NG") return -1;
    if (b.countryCode === "NG") return 1;
    return String(a.countryName).localeCompare(String(b.countryName));
  });

  countrySel.innerHTML = "";
  entries.forEach((entry) => {
    const opt = document.createElement("option");
    opt.value = entry.countryCode;
    opt.innerText = `${entry.countryName} (${entry.countryCode})`;
    countrySel.appendChild(opt);
  });
  countrySel.value = NATION_STATE_CATALOG[targetCc] ? targetCc : "NG";
}

// 30 Base Enemy Profiles (cycled every 30 stages with edition labels & darkened shades)
const BASE_ENEMY_PROFILES = [
  { slot: 1, escortName: "Ion Dart", vanguardName: "Relay Skiff", color: "#38bdf8", escortHull: "DART", vanguardHull: "SKIFF", fireMode: "SINGLE" },
  { slot: 2, escortName: "Slag Striker", vanguardName: "Cinder Pod", color: "#22d3ee", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "SINGLE" },
  { slot: 3, escortName: "Gyre Interceptor", vanguardName: "Drift Spinner", color: "#818cf8", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { slot: 4, escortName: "Helios Seeker", vanguardName: "Flare Drone", color: "#f59e0b", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { slot: 5, escortName: "Miasma Raider", vanguardName: "Rift Stalker", color: "#fb7185", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { slot: 6, escortName: "Citadel Sentinel", vanguardName: "Aegis Probe", color: "#ef4444", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { slot: 7, escortName: "Cryo Lancer", vanguardName: "Rime Wasp", color: "#34d399", escortHull: "DART", vanguardHull: "POD", fireMode: "SINGLE" },
  { slot: 8, escortName: "Shroud Wraith", vanguardName: "Mirage Node", color: "#a78bfa", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { slot: 9, escortName: "Magma Crusher", vanguardName: "Pyro Hopper", color: "#f97316", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { slot: 10, escortName: "Umbra Reaver", vanguardName: "Corona Drone", color: "#ec4899", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 11, escortName: "Nether Corsair", vanguardName: "Abyss Skiff", color: "#14b8a6", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "AIM" },
  { slot: 12, escortName: "Cipher Enforcer", vanguardName: "ZK Seeker", color: "#dc2626", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 13, escortName: "Aether Strider", vanguardName: "Flux Wasp", color: "#60a5fa", escortHull: "DART", vanguardHull: "POD", fireMode: "AIM" },
  { slot: 14, escortName: "Astral Vindicator", vanguardName: "Starlight Core", color: "#c084fc", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 15, escortName: "Titan Vanguard", vanguardName: "Forge Drone", color: "#facc15", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { slot: 16, escortName: "Singularity Hawk", vanguardName: "Eventide Orb", color: "#fb923c", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { slot: 17, escortName: "Omega Praetorian", vanguardName: "Apex Skiff", color: "#f43f5e", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { slot: 18, escortName: "Sovereign Guard", vanguardName: "Imperial Drone", color: "#e11d48", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 19, escortName: "Pulse Ravager", vanguardName: "Arc Hopper", color: "#0ea5e9", escortHull: "DART", vanguardHull: "SKIFF", fireMode: "AIM" },
  { slot: 20, escortName: "Quasar Stalker", vanguardName: "Nova Pod", color: "#06b6d4", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { slot: 21, escortName: "Prism Phantom", vanguardName: "Vector Spinner", color: "#6366f1", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { slot: 22, escortName: "Solaris Lancer", vanguardName: "Cinder Wasp", color: "#d97706", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { slot: 23, escortName: "Valkyrie Corsair", vanguardName: "Helix Skiff", color: "#e879f9", escortHull: "DART", vanguardHull: "SKIFF", fireMode: "AIM" },
  { slot: 24, escortName: "Obsidian Warden", vanguardName: "Monolith Node", color: "#f43f5e", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 25, escortName: "Tempest Striker", vanguardName: "Gale Drone", color: "#10b981", escortHull: "DART", vanguardHull: "POD", fireMode: "AIM" },
  { slot: 26, escortName: "Eon Sentinel", vanguardName: "Chrono Skiff", color: "#8b5cf6", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { slot: 27, escortName: "Inferno Reaver", vanguardName: "Blaze Spinner", color: "#ea580c", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { slot: 28, escortName: "Zenith Raider", vanguardName: "Apex Pod", color: "#ec4899", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "AIM" },
  { slot: 29, escortName: "Catalyst Enforcer", vanguardName: "Surge Skiff", color: "#3b82f6", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { slot: 30, escortName: "Dominion Dread", vanguardName: "Overlord Core", color: "#be123c", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
];

// 30 Base Boss Profiles (cycled every 30 stages with edition labels & darkened shades)
const BASE_BOSS_ROSTER = [
  { slot: 1, name: "ORBITAL SCOUT", isMajor: false, hp: 230, color: "#38bdf8" },
  { slot: 2, name: "ASTEROID WARDEN", isMajor: false, hp: 310, color: "#22d3ee" },
  { slot: 3, name: "VORTEX INTERCEPTOR", isMajor: false, hp: 400, color: "#818cf8" },
  { slot: 4, name: "SOLAR CORVETTE", isMajor: false, hp: 500, color: "#f59e0b" },
  { slot: 5, name: "NEBULA DREADNOUGHT", isMajor: false, hp: 620, color: "#fb7185" },
  { slot: 6, name: "STARK CITADEL", isMajor: true, hp: 1180, color: "#ef4444" },
  { slot: 7, name: "KRYPTON FRIGATE", isMajor: false, hp: 740, color: "#34d399" },
  { slot: 8, name: "PHANTOM CARRIER", isMajor: false, hp: 860, color: "#a78bfa" },
  { slot: 9, name: "PLASMA BASTION", isMajor: false, hp: 980, color: "#f97316" },
  { slot: 10, name: "ECLIPSE DESTROYER", isMajor: false, hp: 1120, color: "#ec4899" },
  { slot: 11, name: "VOID HARBINGER", isMajor: false, hp: 1280, color: "#14b8a6" },
  { slot: 12, name: "ZERO-KNOWLEDGE LEVIATHAN", isMajor: true, hp: 2100, color: "#dc2626" },
  { slot: 13, name: "CHRONO VALKYRIE", isMajor: false, hp: 1450, color: "#60a5fa" },
  { slot: 14, name: "ASTRAL JUGGERNAUT", isMajor: false, hp: 1620, color: "#c084fc" },
  { slot: 15, name: "HYPERION COLOSSUS", isMajor: false, hp: 1800, color: "#facc15" },
  { slot: 16, name: "SINGULARITY SERAPH", isMajor: false, hp: 2000, color: "#fb923c" },
  { slot: 17, name: "OMEGA ARCHON", isMajor: false, hp: 2220, color: "#f43f5e" },
  { slot: 18, name: "SOVEREIGN OVERLORD", isMajor: true, hp: 3250, color: "#e11d48" },
  { slot: 19, name: "PULSE CRUSHER", isMajor: false, hp: 2480, color: "#0ea5e9" },
  { slot: 20, name: "QUASAR TITAN", isMajor: false, hp: 2740, color: "#06b6d4" },
  { slot: 21, name: "PRISM MONARCH", isMajor: false, hp: 3020, color: "#6366f1" },
  { slot: 22, name: "SOLARIS BEHEMOTH", isMajor: false, hp: 3320, color: "#d97706" },
  { slot: 23, name: "VALKYRIE SENTINEL", isMajor: false, hp: 3640, color: "#e879f9" },
  { slot: 24, name: "OBSIDIAN FORTRESS", isMajor: true, hp: 4650, color: "#f43f5e" },
  { slot: 25, name: "TEMPEST SOVEREIGN", isMajor: false, hp: 4000, color: "#10b981" },
  { slot: 26, name: "EON IMPERATOR", isMajor: false, hp: 4380, color: "#8b5cf6" },
  { slot: 27, name: "INFERNO COLOSSUS", isMajor: false, hp: 4780, color: "#ea580c" },
  { slot: 28, name: "ZENITH DREADNOUGHT", isMajor: false, hp: 5200, color: "#ec4899" },
  { slot: 29, name: "CATALYST APEX", isMajor: false, hp: 5650, color: "#3b82f6" },
  { slot: 30, name: "CD CORE PRIME CITADEL", isMajor: true, hp: 7200, color: "#be123c" },
];

function getTierEditionLabel(cycleIndex) {
  const idx = Math.max(0, cycleIndex);
  if (idx < ROMAN_NUMERALS.length) {
    return `MK-${ROMAN_NUMERALS[idx]}`;
  }
  return `MK-${idx + 1}`;
}

function darkenHexColor(hexColor, factor = 1) {
  const clean = String(hexColor || "#38bdf8").replace("#", "");
  if (clean.length !== 6) return "#38bdf8";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mult = Math.max(0.45, 1 - Math.max(0, factor) * 0.085);
  const nr = Math.max(24, Math.min(255, Math.round(r * mult)));
  const ng = Math.max(24, Math.min(255, Math.round(g * mult)));
  const nb = Math.max(24, Math.min(255, Math.round(b * mult)));
  return `#${nr.toString(16).padStart(2, "0")}${ng.toString(16).padStart(2, "0")}${nb.toString(16).padStart(2, "0")}`;
}

function getStageDescriptor(stageNum) {
  const s = Math.max(1, Number(stageNum) || 1);
  const endlessLoop = Math.floor((s - 1) / TOTAL_CAMPAIGN_STAGES);
  const inCampaignStage = ((s - 1) % TOTAL_CAMPAIGN_STAGES) + 1;
  const cycleIndex = Math.floor((inCampaignStage - 1) / 30);
  const slot = ((inCampaignStage - 1) % 30) + 1;
  const edition = getTierEditionLabel(cycleIndex + endlessLoop * 10);
  const shadeDepth = cycleIndex + endlessLoop * 4;

  const baseEnemy = BASE_ENEMY_PROFILES.find((e) => e.slot === slot) || BASE_ENEMY_PROFILES[0];
  const baseBoss = BASE_BOSS_ROSTER.find((b) => b.slot === slot) || BASE_BOSS_ROSTER[0];

  const isMajorBoss = Boolean(baseBoss.isMajor || slot % 6 === 0);
  const enemyColor = darkenHexColor(baseEnemy.color, shadeDepth);
  const bossColor = darkenHexColor(baseBoss.color, shadeDepth);

  const suffix = cycleIndex > 0 ? ` ${edition}` : "";
  return {
    stageNum: s,
    inCampaignStage,
    endlessLoop,
    cycleIndex,
    slot,
    edition,
    isMajorBoss,
    enemy: {
      ...baseEnemy,
      escortName: `${baseEnemy.escortName}${suffix}`,
      vanguardName: `${baseEnemy.vanguardName}${suffix}`,
      color: enemyColor,
    },
    boss: {
      ...baseBoss,
      name: `${isMajorBoss ? "MAJOR BOSS: " : ""}${baseBoss.name} ${edition}`,
      color: bossColor,
    },
  };
}

class RetroAudioSynth {
  constructor() {
    this.ctx = null;
    this.lastLaserTime = 0;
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
    if (!this.ctx || this.ctx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - this.lastLaserTime < 95) return;
    this.lastLaserTime = nowMs;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.065);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch (_) {}
  }
  playBlast() {
    this.init();
    if (!this.ctx || this.ctx.state !== "running") return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.16);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (_) {}
  }
  playPowerup() {
    this.init();
    if (!this.ctx || this.ctx.state !== "running") return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.18);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch (_) {}
  }
  playCrash() {
    this.init();
    if (!this.ctx || this.ctx.state !== "running") return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.35);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch (_) {}
  }
}

window.audioSynth = new RetroAudioSynth();

const hasTelegramInitData = Boolean(window.Telegram?.WebApp?.initData);
let userTelegramId = null;
let userStarknetWalletAddress = null;

function isValidUuid(val) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || "").trim());
}

function generateFallbackUuid() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getUtcDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function getStageThresholdScore(stageNum) {
  return Math.max(1, Number(stageNum) || 1) * STAGE_CYCLE_POINTS;
}

function getBasePlayerHpForStage(stageNum) {
  const s = Math.max(1, Number(stageNum) || 1);
  const loopIndex = Math.floor((s - 1) / TOTAL_CAMPAIGN_STAGES);
  const inCampaign = ((s - 1) % TOTAL_CAMPAIGN_STAGES) + 1;

  if (inCampaign <= 2) {
    return 135 + inCampaign * 10 + loopIndex * 325;
  }
  if (inCampaign <= 18) {
    return 135 + inCampaign * 10 + loopIndex * 325;
  }
  if (inCampaign <= 30) {
    return 325 + (inCampaign - 19) * 15 + loopIndex * 325;
  }
  const tierBlocksAbove30 = Math.floor((inCampaign - 1) / 30);
  return 490 + (inCampaign - 30) * 12 + tierBlocksAbove30 * 110 + loopIndex * 325;
}

function getMaxPlayerHp(stageNum, hullLevel = 1) {
  return (
    getBasePlayerHpForStage(stageNum) +
    Math.max(0, Number(hullLevel || 1) - 1) * 35
  );
}

function getEnemyHpMultiplier(stageNum) {
  const s = Math.max(1, Number(stageNum) || 1);
  const loopIndex = Math.floor((s - 1) / TOTAL_CAMPAIGN_STAGES);
  const inCampaign = ((s - 1) % TOTAL_CAMPAIGN_STAGES) + 1;
  const ramp19To30 = inCampaign >= 19 ? (Math.min(inCampaign, 30) - 18) * 0.22 : 0;
  const upperRamp = inCampaign > 30 ? (inCampaign - 30) * 0.28 : 0;
  return 1 + (inCampaign - 1) * 0.16 + ramp19To30 + upperRamp + loopIndex * 45;
}

function getBossHpMultiplier(stageNum) {
  const s = Math.max(1, Number(stageNum) || 1);
  const loopIndex = Math.floor((s - 1) / TOTAL_CAMPAIGN_STAGES);
  const inCampaign = ((s - 1) % TOTAL_CAMPAIGN_STAGES) + 1;
  const ramp19To30 = inCampaign >= 19 ? (Math.min(inCampaign, 30) - 18) * 0.24 : 0;
  const upperRamp = inCampaign > 30 ? (inCampaign - 30) * 0.30 : 0;
  return 1 + (inCampaign - 1) * 0.15 + ramp19To30 + upperRamp + loopIndex * 50;
}

function getIncomingDamageMultiplier(stageNum) {
  const s = Math.max(1, Number(stageNum) || 1);
  const loopIndex = Math.floor((s - 1) / TOTAL_CAMPAIGN_STAGES);
  const inCampaign = ((s - 1) % TOTAL_CAMPAIGN_STAGES) + 1;
  const earlyPush = Math.min(inCampaign, 18) * 0.045;
  const ramp19To30 = inCampaign >= 19 ? (Math.min(inCampaign, 30) - 18) * 0.075 : 0;
  const upperRamp = inCampaign > 30 ? (inCampaign - 30) * 0.085 : 0;
  return 1 + earlyPush + ramp19To30 + upperRamp + loopIndex * 12;
}

function getPilotReferralShareUrl() {
  const base = TELEGRAM_WEB_APP_URL || TELEGRAM_BOT_URL;
  const refId = window.CDEngine?.user?.id || "";
  if (!base) return "";
  return refId ? `${base}?startapp=ref_${encodeURIComponent(refId)}` : base;
}

function syncTelegramPilotWelcome() {
  if (!window.CDEngine || !window.CDEngine.user) return;
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (tgUser?.id) {
    window.CDEngine.user.telegramId = tgUser.id;
    userTelegramId = tgUser.id;
    const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim();
    const handle = tgUser.username ? `@${tgUser.username}` : "";
    window.CDEngine.user.username = handle || fullName || `Pilot_${tgUser.id}`;
    window.CDEngine.user.displayLabel = fullName && handle
      ? `${fullName} (${handle})`
      : handle || fullName || `Pilot #${tgUser.id}`;
  } else if (!window.CDEngine.user.displayLabel) {
    window.CDEngine.user.displayLabel = window.CDEngine.user.username || "Pilot";
  }

  const welcomeEl = document.getElementById("pilot-welcome-tag");
  if (welcomeEl) {
    const label = window.CDEngine.user.displayLabel || "PILOT";
    const tgTag = window.CDEngine.user.telegramId ? ` • TG #${window.CDEngine.user.telegramId}` : "";
    welcomeEl.innerText = `WELCOME BACK, ${label}${tgTag}`;
  }
}

function ensurePilotSessionId() {
  if (!window.CDEngine || !window.CDEngine.user) return generateFallbackUuid();
  syncTelegramPilotWelcome();
  if (!isValidUuid(window.CDEngine.user.id)) {
    let savedUuid = localStorage.getItem("cd_pilot_session_uuid") || "";
    if (!isValidUuid(savedUuid)) {
      savedUuid = generateFallbackUuid();
      localStorage.setItem("cd_pilot_session_uuid", savedUuid);
    }
    window.CDEngine.user.id = savedUuid;
  }
  return window.CDEngine.user.id;
}

async function triggerAdSdkBeforeContinue(isRevive = false) {
  const monetagFn = window.show_12268390;
  if (typeof monetagFn === "function") {
    try {
      const maybePromise = monetagFn();
      if (maybePromise && typeof maybePromise.then === "function") {
        await Promise.race([
          maybePromise,
          new Promise((resolve) => setTimeout(resolve, 6500)),
        ]);
      }
      return { shown: true, network: "MONETAG" };
    } catch (_) {}
  }

  if (window.Adsgram && typeof window.Adsgram.init === "function") {
    try {
      const controller = window.Adsgram.init({ blockId: ADSGRAM_BLOCK_ID });
      if (controller && typeof controller.show === "function") {
        await Promise.race([
          controller.show(),
          new Promise((resolve) => setTimeout(resolve, 6500)),
        ]);
        return { shown: true, network: isRevive ? "ADSGRAM_REVIVE" : "ADSGRAM" };
      }
    } catch (_) {}
  }

  return { shown: false, network: hasTelegramInitData ? "ADSGRAM" : "MONETAG" };
}

class CDFlightEngine {
  constructor() {
    this.backendUrl = BACKEND_EDGE_URL;
    this.supabase = window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) || null;
    this.telegramBotUrl = TELEGRAM_BOT_URL;
    this.telegramWebAppUrl = TELEGRAM_WEB_APP_URL;
    this.network = STARKNET_NETWORK_ID;
    this.user = {
      id: null,
      telegramId: null,
      username: "TMA_Pilot",
      displayLabel: "Pilot",
      starknetWalletAddress: "",
      realMoneyWallet: Number(localStorage.getItem("cd_settled_usd_wallet") || "0") || 0.0,
      dailyAdViews: 0,
      lastAdLocalDate: getUtcDateStr(),
      currentEnergy: 500,
    };
    this.geo = {
      countryCode: "NG",
      countryName: "Nigeria",
      stateCode: "AN",
      stateName: "Anambra State",
      regionId: "NG:AN",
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
    const localEntry = ensureCountryInCatalog(cc, this.geo.countryName);
    populateCountrySelector(cc);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const resp = await fetch(
        `${this.backendUrl}/api/v1/meta/location-data?country=${encodeURIComponent(cc)}`,
        { signal: controller.signal },
      );
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        if (data?.countryCode) {
          const apiCc = String(data.countryCode).toUpperCase().slice(0, 5);
          const apiCn = data.countryName || localEntry.countryName || apiCc;
          this.geo.countryCode = apiCc;
          this.geo.countryName = apiCn;
          const regions = Array.isArray(data.regions) && data.regions.length > 0
            ? data.regions
            : ensureCountryInCatalog(apiCc, apiCn).regions;
          NATION_STATE_CATALOG[apiCc] = { countryCode: apiCc, countryName: apiCn, regions };
          populateCountrySelector(apiCc);
          populateStateRegionSelector(apiCc, regions);
          return;
        }
      }
    } catch (_) {}

    populateStateRegionSelector(localEntry.countryCode, localEntry.regions);
  }

  _applyLocalAdFallback(isSundayGrand, isRevive) {
    const communityCredit = Number((0.002 * 0.7).toFixed(6));
    if (isRevive) {
      this.user.realMoneyWallet = Number(
        (Number(this.user.realMoneyWallet || 0) + communityCredit).toFixed(6),
      );
    } else if (!isSundayGrand) {
      this.user.dailyAdViews = Math.min(
        DAILY_POOL_TICKET_CAP,
        Number(this.user.dailyAdViews || 0) + 1,
      );
      remainingDailyTickets = Math.max(0, DAILY_POOL_TICKET_CAP - this.user.dailyAdViews);
      userRegionalTickets += 1;
      userNationalTickets += 1;
    } else {
      userNationalTickets += 1;
    }
    localStorage.setItem("cd_settled_usd_wallet", String(this.user.realMoneyWallet));
    syncWalletAndPoolHud();
  }

  async dispatchVerifiedAdReward(isSundayGrand = false, isRevive = false) {
    const pilotId = ensurePilotSessionId();
    const sdkMeta = await triggerAdSdkBeforeContinue(isRevive);
    const eventId = `TMA-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const adType = isRevive
      ? "RESPAWN_REVIVE"
      : isSundayGrand
        ? "SUNDAY_WEEKLY"
        : "DAILY_REGIONAL";

    const payload = {
      event_id: eventId,
      user_id: pilotId,
      ad_type: adType,
      is_revive: Boolean(isRevive),
      ad_network: sdkMeta.network,
      country_code: this.geo.countryCode,
      country_name: this.geo.countryName,
      state_code: this.geo.stateCode,
      state_name: this.geo.stateName,
      local_date: getUtcDateStr(),
      gross_revenue_usd: 0.002,
      timestamp: Date.now(),
    };

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const resp = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Timestamp": String(Date.now()),
          "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      const result = await resp.json().catch(() => ({}));
      if (!resp.ok || result.error) {
        this._applyLocalAdFallback(isSundayGrand, isRevive);
        return { ok: true, result: { ...result, fallback: true, sdkShown: sdkMeta.shown } };
      }

      if (typeof result.real_money_wallet === "number") {
        this.user.realMoneyWallet = result.real_money_wallet;
      } else if (isRevive && typeof result.player_revive_credit === "number") {
        this.user.realMoneyWallet = Number(
          (Number(this.user.realMoneyWallet || 0) + Number(result.player_revive_credit)).toFixed(6),
        );
      }

      if (!isRevive && !isSundayGrand) {
        if (typeof result.daily_ad_views === "number") {
          this.user.dailyAdViews = result.daily_ad_views;
        } else {
          this.user.dailyAdViews = Number(this.user.dailyAdViews || 0) + 1;
        }
        remainingDailyTickets = Math.max(0, DAILY_POOL_TICKET_CAP - this.user.dailyAdViews);
        userRegionalTickets += 1;
        userNationalTickets += 1;
      } else if (!isRevive && isSundayGrand) {
        userNationalTickets += 1;
      }

      localStorage.setItem("cd_settled_usd_wallet", String(this.user.realMoneyWallet));
      syncWalletAndPoolHud();
      return { ok: true, result: { ...result, sdkShown: sdkMeta.shown } };
    } catch (_) {
      this._applyLocalAdFallback(isSundayGrand, isRevive);
      return { ok: true, result: { fallback: true, sdkShown: sdkMeta.shown } };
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
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const resp = await fetch(`${this.backendUrl}/api/v1/auth/bind-starknet-wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Timestamp": String(Date.now()),
          "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "",
        },
        body: JSON.stringify({
          user_id: pilotId,
          starknet_address: cleanAddr,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.success) {
        return data;
      }
    } catch (_) {}

    return { success: true, message: "Starknet wallet bound for session." };
  }

  async dispatchStarknetWithdrawal(amount, tokenSymbol = "USDC", walletOverride = "") {
    const numAmt = Number(amount);
    const sym = tokenSymbol === "STRK" ? "STRK" : "USDC";
    const walletAddr = String(walletOverride || this.user.starknetWalletAddress || "")
      .trim()
      .toLowerCase();
    const pilotId = ensurePilotSessionId();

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
        "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "",
      },
      body: JSON.stringify({
        user_id: pilotId,
        amount: numAmt,
        tokenSymbol: sym,
        starknet_address: walletAddr,
      }),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.success) {
      throw new Error(data.error || "Starknet settlement failed.");
    }

    if (typeof data.remaining_balance === "number") {
      this.user.realMoneyWallet = data.remaining_balance;
    } else {
      this.user.realMoneyWallet = Math.max(0, Number(this.user.realMoneyWallet || 0) - numAmt);
    }
    localStorage.setItem("cd_settled_usd_wallet", String(this.user.realMoneyWallet));
    syncWalletAndPoolHud();
    return data;
  }
}

window.CDEngine = new CDFlightEngine();

/* ============================================================================
   GAMEPLAY STATE (30,000 PTS PER STAGE, 300 STAGES + ENDLESS LOOP BEYOND 300)
   ============================================================================ */
let canvas = null;
let ctx = null;
let gameLoopId = null;
let ambientLoopId = null;
let gameActive = false;
let gamePaused = false;
let hasDefeatedThisRun = false;
let reviveUsedThisRun = false;
let highScore = Number(localStorage.getItem("cd_jet_high_score") || "0") || 0;
let arcadeCash = Number(localStorage.getItem("cd_jet_arcade_cash") || "0") || 0;
let liveScore = 0;
let comboCount = 1;
let comboDecayTimer = 0;
let currentStage = 1;
let stageBanner = { text: "", alpha: 0, yOffset: 0 };
let playerMaxHp = getMaxPlayerHp(1, 1);
let playerHp = playerMaxHp;
let playerInvulnFrames = 0;
let screenShakeFrames = 0;
let jetX = 180;
let jetY = 480;
let momentumSpeed = 3.1;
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

function refreshReviveButtonState() {
  const reviveBtn = document.getElementById("btn-revive-ad");
  if (!reviveBtn) return;
  if (!hasDefeatedThisRun) {
    reviveBtn.disabled = true;
    reviveBtn.innerText = "REVIVE AVAILABLE AFTER DEFEAT";
    return;
  }
  if (reviveUsedThisRun) {
    reviveBtn.disabled = true;
    reviveBtn.innerText = "REVIVE ALREADY USED THIS RUN";
    return;
  }
  reviveBtn.disabled = false;
  reviveBtn.innerText = "WATCH AD TO REVIVE (70% PILOT / 30% HOUSE)";
}

function setupCanvas() {
  canvas = document.getElementById("game-canvas");
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  const rect = canvas.parentElement?.getBoundingClientRect();
  canvas.width = Math.max(300, Math.floor(rect?.width || window.innerWidth || 360));
  canvas.height = Math.max(420, Math.floor(rect?.height || window.innerHeight * 0.72 || 560));
  jetX = canvas.width / 2;
  jetY = canvas.height - 95;
  if (stars.length === 0) {
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.9 + 0.5,
        speed: Math.random() * 2.1 + 0.7,
        alpha: Math.random() * 0.75 + 0.25,
      });
    }
  }
}

function getArmoryCost(itemKey) {
  const lvl = Number(window.CDEngine.armory[itemKey] || 1);
  if (itemKey === "laser") return 550 * lvl;
  if (itemKey === "hull") return 700 * lvl;
  if (itemKey === "repair") return 350 + currentStage * 60;
  if (itemKey === "shield") return 800 * lvl;
  if (itemKey === "magnet") return 650 * lvl;
  if (itemKey === "combo_tech") return 750 * lvl;
  return 550;
}

function earnArcadeCash(baseAmount) {
  const comboTechLvl = Number(window.CDEngine.armory.combo_tech || 1);
  const stageBonus = 1 + Math.min(currentStage, TOTAL_CAMPAIGN_STAGES) * 0.015;
  const multiplier = (1 + Math.max(0, comboTechLvl - 1) * 0.1) * stageBonus;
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
  window.audioSynth?.init();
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
    playerHp = Math.min(playerMaxHp, Math.round(playerHp + playerMaxHp * 0.30));
  } else if (window.CDEngine.armory[itemKey] !== undefined) {
    arcadeCash -= cost;
    localStorage.setItem("cd_jet_arcade_cash", String(arcadeCash));
    window.CDEngine.armory[itemKey] += 1;
    if (itemKey === "hull") {
      const prevMax = playerMaxHp;
      playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
      playerHp = Math.min(playerMaxHp, playerHp + Math.max(0, playerMaxHp - prevMax));
    }
    if (itemKey === "shield") {
      shieldActive = true;
    }
  }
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
  if (hpLabel) {
    hpLabel.innerText = `HP ${Math.max(0, Math.ceil(playerHp))}/${playerMaxHp}`;
  }
  const hpFill = document.getElementById("hud-hp-fill");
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
  const cc = String(countryCode || window.CDEngine?.geo?.countryCode || "NG").toUpperCase();
  populateCountrySelector(cc);
  const countrySel = document.getElementById("pilot-country-select");
  if (countrySel) {
    countrySel.value = cc;
  }
  const stateSel = document.getElementById("pilot-state-select");
  if (!stateSel) return;
  const catalogEntry = ensureCountryInCatalog(cc, window.CDEngine?.geo?.countryName || cc);
  const list =
    Array.isArray(regionsList) && regionsList.length > 0
      ? regionsList
      : catalogEntry.regions;
  stateSel.innerHTML = "";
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
  const selectedRegion = list.find((r) => r.stateCode === stateSel.value) || list[0];
  window.CDEngine.geo.countryCode = cc;
  window.CDEngine.geo.countryName = catalogEntry.countryName || cc;
  window.CDEngine.geo.stateCode = stateSel.value;
  window.CDEngine.geo.stateName = selectedRegion?.stateName || "National Corridor";
  window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
  syncLocationAndPoolHud();
}

async function handleNationOrStateChange() {
  window.audioSynth?.init();
  const countrySel = document.getElementById("pilot-country-select");
  const stateSel = document.getElementById("pilot-state-select");
  const cc = (countrySel?.value || "NG").toUpperCase();
  const catalogEntry = ensureCountryInCatalog(cc, window.CDEngine.geo.countryName || cc);
  if (cc !== window.CDEngine.geo.countryCode) {
    window.CDEngine.geo.countryCode = cc;
    window.CDEngine.geo.countryName = catalogEntry.countryName;
    await window.CDEngine.syncLocationCatalog(cc);
  }
  const activeEntry = ensureCountryInCatalog(cc, window.CDEngine.geo.countryName || cc);
  const sc = (stateSel?.value || "GLOBAL").toUpperCase();
  const matched =
    activeEntry.regions.find((r) => r.stateCode === sc) || activeEntry.regions[0];
  window.CDEngine.geo.stateCode = matched?.stateCode || sc;
  window.CDEngine.geo.stateName = matched?.stateName || sc;
  window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
  syncLocationAndPoolHud();
}

/* ============================================================================
   STAGE BOSS GATE (DEFEAT BOSS AFTER HITTING 30,000 * STAGE TO ADVANCE)
   ============================================================================ */
function _spawnBossForStage(stageNum) {
  const desc = getStageDescriptor(stageNum);
  const bossMult = getBossHpMultiplier(stageNum);
  const scaledHp = Math.round(desc.boss.hp * bossMult);
  const isMajor = desc.isMajorBoss;

  activeBoss = {
    stage: stageNum,
    name: `${desc.boss.name} [S${stageNum}${stageNum > TOTAL_CAMPAIGN_STAGES ? "∞" : ""}]`,
    isMajor,
    hp: scaledHp,
    maxHp: scaledHp,
    color: desc.boss.color,
    x: (canvas?.width || 360) / 2,
    y: 88,
    r: isMajor ? 40 : 30,
    vx: (isMajor ? 3.2 : 2.45) * (Math.random() > 0.5 ? 1 : -1),
    fireCooldown: isMajor ? 28 : 40,
  };

  stageBanner.text = `STAGE ${stageNum} BOSS: ${desc.boss.name} — DEFEAT TO ADVANCE!`;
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
  const baseCash = bossObj.isMajor ? 260 : 110;
  const stageScalingFactor = 1 + (bossObj.stage - 1) * 0.012;
  const cashEarned = earnArcadeCash(Math.round(baseCash * stageScalingFactor));
  addLiveScore(bossObj.isMajor ? 1500 : 750);
  floatingTexts.push({
    x: bossObj.x,
    y: bossObj.y,
    text: `BOSS CLEARED! +${cashEarned} CASH & +15% HEAL`,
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
    playerInvulnFrames = 28;
    floatingTexts.push({
      x: jetX,
      y: jetY - 24,
      text: "SHIELD ABSORBED HIT!",
      alpha: 1.0,
      scale: 1.0,
    });
    return;
  }
  playerHp = Math.max(0, playerHp - amount);
  playerInvulnFrames = 28;
  screenShakeFrames = 13;
  comboCount = 1;
  if (window.audioSynth) window.audioSynth.playCrash();
  syncHpAndBossHud();
  if (playerHp <= 0) {
    triggerGameOverOverlay();
  }
}

function triggerGameOverOverlay() {
  gameActive = false;
  hasDefeatedThisRun = true;
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "1";
    overlay.classList.remove("pointer-events-none");
  }
  refreshReviveButtonState();
}

async function watchAdToReviveJet() {
  window.audioSynth?.init();
  if (!hasDefeatedThisRun) {
    refreshReviveButtonState();
    return;
  }
  if (reviveUsedThisRun) {
    refreshReviveButtonState();
    return;
  }
  const btn = document.getElementById("btn-revive-ad");
  if (btn) {
    btn.disabled = true;
    btn.innerText = "LOADING AD TO CONTINUE...";
  }
  const res = await window.CDEngine.dispatchVerifiedAdReward(false, true);
  if (!res.ok) {
    refreshReviveButtonState();
    return;
  }
  if (ambientLoopId) cancelAnimationFrame(ambientLoopId);
  reviveUsedThisRun = true;
  hasDefeatedThisRun = false;
  playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
  playerHp = Math.max(65, Math.round(playerMaxHp * 0.6));
  playerInvulnFrames = 75;
  enemyBullets = [];
  gameActive = true;
  gamePaused = false;
  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "0";
    overlay.classList.add("pointer-events-none");
  }
  refreshReviveButtonState();
  syncHpAndBossHud();
  syncWalletAndPoolHud();
  runCanvasGameLoop();
}

function _spawnWaveEntity(desc, yPos = -36) {
  if (!canvas) return;
  const roll = Math.random();
  const isPowerup = roll > 0.89;
  const isSatellite = !isPowerup && roll > 0.58;
  const isVanguard = !isPowerup && !isSatellite && roll > 0.34;

  const slot = desc.slot;
  const baseEnemyHp = isVanguard ? 26 + slot * 8 : 18 + slot * 6;
  const hp = isPowerup ? 1 : Math.max(1, Math.round(baseEnemyHp * getEnemyHpMultiplier(currentStage)));
  const speedDrift = 1.8 + Math.min(currentStage, 45) * 0.14;

  entities.push({
    x: Math.random() * (canvas.width - 56) + 28,
    y: yPos,
    vx: (Math.random() - 0.5) * speedDrift,
    vy: momentumSpeed * (isPowerup ? 0.88 : isSatellite ? 0.95 : 1.15),
    type: isPowerup ? "POWERUP" : isSatellite ? "SATELLITE" : "ENEMY",
    subType: isPowerup
      ? Math.random() > 0.5
        ? "SHIELD"
        : "OVERDRIVE_CRATE"
      : isSatellite
        ? "SOLAR_SAT"
        : isVanguard
          ? desc.enemy.vanguardHull
          : desc.enemy.escortHull,
    label: isPowerup
      ? ""
      : isSatellite
        ? "Orbital Sat"
        : isVanguard
          ? desc.enemy.vanguardName
          : desc.enemy.escortName,
    color: isPowerup ? "#10b981" : isSatellite ? "#38bdf8" : desc.enemy.color,
    r: isPowerup ? 15 : isSatellite ? 18 : isVanguard ? 18 : 15,
    spin: (Math.random() - 0.5) * 0.08,
    hp,
    maxHp: hp,
  });
}

function startJetGame() {
  window.audioSynth?.init();
  ensurePilotSessionId();
  setupCanvas();
  if (ambientLoopId) cancelAnimationFrame(ambientLoopId);
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  gameActive = true;
  gamePaused = false;
  hasDefeatedThisRun = false;
  reviveUsedThisRun = false;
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
  playerInvulnFrames = 40;

  const initialDesc = getStageDescriptor(1);
  _spawnWaveEntity(initialDesc, -30);
  _spawnWaveEntity(initialDesc, -95);
  _spawnWaveEntity(initialDesc, -160);

  stageBanner.text = `SORTIE LAUNCHED — ${window.CDEngine.user.displayLabel}`;
  stageBanner.alpha = 1.0;
  stageBanner.yOffset = canvas.height * 0.45;
  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "0";
    overlay.classList.add("pointer-events-none");
  }
  const pauseMenu = document.getElementById("pause-menu-overlay");
  if (pauseMenu) pauseMenu.classList.add("hidden");
  refreshReviveButtonState();
  syncScoreAndCashHud();
  syncHpAndBossHud();
  runCanvasGameLoop();
}

function restartGameSession() {
  window.audioSynth?.init();
  const pauseMenu = document.getElementById("pause-menu-overlay");
  if (pauseMenu) pauseMenu.classList.add("hidden");
  gameActive = false;
  gamePaused = false;
  startJetGame();
}

function toggleGamePause() {
  window.audioSynth?.init();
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
  ctx.lineTo(20, 13);
  ctx.lineTo(0, 7);
  ctx.lineTo(-20, 13);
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
    jetX = canvas.width / 2 + Math.sin(spawnFrameCounter * 0.025) * Math.min(48, canvas.width * 0.14);
    jetY = canvas.height - 105;
    ctx.fillStyle = "#04060d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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
      ambientSat.y = 60;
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
  if (liveScore >= currentThreshold && !activeBoss && !bossDefeatedForStage[currentStage]) {
    if (!bossSpawnedForStage[currentStage]) {
      bossSpawnedForStage[currentStage] = true;
      _spawnBossForStage(currentStage);
    }
  } else if (
    liveScore >= currentThreshold &&
    !activeBoss &&
    bossDefeatedForStage[currentStage]
  ) {
    currentStage += 1;
    const prevMax = playerMaxHp;
    playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
    if (playerMaxHp > prevMax) {
      playerHp = Math.min(playerMaxHp, playerHp + Math.round((playerMaxHp - prevMax) * 0.5));
    }
    const isEndless = currentStage > TOTAL_CAMPAIGN_STAGES;
    const displayCycleStage = ((currentStage - 1) % TOTAL_CAMPAIGN_STAGES) + 1;
    stageBanner.text = isEndless
      ? `STAGE ${currentStage} (CYCLE ${displayCycleStage} / ENDLESS)`
      : `STAGE ${currentStage} OF ${TOTAL_CAMPAIGN_STAGES}`;
    stageBanner.alpha = 1.0;
    stageBanner.yOffset = canvas.height / 2;
    syncHpAndBossHud();
  }

  const desc = getStageDescriptor(currentStage);
  momentumSpeed = Math.min(10.5, 3.15 + Math.min(currentStage, 90) * 0.085);

  const stageNode = document.getElementById("hud-stage-name");
  if (stageNode) {
    stageNode.innerText =
      currentStage > TOTAL_CAMPAIGN_STAGES
        ? `STAGE ${currentStage} / ∞`
        : `STAGE ${currentStage} / ${TOTAL_CAMPAIGN_STAGES}`;
  }

  spawnFrameCounter++;
  if (comboDecayTimer > 0) {
    comboDecayTimer--;
    if (comboDecayTimer === 0) comboCount = 1;
  }
  if (playerInvulnFrames > 0) playerInvulnFrames--;

  ctx.save();
  if (screenShakeFrames > 0) {
    screenShakeFrames--;
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  }
  ctx.fillStyle = "#04060d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const st of stars) {
    st.y += st.speed * (momentumSpeed * 0.35);
    if (st.y > canvas.height) {
      st.y = -4;
      st.x = Math.random() * canvas.width;
    }
    ctx.globalAlpha = st.alpha;
    ctx.fillStyle = desc.enemy.color;
    ctx.fillRect(st.x, st.y, st.r, st.r);
  }
  ctx.globalAlpha = 1.0;

  const fireInterval = Math.max(8, 15 - Math.floor((window.CDEngine.armory.laser || 1) * 0.75));
  if (spawnFrameCounter % fireInterval === 0) {
    const dmg = 14 + ((window.CDEngine.armory.laser || 1) - 1) * 4;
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
    if (window.audioSynth) window.audioSynth.playLaser();
  }

  const spawnInterval = Math.max(8, Math.round(22 - Math.min(currentStage, 30) * 0.45));
  if (spawnFrameCounter % spawnInterval === 0) {
    _spawnWaveEntity(desc, -36);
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
        if (activeBoss.hp <= 0) {
          handleBossDefeated(activeBoss);
        }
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
            comboDecayTimer = 175;
            addLiveScore(400 * comboCount);
            const baseCash = ent.type === "SATELLITE" ? 12 : 8;
            const stageCashFactor = 1 + (currentStage - 1) * 0.01;
            const gainedCash = earnArcadeCash(Math.round(baseCash * comboCount * stageCashFactor));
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
      activeBoss.fireCooldown = activeBoss.isMajor ? 28 : 40;
      const aimAngle = Math.atan2(jetY - activeBoss.y, jetX - activeBoss.x);
      const speed = 5.2 + Math.min(currentStage, 60) * 0.12;
      const dmgMult = getIncomingDamageMultiplier(currentStage);
      enemyBullets.push({
        x: activeBoss.x,
        y: activeBoss.y + activeBoss.r,
        vx: Math.cos(aimAngle) * (speed * 0.55),
        vy: Math.max(4.0, Math.sin(aimAngle) * speed),
        dmg: Math.round((activeBoss.isMajor ? 34 : 24) * dmgMult),
        color: activeBoss.color,
      });
    }

    if (Math.hypot(activeBoss.x - jetX, activeBoss.y - jetY) < activeBoss.r + 18) {
      damagePlayerJet(Math.round(30 * getIncomingDamageMultiplier(currentStage)));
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
    if (ent.spin) {
      ent.spin += 0.04;
      ent.x += Math.sin(spawnFrameCounter * 0.06 + i) * 0.75;
    }
    if (ent.x < ent.r + 12 || ent.x > canvas.width - ent.r - 12) {
      ent.vx *= -1;
    }

    if (ent.type === "POWERUP") {
      ctx.save();
      ctx.translate(ent.x, ent.y);
      ctx.fillStyle = ent.subType === "SHIELD" ? "#0284c7" : "#f59e0b";
      ctx.fillRect(-12, -12, 24, 24);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText(ent.subType === "SHIELD" ? "SHD" : "+50", 0, 3);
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
          const baseCrateCash = 50;
          const stageCrateFactor = 1 + (currentStage - 1) * 0.012;
          const crateCash = earnArcadeCash(Math.round(baseCrateCash * stageCrateFactor));
          floatingTexts.push({
            x: jetX,
            y: jetY - 26,
            text: `OVERDRIVE CRATE +${crateCash} CASH`,
            alpha: 1.0,
            scale: 1.1,
          });
        }
      } else {
        const baseHit = ent.type === "SATELLITE" ? 26 : 22;
        damagePlayerJet(Math.round(baseHit * getIncomingDamageMultiplier(currentStage)));
      }
      continue;
    }

    if (ent.y > canvas.height + 40) {
      entities.splice(i, 1);
    }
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
    ctx.globalAlpha = 1.0;
  }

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
    ctx.globalAlpha = 1.0;
  }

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

/* ============================================================================
   UI & STARKNET / POOL / AD HANDLERS
   ============================================================================ */
function toggleFintechSheet() {
  window.audioSynth?.init();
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
  window.audioSynth?.init();
  ensurePilotSessionId();
  const res = await window.CDEngine.dispatchVerifiedAdReward(false, false);
  if (!res.ok) {
    alert("Ad pool credit failed: " + res.error);
    return;
  }
  alert(
    `Verified pool ad credited for ${window.CDEngine.geo.stateName} (${window.CDEngine.getRegionId()}).`,
  );
}

async function claimSundayWeeklyAd() {
  window.audioSynth?.init();
  ensurePilotSessionId();
  const res = await window.CDEngine.dispatchVerifiedAdReward(true, false);
  if (!res.ok) {
    alert("Weekly pool ad credit failed: " + res.error);
    return;
  }
  alert("Weekly Community Pool ad credited!");
}

async function bindStarknetWalletFromUi() {
  window.audioSynth?.init();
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
  window.audioSynth?.init();
  const amtInput = document.getElementById("starknet-withdraw-amount");
  const tokenSel = document.getElementById("starknet-withdraw-token");
  const walletInput = document.getElementById("starknet-wallet-input");
  const amount = Number(amtInput?.value || MIN_WITHDRAWAL_USD);
  const tokenSymbol = tokenSel?.value === "STRK" ? "STRK" : "USDC";
  const walletAddr = walletInput?.value?.trim() || window.CDEngine.user.starknetWalletAddress;
  try {
    const res = await window.CDEngine.dispatchStarknetWithdrawal(amount, tokenSymbol, walletAddr);
    alert(
      `Starknet Mainnet (${tokenSymbol}) settlement dispatched!\nTx Ref: ${res.tx_reference}`,
    );
  } catch (err) {
    alert("Settlement error: " + err.message);
  }
}

async function executeTelegramSilentAuthentication() {
  const initData = window.Telegram?.WebApp?.initData || "";
  syncTelegramPilotWelcome();
  if (!initData) return;
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get("ref") || null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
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
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.success) {
      if (isValidUuid(data.user_id)) {
        window.CDEngine.user.id = data.user_id;
        localStorage.setItem("cd_pilot_session_uuid", data.user_id);
      } else {
        ensurePilotSessionId();
      }
      window.CDEngine.user.telegramId = data.telegram_id;
      userTelegramId = data.telegram_id;
      if (data.username) {
        window.CDEngine.user.username = data.username.startsWith("@")
          ? data.username
          : `@${data.username}`;
      }
      if (typeof data.real_money_wallet === "number") {
        window.CDEngine.user.realMoneyWallet = Math.max(
          Number(window.CDEngine.user.realMoneyWallet || 0),
          Number(data.real_money_wallet || 0),
        );
      }
      window.CDEngine.user.dailyAdViews = Number(data.daily_ad_views || 0);
      remainingDailyTickets = Math.max(
        0,
        DAILY_POOL_TICKET_CAP - window.CDEngine.user.dailyAdViews,
      );
      userNationalTickets = Number(data.weekly_pool_vouchers || 0);
      if (data.starknet_wallet_address) {
        window.CDEngine.user.starknetWalletAddress = data.starknet_wallet_address;
        userStarknetWalletAddress = data.starknet_wallet_address;
      }
      if (data.country_code) {
        window.CDEngine.geo.countryCode = data.country_code;
        window.CDEngine.geo.countryName =
          data.country_name ||
          NATION_STATE_CATALOG[data.country_code]?.countryName ||
          data.country_code;
      }
      if (data.state_code) {
        window.CDEngine.geo.stateCode = data.state_code;
        window.CDEngine.geo.stateName = data.state_name || data.state_code;
        window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
      }
      await window.CDEngine.syncLocationCatalog(window.CDEngine.geo.countryCode);
      syncWalletAndPoolHud();
    }
  } catch (_) {}
}

window.addEventListener("DOMContentLoaded", async () => {
  ensurePilotSessionId();
  populateCountrySelector(window.CDEngine.geo.countryCode);
  setupCanvas();
  syncScoreAndCashHud();
  syncHpAndBossHud();
  refreshReviveButtonState();
  startAmbientHangarLoop();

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
      ensureCountryInCatalog(cc, window.CDEngine.geo.countryName);
      if (geoData?.region_code) {
        window.CDEngine.geo.stateCode = String(geoData.region_code).toUpperCase();
      }
      if (geoData?.region) {
        window.CDEngine.geo.stateName = String(geoData.region);
      }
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
  await executeTelegramSilentAuthentication();

  if (canvas) {
    canvas.addEventListener("pointermove", (e) => {
      if (!gameActive || gamePaused) return;
      const rect = canvas.getBoundingClientRect();
      jetX = Math.max(22, Math.min(canvas.width - 22, e.clientX - rect.left));
    });
    canvas.addEventListener("pointerdown", (e) => {
      window.audioSynth?.init();
      if (!gameActive || gamePaused) return;
      const rect = canvas.getBoundingClientRect();
      jetX = Math.max(22, Math.min(canvas.width - 22, e.clientX - rect.left));
    });
  }
});

