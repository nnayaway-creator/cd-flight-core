/*
========================================================================
    CD FLIGHT CORE — COLLECTIVE DISRUPTIVE • TELEGRAM MINI APP ENGINE
    100% Web3-Only (Telegram initData + Starknet Mainnet USDC/STRK)
    18 Stages • 18 Bosses (Major Bosses on Stages 6, 12, 18) • Tiered HP
========================================================================
*/
const BACKEND_EDGE_URL = "https://cd-flight-core.nnayaway-creator.deno.net";
const SUPABASE_URL = "https://uywlwejnkjurmwlmlkbm.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5d2x3ZWpu" +
  "a2p1cm13bG1sa2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NTcxMTEsImV4cCI6MjEwODM" +
  "zMzExMX0.vDNLM-MufxaMBnd7-XwmDmlV27OSBj4tdGffEU7AzZI";
const TELEGRAM_BOT_USERNAME = "cd_space_fighter_bot";
const TELEGRAM_MINI_APP_SLUG = "app";
const TELEGRAM_MINI_APP_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}/${TELEGRAM_MINI_APP_SLUG}`;
const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}`;
const STARKNET_NETWORK_ID = "SN_MAIN";
const STARKNET_USDC_CONTRACT =
  "0x053c91253bc9682c04929ca02ed00b3e423f6710d2ee7e0d5ebb06c3cc4b7fff";
const STARKNET_STRK_CONTRACT =
  "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d";
const MIN_WITHDRAWAL_USD = 1.0;
const DAILY_POOL_TICKET_CAP = 5;

const NATION_STATE_CATALOG = {
  NG: {
    countryCode: "NG",
    countryName: "Nigeria",
    regions: [
      { stateCode: "GLOBAL", stateName: "National Corridor" },
      { stateCode: "AN", stateName: "Anambra State" },
      { stateCode: "LA", stateName: "Lagos State" },
      { stateCode: "KN", stateName: "Kano State" },
      { stateCode: "FC", stateName: "Abuja FCT" },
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
};

const STAGE_ENEMY_PROFILES = [
  { stage: 1, escortName: "Ion Dart", vanguardName: "Relay Skiff", color: "#38bdf8", escortHull: "DART", vanguardHull: "SKIFF", fireMode: "SINGLE" },
  { stage: 2, escortName: "Slag Striker", vanguardName: "Cinder Pod", color: "#22d3ee", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "SINGLE" },
  { stage: 3, escortName: "Gyre Interceptor", vanguardName: "Drift Spinner", color: "#818cf8", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { stage: 4, escortName: "Helios Seeker", vanguardName: "Flare Drone", color: "#f59e0b", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { stage: 5, escortName: "Miasma Raider", vanguardName: "Rift Stalker", color: "#fb7185", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { stage: 6, escortName: "Citadel Sentinel", vanguardName: "Aegis Probe", color: "#ef4444", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { stage: 7, escortName: "Cryo Lancer", vanguardName: "Rime Wasp", color: "#34d399", escortHull: "DART", vanguardHull: "POD", fireMode: "SINGLE" },
  { stage: 8, escortName: "Shroud Wraith", vanguardName: "Mirage Node", color: "#a78bfa", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { stage: 9, escortName: "Magma Crusher", vanguardName: "Pyro Hopper", color: "#f97316", escortHull: "WEDGE", vanguardHull: "POD", fireMode: "TWIN" },
  { stage: 10, escortName: "Umbra Reaver", vanguardName: "Corona Drone", color: "#ec4899", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { stage: 11, escortName: "Nether Corsair", vanguardName: "Abyss Skiff", color: "#14b8a6", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "AIM" },
  { stage: 12, escortName: "Cipher Enforcer", vanguardName: "ZK Seeker", color: "#dc2626", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { stage: 13, escortName: "Aether Strider", vanguardName: "Flux Wasp", color: "#60a5fa", escortHull: "DART", vanguardHull: "POD", fireMode: "AIM" },
  { stage: 14, escortName: "Astral Vindicator", vanguardName: "Starlight Core", color: "#c084fc", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
  { stage: 15, escortName: "Titan Vanguard", vanguardName: "Forge Drone", color: "#facc15", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { stage: 16, escortName: "Singularity Hawk", vanguardName: "Eventide Orb", color: "#fb923c", escortHull: "DART", vanguardHull: "SPINNER", fireMode: "AIM" },
  { stage: 17, escortName: "Omega Praetorian", vanguardName: "Apex Skiff", color: "#f43f5e", escortHull: "WEDGE", vanguardHull: "SKIFF", fireMode: "TWIN" },
  { stage: 18, escortName: "Sovereign Guard", vanguardName: "Imperial Drone", color: "#b91c1c", escortHull: "WEDGE", vanguardHull: "SPINNER", fireMode: "TWIN" },
];

const STAGE_BOSS_ROSTER = [
  { stage: 1, name: "ORBITAL SCOUT MK-I", isMajor: false, hp: 180, color: "#38bdf8" },
  { stage: 2, name: "ASTEROID WARDEN", isMajor: false, hp: 240, color: "#22d3ee" },
  { stage: 3, name: "VORTEX INTERCEPTOR", isMajor: false, hp: 310, color: "#818cf8" },
  { stage: 4, name: "SOLAR CORVETTE", isMajor: false, hp: 390, color: "#f59e0b" },
  { stage: 5, name: "NEBULA DREADNOUGHT", isMajor: false, hp: 480, color: "#fb7185" },
  { stage: 6, name: "MAJOR BOSS: STARK CITADEL", isMajor: true, hp: 920, color: "#ef4444" },
  { stage: 7, name: "KRYPTON FRIGATE", isMajor: false, hp: 580, color: "#34d399" },
  { stage: 8, name: "PHANTOM CARRIER", isMajor: false, hp: 670, color: "#a78bfa" },
  { stage: 9, name: "PLASMA BASTION", isMajor: false, hp: 760, color: "#f97316" },
  { stage: 10, name: "ECLIPSE DESTROYER", isMajor: false, hp: 860, color: "#ec4899" },
  { stage: 11, name: "VOID HARBINGER", isMajor: false, hp: 980, color: "#14b8a6" },
  { stage: 12, name: "MAJOR BOSS: ZERO-KNOWLEDGE LEVIATHAN", isMajor: true, hp: 1650, color: "#dc2626" },
  { stage: 13, name: "CHRONO VALKYRIE", isMajor: false, hp: 1120, color: "#60a5fa" },
  { stage: 14, name: "ASTRAL JUGGERNAUT", isMajor: false, hp: 1260, color: "#c084fc" },
  { stage: 15, name: "HYPERION COLOSSUS", isMajor: false, hp: 1400, color: "#facc15" },
  { stage: 16, name: "SINGULARITY SERAPH", isMajor: false, hp: 1560, color: "#fb923c" },
  { stage: 17, name: "OMEGA ARCHON", isMajor: false, hp: 1740, color: "#f43f5e" },
  { stage: 18, name: "MAJOR BOSS: SOVEREIGN OVERLORD", isMajor: true, hp: 2600, color: "#b91c1c" },
];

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
      gain.gain.setValueAtTime(0.16, this.ctx.currentTime);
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
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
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
      gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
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
      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.45);
    } catch (_) {}
  }
}

window.audioSynth = new RetroAudioSynth();

const isTelegramMiniApp = Boolean(window.Telegram?.WebApp?.initData);
let userTelegramId = null;
let userStarknetWalletAddress = null;

function applyTelegramOnlyGate() {
  const gate =
    document.getElementById("telegram-only-gate") ||
    document.getElementById("browser-gate") ||
    document.querySelector("[data-telegram-gate]");
  const tgLink =
    document.getElementById("open-in-telegram-link") || gate?.querySelector("a");

  if (tgLink) {
    tgLink.href = TELEGRAM_MINI_APP_URL;
  }

  if (isTelegramMiniApp) {
    if (gate) {
      gate.classList.add("hidden");
      gate.style.display = "none";
    }
    return false;
  }

  if (gate) {
    gate.classList.remove("hidden");
    gate.style.display = "flex";
  }
  return true;
}

function getUtcDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function getStageScoreGate(stageNum, ngPlusLoop = 0) {
  const mult = 1 + 0.25 * Math.max(0, ngPlusLoop);
  return Math.round(stageNum * 3000 * mult);
}

function computeStageFromScore(scoreVal, ngPlusLoop = 0) {
  for (let s = 1; s <= 18; s++) {
    if (scoreVal < getStageScoreGate(s, ngPlusLoop)) {
      return s;
    }
  }
  return 18;
}

function getBasePlayerHpForStage(stageNum) {
  const s = Math.max(1, Math.min(18, stageNum));
  let hp = 250;
  for (let i = 1; i <= s; i++) {
    if (i <= 6) hp += 75;
    else if (i <= 12) hp += 60;
    else hp += 50;
  }
  return hp;
}

function getMaxPlayerHp(stageNum, hullLevel = 1) {
  return getBasePlayerHpForStage(stageNum) + Math.max(0, hullLevel - 1) * 50;
}

class CDFlightEngine {
  constructor() {
    this.backendUrl = BACKEND_EDGE_URL;
    this.supabase = window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) || null;
    this.network = STARKNET_NETWORK_ID;
    this.user = {
      id: null,
      telegramId: null,
      username: "TMA_Pilot",
      starknetWalletAddress: "",
      realMoneyWallet: 0.0,
      dailyAdViews: 0,
      lastAdLocalDate: getUtcDateStr(),
      currentEnergy: 500,
    };
    this.geo = {
      countryCode: "US",
      countryName: "United States",
      stateCode: "GLOBAL",
      stateName: "National Corridor",
      regionId: "US:GLOBAL",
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
    const cc = (this.geo.countryCode || "US").toUpperCase();
    const sc = (this.geo.stateCode || "GLOBAL").toUpperCase();
    return sc === "GLOBAL" ? `${cc}:GLOBAL` : `${cc}:${sc}`;
  }

  async syncLocationCatalog(countryCode) {
    const cc = (countryCode || this.geo.countryCode || "US").toUpperCase();
    try {
      const resp = await fetch(
        `${this.backendUrl}/api/v1/meta/location-data?country=${encodeURIComponent(cc)}`,
      );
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
    const fallback = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.US;
    populateStateRegionSelector(fallback.countryCode, fallback.regions);
  }

  async dispatchVerifiedAdReward(isSundayGrand = false, isRevive = false) {
    const eventId = `TMA-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const adType = isRevive
      ? "RESPAWN_REVIVE"
      : isSundayGrand
        ? "SUNDAY_GRAND"
        : "DAILY_REGIONAL";

    const payload = {
      event_id: eventId,
      user_id: this.user.id,
      ad_type: adType,
      is_revive: Boolean(isRevive),
      ad_network: isTelegramMiniApp ? "ADSGRAM" : "MONETAG",
      country_code: this.geo.countryCode,
      country_name: this.geo.countryName,
      state_code: this.geo.stateCode,
      state_name: this.geo.stateName,
      local_date: getUtcDateStr(),
      gross_revenue_usd: 0.002,
      timestamp: Date.now(),
    };

    try {
      const resp = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Timestamp": String(Date.now()),
          "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "",
        },
        body: JSON.stringify(payload),
      });
      const result = await resp.json();
      if (!resp.ok || result.error) {
        throw new Error(result.error || "Ad verification failed.");
      }

      if (typeof result.real_money_wallet === "number") {
        this.user.realMoneyWallet = result.real_money_wallet;
      } else if (isRevive && typeof result.player_revive_credit === "number") {
        this.user.realMoneyWallet = Number(
          (Number(this.user.realMoneyWallet || 0) +
            Number(result.player_revive_credit)).toFixed(6),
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

      syncWalletAndPoolHud();
      return { ok: true, result };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  }

  async bindStarknetWallet(walletAddress) {
    const cleanAddr = String(walletAddress || "").trim().toLowerCase();
    if (!/^0x[0-9a-f]{50,64}$/.test(cleanAddr)) {
      throw new Error("Enter a valid Starknet Mainnet 0x address (50-64 hex chars).");
    }
    if (!this.user.id) {
      throw new Error("Telegram Mini App pilot session not active yet.");
    }
    const resp = await fetch(`${this.backendUrl}/api/v1/auth/bind-starknet-wallet`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Timestamp": String(Date.now()),
        "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "",
      },
      body: JSON.stringify({
        user_id: this.user.id,
        starknet_address: cleanAddr,
      }),
    });
    const data = await resp.json();
    if (!resp.ok || !data.success) {
      throw new Error(data.error || "Failed to bind Starknet wallet.");
    }
    this.user.starknetWalletAddress = cleanAddr;
    userStarknetWalletAddress = cleanAddr;
    localStorage.setItem("cd_starknet_wallet", cleanAddr);
    syncWalletAndPoolHud();
    return data;
  }

  async dispatchStarknetWithdrawal(amount, tokenSymbol = "USDC", walletOverride = "") {
    const numAmt = Number(amount);
    const sym = tokenSymbol === "STRK" ? "STRK" : "USDC";
    const walletAddr = String(walletOverride || this.user.starknetWalletAddress || "")
      .trim()
      .toLowerCase();

    if (!this.user.id) {
      throw new Error("Telegram Mini App session required before settlement.");
    }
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
      this.user.realMoneyWallet = Math.max(0, Number(this.user.realMoneyWallet || 0) - numAmt);
    }
    syncWalletAndPoolHud();
    return data;
  }
}

window.CDEngine = new CDFlightEngine();

// ========================================================================
// GAMEPLAY STATE (HIGH SCORE SEPARATE FROM ARCADE CASH)
// ========================================================================
let canvas = null;
let ctx = null;
let gameLoopId = null;
let gameActive = false;
let gamePaused = false;
let reviveUsedThisRun = false;

let highScore = Number(localStorage.getItem("cd_jet_high_score") || "0") || 0;
let arcadeCash = Number(localStorage.getItem("cd_jet_arcade_cash") || "0") || 0;
let liveScore = 0;
let comboCount = 1;
let comboDecayTimer = 0;
let ngPlusLoop = 0;

let currentStage = 1;
let lastAnnouncedStage = 0;
let stageBanner = { text: "", alpha: 0, yOffset: 0 };

let playerMaxHp = getMaxPlayerHp(1, 1);
let playerHp = playerMaxHp;
let playerInvulnFrames = 0;
let screenShakeFrames = 0;

let jetX = 180;
let jetY = 480;
let momentumSpeed = 2.6;
let weaponMode = "PLASMA";
let shieldActive = false;
let spawnFrameCounter = 0;
let gameSessionStartTime = 0;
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

function setupCanvas() {
  canvas = document.getElementById("game-canvas");
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  const rect = canvas.parentElement?.getBoundingClientRect();
  canvas.width = Math.max(300, Math.floor(rect?.width || window.innerWidth || 360));
  canvas.height = Math.max(420, Math.floor(rect?.height || window.innerHeight * 0.72 || 560));
  jetX = canvas.width / 2;
  jetY = canvas.height - 90;

  if (stars.length === 0) {
    for (let i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.5,
        speed: Math.random() * 2.2 + 0.8,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }
  }
}

function getArmoryCost(itemKey) {
  const lvl = Number(window.CDEngine.armory[itemKey] || 1);
  if (itemKey === "laser") return 500 * lvl;
  if (itemKey === "hull") return 650 * lvl;
  if (itemKey === "repair") return 300 + currentStage * 50;
  if (itemKey === "shield") return 750 * lvl;
  if (itemKey === "magnet") return 600 * lvl;
  if (itemKey === "combo_tech") return 700 * lvl;
  return 500;
}

function earnArcadeCash(baseAmount) {
  const comboTechLvl = Number(window.CDEngine.armory.combo_tech || 1);
  const multiplier = 1 + Math.max(0, comboTechLvl - 1) * 0.1;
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
    playerHp = Math.min(playerMaxHp, Math.round(playerHp + playerMaxHp * 0.5));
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
    hpLabel.innerText = `HP ${Math.max(0, Math.ceil(playerHp))} / ${playerMaxHp}`;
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
  if (countrySel && countryCode) {
    countrySel.value = countryCode;
  }
  const stateSel = document.getElementById("pilot-state-select");
  if (!stateSel) return;

  const list =
    Array.isArray(regionsList) && regionsList.length > 0
      ? regionsList
      : (NATION_STATE_CATALOG[countryCode] || NATION_STATE_CATALOG.US).regions;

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
    window.CDEngine.geo.stateCode = stateSel.value;
    window.CDEngine.geo.stateName = list[0]?.stateName || "National Corridor";
  }
  window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
  syncLocationAndPoolHud();
}

async function handleNationOrStateChange() {
  const countrySel = document.getElementById("pilot-country-select");
  const stateSel = document.getElementById("pilot-state-select");
  const cc = (countrySel?.value || "US").toUpperCase();
  const catalogEntry = NATION_STATE_CATALOG[cc] || NATION_STATE_CATALOG.US;

  if (cc !== window.CDEngine.geo.countryCode) {
    window.CDEngine.geo.countryCode = cc;
    window.CDEngine.geo.countryName = catalogEntry.countryName;
    await window.CDEngine.syncLocationCatalog(cc);
  }

  const sc = (stateSel?.value || "GLOBAL").toUpperCase();
  const matched =
    catalogEntry.regions.find((r) => r.stateCode === sc) || catalogEntry.regions[0];
  window.CDEngine.geo.stateCode = matched?.stateCode || sc;
  window.CDEngine.geo.stateName = matched?.stateName || sc;
  window.CDEngine.geo.regionId = window.CDEngine.getRegionId();
  syncLocationAndPoolHud();
}

// ========================================================================
// 18-STAGE BOSS SPAWNING, COMBAT & REVIVE FLOW
// ========================================================================
function _spawnBossForCurrentStage(stageNum) {
  const clampedStage = Math.max(1, Math.min(18, stageNum));
  const rosterEntry =
    STAGE_BOSS_ROSTER.find((b) => b.stage === clampedStage) ||
    STAGE_BOSS_ROSTER[0];
  const ngMult = 1 + 0.25 * Math.max(0, ngPlusLoop);
  const scaledHp = Math.round(rosterEntry.hp * ngMult);

  activeBoss = {
    stage: clampedStage,
    name: rosterEntry.name,
    isMajor: Boolean(rosterEntry.isMajor),
    hp: scaledHp,
    maxHp: scaledHp,
    color: rosterEntry.color,
    x: (canvas?.width || 360) / 2,
    y: 88,
    r: rosterEntry.isMajor ? 38 : 28,
    vx: (rosterEntry.isMajor ? 2.4 : 1.7) * (Math.random() > 0.5 ? 1 : -1),
    fireCooldown: 45,
  };
  syncHpAndBossHud();
}

function handleBossDefeated(bossObj) {
  const stageKey = `${ngPlusLoop}:${bossObj.stage}`;
  bossDefeatedForStage[stageKey] = true;

  const missingHp = Math.max(0, playerMaxHp - playerHp);
  if (missingHp > 0) {
    playerHp = Math.min(playerMaxHp, Math.round(playerHp + missingHp * 0.4));
  }

  const baseCash = bossObj.isMajor ? 250 : 100;
  const cashEarned = earnArcadeCash(baseCash);
  addLiveScore(bossObj.isMajor ? 1200 : 600);

  floatingTexts.push({
    x: bossObj.x,
    y: bossObj.y,
    text: `BOSS DOWN! +${cashEarned} CASH & +40% MISSING HP`,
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
    playerInvulnFrames = 35;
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
  playerInvulnFrames = 40;
  screenShakeFrames = 12;
  comboCount = 1;
  if (window.audioSynth) window.audioSynth.playCrash();
  syncHpAndBossHud();

  if (playerHp <= 0) {
    triggerGameOverOverlay();
  }
}

function triggerGameOverOverlay() {
  gameActive = false;
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "1";
    overlay.classList.remove("pointer-events-none");
  }
  const reviveBtn = document.getElementById("btn-revive-ad");
  if (reviveBtn) {
    reviveBtn.disabled = reviveUsedThisRun;
    reviveBtn.innerText = reviveUsedThisRun
      ? "REVIVE ALREADY USED THIS RUN"
      : "WATCH AD TO REVIVE (70% PILOT / 30% HOUSE)";
  }
}

async function watchAdToReviveJet() {
  if (reviveUsedThisRun) {
    alert("Revive ad already used in this run.");
    return;
  }
  const btn = document.getElementById("btn-revive-ad");
  if (btn) {
    btn.disabled = true;
    btn.innerText = "VERIFYING REVIVE AD...";
  }

  const res = await window.CDEngine.dispatchVerifiedAdReward(false, true);
  if (!res.ok) {
    alert("Revive ad verification failed: " + res.error);
    if (btn) {
      btn.disabled = false;
      btn.innerText = "WATCH AD TO REVIVE (70% PILOT / 30% HOUSE)";
    }
    return;
  }

  reviveUsedThisRun = true;
  playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
  playerHp = Math.max(100, Math.round(playerMaxHp * 0.75));
  playerInvulnFrames = 90;
  enemyBullets = [];
  gameActive = true;
  gamePaused = false;

  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "0";
    overlay.classList.add("pointer-events-none");
  }

  syncHpAndBossHud();
  syncWalletAndPoolHud();
  runCanvasGameLoop();
}

function startJetGame() {
  setupCanvas();
  gameActive = true;
  gamePaused = false;
  reviveUsedThisRun = false;
  liveScore = 0;
  comboCount = 1;
  comboDecayTimer = 0;
  currentStage = 1;
  lastAnnouncedStage = 0;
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
  playerInvulnFrames = 60;

  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "0";
    overlay.classList.add("pointer-events-none");
  }
  const pauseMenu = document.getElementById("pause-menu-overlay");
  if (pauseMenu) pauseMenu.classList.add("hidden");

  syncScoreAndCashHud();
  syncHpAndBossHud();
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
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

function runCanvasGameLoop() {
  if (!gameActive || gamePaused || !canvas || !ctx) return;

  const computedStage = computeStageFromScore(liveScore, ngPlusLoop);
  if (computedStage !== currentStage) {
    currentStage = computedStage;
    const prevMax = playerMaxHp;
    playerMaxHp = getMaxPlayerHp(currentStage, window.CDEngine.armory.hull);
    if (playerMaxHp > prevMax) {
      playerHp = Math.min(playerMaxHp, playerHp + (playerMaxHp - prevMax));
    }
    syncHpAndBossHud();
  }

  momentumSpeed = 2.6 + (currentStage - 1) * 0.72;
  const sessionElapsedTime = (Date.now() - gameSessionStartTime) / 1000;
  if (sessionElapsedTime >= 90) {
    const scalingFactor = Math.min(1.75, 1.0 + (sessionElapsedTime - 90) / 45);
    momentumSpeed *= scalingFactor;
  }

  if (currentStage !== lastAnnouncedStage) {
    lastAnnouncedStage = currentStage;
    const bossRoster =
      STAGE_BOSS_ROSTER.find((b) => b.stage === currentStage) ||
      STAGE_BOSS_ROSTER[0];
    stageBanner.text = `STAGE ${currentStage} OF 18 • ${bossRoster.name}`;
    stageBanner.alpha = 1.0;
    stageBanner.yOffset = canvas.height / 2;

    const stageKey = `${ngPlusLoop}:${currentStage}`;
    if (!activeBoss && !bossDefeatedForStage[stageKey]) {
      _spawnBossForCurrentStage(currentStage);
    }
  }

  const stageNode = document.getElementById("hud-stage-name");
  if (stageNode) stageNode.innerText = `STAGE ${currentStage} / 18`;

  spawnFrameCounter++;
  if (comboDecayTimer > 0) {
    comboDecayTimer--;
    if (comboDecayTimer === 0) comboCount = 1;
  }
  if (playerInvulnFrames > 0) playerInvulnFrames--;

  const profile =
    STAGE_ENEMY_PROFILES.find((p) => p.stage === currentStage) ||
    STAGE_ENEMY_PROFILES[0];

  ctx.save();
  if (screenShakeFrames > 0) {
    screenShakeFrames--;
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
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
    ctx.fillStyle = profile.color;
    ctx.fillRect(st.x, st.y, st.r, st.r);
  }
  ctx.globalAlpha = 1.0;

  const fireInterval = Math.max(7, 15 - Math.floor((window.CDEngine.armory.laser || 1) * 0.8));
  if (spawnFrameCounter % fireInterval === 0) {
    const dmg = 14 + ((window.CDEngine.armory.laser || 1) - 1) * 5;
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

  const spawnInterval = Math.max(10, 28 - currentStage);
  if (spawnFrameCounter % spawnInterval === 0) {
    const isPowerup = Math.random() > 0.88;
    const isVanguard = !isPowerup && Math.random() > 0.55;
    const hp = isPowerup
      ? 1
      : Math.round((20 + currentStage * 9) * (1 + 0.25 * ngPlusLoop));

    entities.push({
      x: Math.random() * (canvas.width - 56) + 28,
      y: -36,
      vx: (Math.random() - 0.5) * (1.2 + currentStage * 0.22),
      vy: momentumSpeed * (isPowerup ? 0.85 : 1.0),
      type: isPowerup ? "POWERUP" : "ENEMY",
      subType: isPowerup
        ? Math.random() > 0.5
          ? "SHIELD"
          : "OVERDRIVE_CRATE"
        : isVanguard
          ? profile.vanguardHull
          : profile.escortHull,
      label: isPowerup ? "" : isVanguard ? profile.vanguardName : profile.escortName,
      color: isPowerup ? "#10b981" : profile.color,
      r: isPowerup ? 15 : isVanguard ? 18 : 15,
      hp,
      maxHp: hp,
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
            comboCount = Math.min(20, comboCount + 1);
            comboDecayTimer = 180;
            addLiveScore(100 * comboCount);
            const gainedCash = earnArcadeCash(5 * comboCount);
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
    ctx.beginPath();
    ctx.moveTo(0, activeBoss.r);
    ctx.lineTo(activeBoss.r, -activeBoss.r * 0.4);
    ctx.lineTo(activeBoss.r * 0.45, -activeBoss.r);
    ctx.lineTo(-activeBoss.r * 0.45, -activeBoss.r);
    ctx.lineTo(-activeBoss.r, -activeBoss.r * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    activeBoss.fireCooldown--;
    if (activeBoss.fireCooldown <= 0) {
      activeBoss.fireCooldown = activeBoss.isMajor ? 42 : 62;
      enemyBullets.push({
        x: activeBoss.x,
        y: activeBoss.y + activeBoss.r,
        vx: 0,
        vy: 4.5 + currentStage * 0.15,
        dmg: activeBoss.isMajor ? 28 : 18,
        color: activeBoss.color,
      });
    }

    if (Math.hypot(activeBoss.x - jetX, activeBoss.y - jetY) < activeBoss.r + 18) {
      damagePlayerJet(24);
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

    if (ent.x < ent.r + 8 || ent.x > canvas.width - ent.r - 8) {
      ent.vx *= -1;
    }

    ctx.save();
    ctx.translate(ent.x, ent.y);
    if (ent.type === "POWERUP") {
      ctx.fillStyle = ent.subType === "SHIELD" ? "#0284c7" : "#f59e0b";
      ctx.fillRect(-12, -12, 24, 24);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText(ent.subType === "SHIELD" ? "SHD" : "+50", 0, 3);
    } else {
      ctx.fillStyle = ent.color;
      ctx.beginPath();
      ctx.moveTo(0, ent.r);
      ctx.lineTo(ent.r, -ent.r);
      ctx.lineTo(-ent.r, -ent.r);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (Math.hypot(ent.x - jetX, ent.y - jetY) < ent.r + 18) {
      entities.splice(i, 1);
      if (ent.type === "POWERUP") {
        if (window.audioSynth) window.audioSynth.playPowerup();
        if (ent.subType === "SHIELD") {
          shieldActive = true;
          weaponMode = Math.random() > 0.5 ? "LASER" : "SPREAD";
        } else {
          const crateCash = earnArcadeCash(50);
          floatingTexts.push({
            x: jetX,
            y: jetY - 26,
            text: `OVERDRIVE CRATE +${crateCash} CASH`,
            alpha: 1.0,
            scale: 1.1,
          });
        }
      } else {
        damagePlayerJet(16 + Math.floor(currentStage * 0.8));
      }
      continue;
    }

    if (ent.y > canvas.height + 40) {
      entities.splice(i, 1);
    }
  }

  ctx.save();
  ctx.translate(jetX, jetY);
  if (playerInvulnFrames > 0 && Math.floor(playerInvulnFrames / 4) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }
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

  if (shieldActive) {
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -2, 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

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
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.fillText(stageBanner.text, canvas.width / 2, stageBanner.yOffset);
    ctx.restore();
  }

  ctx.restore();
  if (gameActive && !gamePaused) {
    gameLoopId = requestAnimationFrame(runCanvasGameLoop);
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
  if (!window.CDEngine.user.id) {
    alert("Telegram Mini App pilot session not synced yet.");
    return;
  }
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
  if (!window.CDEngine.user.id) {
    alert("Telegram Mini App pilot session not synced yet.");
    return;
  }
  const res = await window.CDEngine.dispatchVerifiedAdReward(true, false);
  if (!res.ok) {
    alert("Weekly pool ad credit failed: " + res.error);
    return;
  }
  alert("Weekly Community Pool ad credited!");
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
  if (!initData) return;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get("ref") || null;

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
    });

    const data = await resp.json();
    if (resp.ok && data.success) {
      window.CDEngine.user.id = data.user_id;
      window.CDEngine.user.telegramId = data.telegram_id;
      userTelegramId = data.telegram_id;
      window.CDEngine.user.username = data.username || "TMA_Pilot";
      window.CDEngine.user.realMoneyWallet = Number(data.real_money_wallet || 0);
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
      }
      window.CDEngine.geo.regionId = window.CDEngine.getRegionId();

      await window.CDEngine.syncLocationCatalog(window.CDEngine.geo.countryCode);
      syncWalletAndPoolHud();
    }
  } catch (err) {
    console.warn("Telegram sync notice:", err);
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  if (applyTelegramOnlyGate()) {
    return;
  }

  setupCanvas();
  syncScoreAndCashHud();
  syncHpAndBossHud();

  const savedWallet = localStorage.getItem("cd_starknet_wallet") || "";
  if (savedWallet) {
    window.CDEngine.user.starknetWalletAddress = savedWallet;
    userStarknetWalletAddress = savedWallet;
  }

  try {
    const geoResp = await fetch("https://ipapi.co/json/");
    if (geoResp.ok) {
      const geoData = await geoResp.json();
      const cc = String(geoData?.country_code || "US").toUpperCase();
      window.CDEngine.geo.countryCode = cc;
      window.CDEngine.geo.countryName =
        geoData?.country_name || NATION_STATE_CATALOG[cc]?.countryName || cc;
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

  if (isTelegramMiniApp && window.Telegram?.WebApp) {
    try {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    } catch (_) {}
    await executeTelegramSilentAuthentication();
  }

  if (canvas) {
    canvas.addEventListener("pointermove", (e) => {
      if (!gameActive || gamePaused) return;
      const rect = canvas.getBoundingClientRect();
      jetX = Math.max(22, Math.min(canvas.width - 22, e.clientX - rect.left));
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (!gameActive || gamePaused) return;
      const rect = canvas.getBoundingClientRect();
      jetX = Math.max(22, Math.min(canvas.width - 22, e.clientX - rect.left));
    });
  }
});
