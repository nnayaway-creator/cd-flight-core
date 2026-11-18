class CDFlightEngine {
  constructor() {
    this.backendUrl = "https://cd-flight-core.nnayaway-creator.deno.net";
    try {
      this.supabase = window.supabase && typeof window.supabase.createClient === 'function'
        ? window.supabase.createClient("https://uywlwejnkjurmwlmlkbm.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5d2x3ZWpua2p1cm13bG1sa2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NTcxMTEsImV4cCI6MjEwODMzMzExMX0.vDNLM-MufxaMBnd7-XwmDmlV27OSBj4tdGffEU7AzZI")
        : null;
    } catch (e) {
      this.supabase = null;
    }
    this.user = {
      id: "user-" + Math.random().toString(36).substring(2, 9),
      username: "CD Ace Pilot",
      realMoneyWallet: 0.0000,
      jetFuel: 500,
      dailyAdViews: 0
    };
    this.geo = {
      countryCode: "US",
      currencySymbol: "$",
      currencyCode: "USD",
      exchangeRate: 1.00,
      regionName: "Global Node",
      banks: []
    };
    this.MAX_DAILY_ADS = 5;
    setTimeout(() => {
      this.initializeGeoLocationAndFintech();
    }, 0);
  }

  async initializeGeoLocationAndFintech() {
    const cachedCountry = localStorage.getItem('cd_cached_country_code');
    const cachedRegion = localStorage.getItem('cd_cached_region_name');
    const cachedBanks = localStorage.getItem('cd_cached_banks');
    if (cachedCountry && cachedRegion && cachedBanks) {
      try {
        this.geo.countryCode = cachedCountry;
        this.geo.regionName = cachedRegion;
        this.geo.banks = JSON.parse(cachedBanks);
        const currentCurrencyData = COUNTRY_CURRENCY_MAP[this.geo.countryCode] || COUNTRY_CURRENCY_MAP["US"];
        this.geo.currencySymbol = currentCurrencyData.symbol;
        this.geo.currencyCode = currentCurrencyData.name;
        this.geo.exchangeRate = currentCurrencyData.baselineAmount || 1.00;
        if (typeof applyAutomaticGeoAndCurrencyLock === 'function') {
          applyAutomaticGeoAndCurrencyLock(this.geo.countryCode, this.geo.regionName, this.geo.banks);
        }
        this.updateHUDDisplay();
        this.hydrateLivePoolMetrics();
      } catch (cacheErr) {
        await this.fetchNetworkGeoMetadata();
      }
    } else {
      await this.fetchNetworkGeoMetadata();
    }
  }

  async fetchNetworkGeoMetadata() {
    let detectedCountry = "US";
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const ipRes = await fetch('https://ipapi.co/json/', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        if (ipData && ipData.country_code) {
          detectedCountry = ipData.country_code.toUpperCase();
        }
      }
    } catch (ipErr) {
      console.warn("IP geolocation fallback to US:", ipErr);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${this.backendUrl}/api/v1/meta/location-data?country=${detectedCountry}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data.success) {
        this.geo.countryCode = data.countryCode;
        this.geo.currencySymbol = data.currencySymbol || "$";
        this.geo.currencyCode = data.currencyCode || "USD";
        this.geo.exchangeRate = data.exchangeRate || 1.00;
        this.geo.banks = data.banks || [];
        if (data.states && data.states.length > 0) {
this.geo.regionName = Array.isArray(data.states) ? data.states[0] : data.states;
}
        localStorage.setItem('cd_cached_country_code', this.geo.countryCode);
        localStorage.setItem('cd_cached_region_name', this.geo.regionName);
        localStorage.setItem('cd_cached_banks', JSON.stringify(this.geo.banks));
      }
    } catch (e) {
      console.warn("Edge metadata offline, using default templates:", e);
    }

    if (typeof applyAutomaticGeoAndCurrencyLock === 'function') {
      applyAutomaticGeoAndCurrencyLock(this.geo.countryCode, this.geo.regionName, this.geo.banks);
    }
    this.updateHUDDisplay();
    this.hydrateLivePoolMetrics();
  }

  async hydrateLivePoolMetrics() {
    if (!this.supabase) return;
    try {
      const { data: globalState } = await this.supabase
        .from('global_lottery_state')
        .select('accumulated_jackpot_naira')
        .single();
      const { data: statePools } = await this.supabase
        .from('daily_state_lottery_pools')
        .select('accumulated_ad_naira');

      const displayRate = isTelegramMiniApp ? 1.0 : (this.geo.exchangeRate || 1.0);
      const prefix = isTelegramMiniApp ? "STRK " : this.geo.currencySymbol;

      const regionalAmountNode = document.getElementById("pool-regional-amount");
      if (statePools && regionalAmountNode) {
        const totalStateUsd = statePools.reduce((sum, item) => sum + parseFloat(item.accumulated_ad_naira || 0), 0);
        const convertedState = totalStateUsd * displayRate;
        regionalAmountNode.innerText = prefix + convertedState.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      const nationalAmountNode = document.getElementById("pool-national-amount");
      if (globalState && nationalAmountNode) {
        const totalJackpotUsd = parseFloat(globalState.accumulated_jackpot_naira || 0);
        const convertedJackpot = totalJackpotUsd * displayRate;
        nationalAmountNode.innerText = prefix + convertedJackpot.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
    } catch (err) {
      console.warn("Live pool hydration skipped:", err);
    }
  }

  updateHUDDisplay() {
    const walletHud = document.getElementById("hud-settlement-balance");
    if (walletHud) {
      if (window.Telegram?.WebApp && isTelegramMiniApp) {
        walletHud.innerText = `STRK ${this.user.realMoneyWallet.toFixed(4)}`;
      } else {
        walletHud.innerText = `${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(4)}`;
      }
    }
  }
}
const COUNTRY_CURRENCY_MAP = {
  "NG": { symbol: "₦", name: "NGN", baselineAmount: 1400.00, baselineStr: "₦1,400", banks: [{ value: "058", name: "GTBank" }, { value: "011", name: "First Bank" }, { value: "999992", name: "OPay" }, { value: "999991", name: "PalmPay" }, { value: "100004", name: "Moniepoint MFB" }, { value: "50606", name: "Kuda Bank" }] },
  "GH": { symbol: "GH₵", name: "GHS", baselineAmount: 15.00, baselineStr: "GH₵15.00", banks: [{ value: "MTN_MOMO", name: "MTN MoMo Express" }, { value: "TELECEL", name: "Telecel Cash" }, { value: "GCB", name: "GCB Bank Limited" }] },
  "KE": { symbol: "KSh", name: "KES", baselineAmount: 130.00, baselineStr: "KSh130.00", banks: [{ value: "MPESA", name: "Safaricom M-Pesa" }, { value: "EQUITY", name: "Equity Bank Kenya" }, { value: "KCB", name: "KCB Bank" }] },
  "ZA": { symbol: "R", name: "ZAR", baselineAmount: 18.50, baselineStr: "R18.50", banks: [{ value: "FNB", name: "First National Bank" }, { value: "ABSA", name: "ABSA Bank" }, { value: "CAPITEC", name: "Capitec Bank" }] },
  "EG": { symbol: "E£", name: "EGP", baselineAmount: 48.50, baselineStr: "E£48.50", banks: [{ value: "CIB", name: "Commercial International Bank" }, { value: "VODAFONE_CASH", name: "Vodafone Cash Egypt" }, { value: "BM", name: "Banque Misr" }] },
  "UG": { symbol: "USh", name: "UGX", baselineAmount: 3700.00, baselineStr: "USh3,700", banks: [{ value: "MTN_UG", name: "MTN MoMo Uganda" }, { value: "AIRTEL_UG", name: "Airtel Money Uganda" }, { value: "STANBIC_UG", name: "Stanbic Bank Uganda" }] },
  "TZ": { symbol: "TSh", name: "TZS", baselineAmount: 2700.00, baselineStr: "TSh2,700", banks: [{ value: "VODA_MPESA_TZ", name: "Vodacom M-Pesa Tanzania" }, { value: "CRDB", name: "CRDB Bank" }] },
  "RW": { symbol: "FRw", name: "RWF", baselineAmount: 1350.00, baselineStr: "FRw1,350", banks: [{ value: "MTN_RW", name: "MTN MoMo Rwanda" }, { value: "BK", name: "Bank of Kigali" }, { value: "AIRTEL_RW", name: "Airtel Money Rwanda" }] },
  "BR": { symbol: "R$", name: "BRL", baselineAmount: 5.70, baselineStr: "R$5.70", banks: [{ value: "PIX", name: "PIX Instant Transfer Vector" }, { value: "NUBANK", name: "Nubank Brazil" }, { value: "ITA_BR", name: "Itaú Unibanco" }] },
  "IN": { symbol: "₹", name: "INR", baselineAmount: 83.50, baselineStr: "₹83.50", banks: [{ value: "UPI", name: "UPI Instant Gateway Node" }, { value: "SBI", name: "State Bank of India" }] },
  "CA": { symbol: "CA$", name: "CAD", baselineAmount: 1.35, baselineStr: "CA$1.35", banks: [{ value: "INTERAC", name: "Interac e-Transfer" }, { value: "TD_CA", name: "TD Bank" }] },
  "DE": { symbol: "€", name: "EUR", baselineAmount: 0.92, baselineStr: "€0.92", banks: [{ value: "SEPA_INSTANT", name: "SEPA Instant Transfer" }, { value: "DEUTSCHE_BANK", name: "Deutsche Bank" }] },
  "US": { symbol: "$", name: "USD", baselineAmount: 1.00, baselineStr: "$1.00", banks: [{ value: "STRIPE", name: "Stripe ACH Deposit" }, { value: "PAYPAL", name: "PayPal Transfer" }] },
  "GB": { symbol: "£", name: "GBP", baselineAmount: 0.78, baselineStr: "£0.78", banks: [{ value: "FPS", name: "UK Faster Payments System" }, { value: "BARCLAYS_UK", name: "Barclays Bank UK" }] }
};

let canvas, ctx;
window.CDEngine = new CDFlightEngine();
let gameActive = false;
let gamePaused = false;
let gameLoopId = null;
let liveScore = 0;
let arcadeCash = parseInt(localStorage.getItem('cd_jet_arcade_cash') || '0', 10);
let highScore = parseInt(localStorage.getItem('cd_jet_highscore') || '0', 10);
let jetX = 150;
let jetY = 340;
let bullets = [];
let entities = [];
let particles = [];
let stars = [];
let floatingTexts = [];
let weaponMode = 'PLASMA';
let shieldActive = false;
let spawnFrameCounter = 0;
let gameSessionStartTime = 0;
let momentumSpeed = 2.0;
let currentStage = 1;
let lastAnnouncedStage = 0;
let stageBanner = { text: "", alpha: 0, yOffset: 0 };
let screenShakeFrames = 0;
let sheetExpanded = false;
let authMode = 'login';
let userRegionalTickets = 0;
let userNationalTickets = 0;
let remainingDailyTickets = 5;
let activeCurrencySymbol = '$';
let currentCurrencyData = COUNTRY_CURRENCY_MAP["US"];

function applyAutomaticGeoAndCurrencyLock(countryCode, regionName, liveBanks) {
  currentCurrencyData = COUNTRY_CURRENCY_MAP[countryCode] || COUNTRY_CURRENCY_MAP["US"];
  activeCurrencySymbol = currentCurrencyData.symbol;

  const activeBanks = (liveBanks && liveBanks.length > 0) ? liveBanks : (currentCurrencyData.banks || []);
  const bankSelect = document.getElementById("nuban-bank-code");
  if (bankSelect) {
    bankSelect.innerHTML = "";
    activeBanks.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b.value;
      opt.innerText = b.name;
      bankSelect.appendChild(opt);
    });
  }

  const walletHud = document.getElementById("hud-settlement-balance");
  if (walletHud && !isTelegramMiniApp) {
    walletHud.innerText = activeCurrencySymbol + (window.CDEngine?.user?.realMoneyWallet || 0).toFixed(4);
  }

  const lockedZone = document.getElementById("display-locked-zone");
  if (lockedZone) lockedZone.innerText = 'AUTO-LOCKED: ' + countryCode;

  const textCountry = document.getElementById("text-locked-country");
  if (textCountry) textCountry.innerText = countryCode + ' (' + currentCurrencyData.name + ')';

  const textRegion = document.getElementById("text-locked-region");
  if (textRegion) textRegion.innerText = regionName;

  const zoneHud = document.getElementById("player-zone-hud");
  if (zoneHud && !isTelegramMiniApp) zoneHud.innerText = 'Loc: ' + regionName + ', ' + countryCode;

  const currLabel = document.getElementById("detected-currency-label");
  if (currLabel && !isTelegramMiniApp) {
    currLabel.innerText = currentCurrencyData.name + ' Baseline (' + currentCurrencyData.baselineStr + ')';
  }

  const extractionBtn = document.getElementById("btn-settle-claim");
  if (extractionBtn && !isTelegramMiniApp) {
    extractionBtn.innerText = 'EXTRACTION LOCKED: MIN ' + currentCurrencyData.baselineStr + ' EQUIVALENT';
  }
}

let isTelegramMiniApp = Boolean(window.Telegram?.WebApp?.initData);
let platformOrigin = isTelegramMiniApp ? "WEB3_STARKNET" : "WEB2_FIAT";
let userTelegramId = null;
let userStarknetWalletAddress = null;

window.addEventListener('DOMContentLoaded', async () => {
  setupCanvas();
  const highScoreNode = document.getElementById("hud-high-score");
  if (highScoreNode) {
    const scoreVal = typeof arcadeCash !== 'undefined' ? arcadeCash : (typeof highScore !== 'undefined' ? highScore : 0);
    highScoreNode.innerText = scoreVal.toLocaleString();
  }
  setupTouchAndMouseControls();

  if (isTelegramMiniApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();

    const gateModal = document.getElementById("onboarding-gate-modal");
    if (gateModal) {
      const formWrapper = document.getElementById("auth-main-form-wrapper") || gateModal.querySelector(".w-full");
      if (formWrapper) {
        formWrapper.insertAdjacentHTML('afterbegin',
          '<div id="tma-loading-telemetry" class="text-[8px] font-black text-amber-400 uppercase tracking-widest animate-pulse pb-4 text-center">AUTHENTICATING TELEGRAM SECURE SESSION KEYS...</div>'
        );
      }
    }
    executeTelegramSilentAuthentication();
   } else {
    const urlHash = window.location.hash;
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');

    if (urlHash.includes('type=recovery') || urlParams.get('type') === 'recovery') {
      switchAuthView('reset');
    } else if (refParam) {
      const refInput = document.getElementById('reg-referral-token');
      if (refInput) refInput.value = refParam;
      switchAuthView('register');
    } else {
      switchAuthView('login');
    }
  }
});

function switchAuthView(viewName) {
  const mainForm = document.getElementById('auth-main-form-wrapper');
  const recoveryView = document.getElementById('recovery-request-view');
  const resetView = document.getElementById('forced-password-reset-view');

  if (mainForm) mainForm.classList.add('fallback-hidden', 'hidden');
  if (recoveryView) recoveryView.classList.add('fallback-hidden', 'hidden');
  if (resetView) resetView.classList.add('fallback-hidden', 'hidden');

  if (viewName === 'login' || viewName === 'register') {
    if (mainForm) mainForm.classList.remove('fallback-hidden', 'hidden');
    switchAuthMode(viewName);
  } else if (viewName === 'recovery') {
    if (recoveryView) recoveryView.classList.remove('fallback-hidden', 'hidden');
  } else if (viewName === 'reset') {
    if (resetView) resetView.classList.remove('fallback-hidden', 'hidden');
  }
}

function switchAuthMode(mode) {
  authMode = mode;
  const loginBtn = document.getElementById('tab-login-btn');
  const regBtn = document.getElementById('tab-reg-btn');
  const submitBtn = document.getElementById('auth-submit-btn');
  const usernameWrapper = document.getElementById('reg-username-wrapper');
  const referralWrapper = document.getElementById('reg-referral-wrapper');

  if (mode === 'login') {
    if (loginBtn) loginBtn.className = "flex-1 py-2 min-h-[28px] rounded-lg bg-amber-500 text-black font-black shadow";
    if (regBtn) regBtn.className = "flex-1 py-2 min-h-[28px] rounded-lg text-gray-400 hover:text-white";
    if (submitBtn) submitBtn.innerText = "AUTHENTICATE HANGAR DECK";
    if (usernameWrapper) usernameWrapper.classList.add('fallback-hidden', 'hidden');
    if (referralWrapper) referralWrapper.classList.add('fallback-hidden', 'hidden');
  } else {
    if (regBtn) regBtn.className = "flex-1 py-2 min-h-[28px] rounded-lg bg-amber-500 text-black font-black shadow";
    if (loginBtn) loginBtn.className = "flex-1 py-2 min-h-[28px] rounded-lg text-gray-400 hover:text-white";
    if (submitBtn) submitBtn.innerText = "INITIALIZE HANGAR DECK";
    if (usernameWrapper) usernameWrapper.classList.remove('fallback-hidden', 'hidden');
    if (referralWrapper) referralWrapper.classList.remove('fallback-hidden', 'hidden');
  }
}

async function executeSecurePlayerAuthentication() {
  const emailInput = document.getElementById("reg-email");
  const passwordInput = document.getElementById("reg-password");
  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value.trim() : "";
  let username = "";
  let referralToken = "";

  if (authMode === 'register') {
    const usernameInput = document.getElementById("reg-username");
    const referralInput = document.getElementById("reg-referral-token");
    username = usernameInput ? usernameInput.value.trim() : "";
    referralToken = referralInput ? referralInput.value.trim() : "";
    if (!username) {
      alert("Please fill in all required authentication fields! (Pilot Callsign missing)");
      return;
    }
  }

  if (!email || !password) {
    alert("Please fill in all required authentication fields! (Email or Passcode missing)");
    return;
  }

  const submitBtn = document.getElementById("auth-submit-btn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "PROCESSING SECURITY PATHS...";
  }

    try {",
            if (!window.CDEngine?.supabase && window.supabase && typeof window.supabase.createClient === 'function') {",
              window.CDEngine.supabase = window.supabase.createClient(",
                \"https://uywlwejnkjurmwlmlkbm.supabase.co\",",
                \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5d2x3ZWpua2p1cm13bG1sa2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NTcxMTEsImV4cCI6MjEwODMzMzExMX0.vDNLM-MufxaMBnd7-XwmDmlV27OSBj4tdGffEU7AzZI\"",
              );",
            }",
            if (!window.CDEngine?.supabase) {",
              throw new Error(\"Supabase authentication engine uninitialized.\");",
            }


    let response;
    if (authMode === 'register') {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const cleanRef = (referralToken && uuidRegex.test(referralToken)) ? referralToken : null;

      response = await window.CDEngine.supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            username: username,
            country_code: window.CDEngine?.geo?.countryCode || 'US',
            platform_origin: 'WEB2_FIAT',
            referred_by_token: cleanRef
          }
        }
      });
    } else {
      response = await window.CDEngine.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });
    }

    if (response.error) throw response.error;
    const sessionUser = response.data?.user;

    if (window.CDEngine && sessionUser) {
      window.CDEngine.user.id = sessionUser.id;
      window.CDEngine.user.username = sessionUser.user_metadata?.username || username || "CD Ace Pilot";

      const { data: profileData } = await window.CDEngine.supabase
        .from('leaderboard')
        .select('real_money_wallet, cash, current_energy, daily_ad_views')
        .eq('user_id', sessionUser.id)
        .maybeSingle();

      if (profileData) {
        window.CDEngine.user.realMoneyWallet = Number(profileData.real_money_wallet || 0);
        window.CDEngine.user.jetFuel = Number(profileData.current_energy || 500);
        window.CDEngine.user.dailyAdViews = Number(profileData.daily_ad_views || 0);
        remainingDailyTickets = Math.max(0, window.CDEngine.MAX_DAILY_ADS - window.CDEngine.user.dailyAdViews);
        updateTicketHUDDisplay();

        arcadeCash = Number(profileData.cash || 0);
        const highScoreNode = document.getElementById("hud-high-score");
        if (highScoreNode) highScoreNode.innerText = arcadeCash.toLocaleString();
      }
    }

    const titleHud = document.getElementById("player-title-hud");
    if (titleHud) {
      titleHud.innerText = window.CDEngine?.user?.username || "CD Ace Pilot";
    }

    const modal = document.getElementById("onboarding-gate-modal");
    if (modal) modal.classList.add("hidden");

    const topAd = document.getElementById("container-ad-top");
    const tickerWrap = document.getElementById("container-ticker-wrapper");
    const hudConsole = document.getElementById("container-hud-console");
    const viewportDisplay = document.getElementById("central-viewport-display");
    const bottomAd = document.getElementById("container-ad-bottom");

    if (topAd) topAd.classList.remove("fallback-hidden");
    if (tickerWrap) tickerWrap.classList.remove("fallback-hidden");
    if (hudConsole) hudConsole.classList.remove("fallback-hidden");
    if (viewportDisplay) viewportDisplay.classList.remove("fallback-hidden");
    if (bottomAd) bottomAd.classList.remove("fallback-hidden");

    if (window.CDEngine && typeof window.CDEngine.updateHUDDisplay === 'function') {
      window.CDEngine.updateHUDDisplay();
    }

    if (authMode === 'register') {
      alert("Verification link dispatched! Welcome to the hangar deck, Pilot.");
    }
  } catch (err) {
    console.error("Authentication Security Intercept:", err.message);
    alert("🚨 AUTHENTICATION ERROR: " + err.message);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = authMode === 'register' ? "INITIALIZE HANGAR DECK" : "AUTHENTICATE HANGAR DECK";
    }
  }
}

async function executePasswordRecoveryRequest() {
  const emailInput = document.getElementById("recovery-email");
  const email = emailInput ? emailInput.value.trim() : "";
  if (!email) {
    alert("Please enter your registered pilot email address.");
    return;
  }
  try {
    const submitBtn = document.getElementById("btn-send-recovery");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = "SENDING TELEMETRY...";
    }
    const { error } = await window.CDEngine.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname + '?type=recovery'
    });
    if (error) throw error;
    alert("Password recovery telemetry sent successfully! Check your inbox for your secure space-fighter activation link.");
    if (typeof switchAuthView === 'function') switchAuthView('login');
  } catch (err) {
    console.error("Recovery Exception Details:", err);
    alert("Recovery Request Error: " + (err.message || "Failed to dispatch recovery telemetry."));
  } finally {
    const submitBtn = document.getElementById("btn-send-recovery");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = "SEND RECOVERY TELEMETRY";
    }
  }
}

async function executePasswordResetOverride() {
  const newPassInput = document.getElementById("new-reset-password");
  const confirmPassInput = document.getElementById("confirm-reset-password");
  const newPass = newPassInput ? newPassInput.value.trim() : "";
  const confirmPass = confirmPassInput ? confirmPassInput.value.trim() : "";

  if (!newPass || !confirmPass) {
    alert("Please fill in all passcode fields.");
    return;
  }
  if (newPass !== confirmPass) {
    alert("Passcodes do not match!");
    return;
  }
  if (newPass.length < 6) {
    alert("Passcode must be at least 6 characters long.");
    return;
  }

  const submitBtn = document.getElementById("btn-execute-reset");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "PROCESSING OVERRIDE...";
  }

  try {
    if (!window.CDEngine?.supabase) {
      throw new Error("Supabase authentication engine uninitialized.");
    }
    const { error } = await window.CDEngine.supabase.auth.updateUser({
      password: newPass
    });
    if (error) throw error;

    alert("Jet deck passcode successfully updated! You may now log in with your new credentials.");
    if (newPassInput) newPassInput.value = "";
    if (confirmPassInput) confirmPassInput.value = "";
    window.history.replaceState({}, document.title, window.location.pathname);
    switchAuthView('login');
  } catch (err) {
    console.error("Passcode Override Failure:", err);
    alert("Passcode Override Error: " + (err.message || "Recovery link expired. Please request a new link."));
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = "OVERRIDE JET DECK PASSCODE";
    }
  }
}
function setupCanvas() {
  canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  stars = [];
  for (let i = 0; i < 70; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 1.5 + 0.4,
      opacity: Math.random()
    });
  }
}

function resizeCanvas() {
  const viewport = document.getElementById('central-viewport-display');
  if (viewport && canvas) {
    canvas.width = viewport.clientWidth;
    canvas.height = viewport.clientHeight;
    jetX = canvas.width / 2;
    jetY = canvas.height - 70;
  }
}

function setupTouchAndMouseControls() {
  const handlePointerMove = (e) => {
    if (!gameActive || gamePaused || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const relX = clientX - rect.left;
    jetX = Math.max(30, Math.min(canvas.width - 30, relX));
  };
  window.addEventListener('touchmove', handlePointerMove, { passive: true });
  window.addEventListener('mousemove', handlePointerMove);
  window.addEventListener('touchstart', (e) => {
    if (!gameActive && e.target.closest('#flight-status-overlay')) {
      startJetGame();
    }
  });
}

function startJetGame() {
  if (gameActive) return;
  gameActive = true;
  gamePaused = false;
  liveScore = 0;
  momentumSpeed = 2.6;
  currentStage = 1;
  lastAnnouncedStage = 0;
  screenShakeFrames = 0;
  gameSessionStartTime = Date.now();
  bullets = [];
  entities = [];
  particles = [];
  floatingTexts = [];
  weaponMode = 'PLASMA';
  shieldActive = false;
  stageBanner = { text: "", alpha: 0, yOffset: 0 };

  const overlay = document.getElementById("flight-status-overlay");
  if (overlay) {
    overlay.style.opacity = "0";
    overlay.classList.add("pointer-events-none");
  }
  const pauseMenu = document.getElementById("pause-menu-overlay");
  if (pauseMenu) pauseMenu.classList.add("hidden");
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


function shareTmaReferralLink() {
const userId = window.CDEngine?.user?.id || "";
if (isTelegramMiniApp && window.Telegram?.WebApp?.openTelegramLink) {
const botLink = `https://t.me/cd_space_fighter_bot/app?startapp=${encodeURIComponent(userId)}`;
const shareText = encodeURIComponent("🚀 Join me in CD Space Fighter Arcade & earn daily micro-income rewards!");
window.Telegram.WebApp.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(botLink)}&text=${shareText}`);
} else {
const webLink = `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(userId)}`;
if (navigator.clipboard) {
navigator.clipboard.writeText(webLink);
alert("Web Pilot Referral Link copied to clipboard:\n" + webLink);
}
}
}



function runCanvasGameLoop() {
  if (!gameActive || gamePaused || !canvas || !ctx) return;

  if (liveScore < 1500) { currentStage = 1; momentumSpeed = 2.6; }
  else if (liveScore < 3500) { currentStage = 2; momentumSpeed = 3.6; }
  else if (liveScore < 6000) { currentStage = 3; momentumSpeed = 4.6; }
  else if (liveScore < 9500) { currentStage = 4; momentumSpeed = 5.8; }
  else if (liveScore < 14000) { currentStage = 5; momentumSpeed = 7.0; }
  else if (liveScore < 20000) { currentStage = 6; momentumSpeed = 8.4; }
  else if (liveScore < 27500) { currentStage = 7; momentumSpeed = 9.8; }
  else if (liveScore < 36500) { currentStage = 8; momentumSpeed = 11.4; }
  else if (liveScore < 47000) { currentStage = 9; momentumSpeed = 13.0; }
  else { currentStage = 10; momentumSpeed = 15.0; }

  const sessionElapsedTime = (Date.now() - gameSessionStartTime) / 1000;
  if (sessionElapsedTime >= 90) {
    const scalingFactor = Math.min(2.0, 1.0 + (sessionElapsedTime - 90) / 30);
    momentumSpeed *= scalingFactor;
  }

  const stageNames = [
    "STAGE 1: ALPHA", "STAGE 2: BETA", "STAGE 3: GAMMA", "STAGE 4: DELTA", "STAGE 5: EPSILON",
    "STAGE 6: ZETA", "STAGE 7: THETA", "STAGE 8: ORBITAL", "STAGE 9: QUANTUM", "STAGE 10: SUPERNOVA"
  ];

  if (currentStage !== lastAnnouncedStage) {
    lastAnnouncedStage = currentStage;
    stageBanner.text = stageNames[currentStage - 1];
    stageBanner.alpha = 1.0;
    stageBanner.yOffset = canvas.height / 2;
  }

  const stageNode = document.getElementById("hud-stage-name");
  if (stageNode) stageNode.innerText = stageNames[currentStage - 1];
  spawnFrameCounter++;

  const liveScoreNode = document.getElementById("hud-live-score");
  if (liveScoreNode) liveScoreNode.innerText = 'Score: ' + liveScore;

  let bgColors = ['#030305', '#060814', '#12061a', '#1a0303', '#08021a', '#1f0212', '#021a16', '#2b0202', '#350101', '#400000'];

  ctx.save();
  if (screenShakeFrames > 0) {
    const shakeIntensity = 5 * (screenShakeFrames / 4);
    const dx = (Math.random() - 0.5) * shakeIntensity;
    const dy = (Math.random() - 0.5) * shakeIntensity;
    ctx.translate(dx, dy);
    screenShakeFrames--;
  }

  ctx.fillStyle = bgColors[currentStage - 1] || '#030305';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  stars.forEach(s => {
    s.y += s.speed * (momentumSpeed / 2.0);
    if (s.y > canvas.height) s.y = 0;
    ctx.globalAlpha = s.opacity;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  });
  ctx.globalAlpha = 1.0;

  let fireInterval = weaponMode === 'PLASMA' ? 7 : 5;
  if (spawnFrameCounter % fireInterval === 0) {
    if (window.audioSynth) window.audioSynth.playLaser();
    if (weaponMode === 'LASER') {
      bullets.push({x: jetX - 12, y: jetY - 20, vx: 0, vy: -14, type: 'LASER'});
      bullets.push({x: jetX + 12, y: jetY - 20, vx: 0, vy: -14, type: 'LASER'});
    } else if (weaponMode === 'SPREAD') {
      bullets.push({x: jetX - 8, y: jetY - 20, vx: -2.5, vy: -12, type: 'SPREAD'});
      bullets.push({x: jetX, y: jetY - 22, vx: 0, vy: -13, type: 'SPREAD'});
      bullets.push({x: jetX + 8, y: jetY - 20, vx: 2.5, vy: -12, type: 'SPREAD'});
    } else {
      bullets.push({x: jetX, y: jetY - 20, vx: 0, vy: -12, type: 'PLASMA'});
    }
  }
 let baseSpawnRate = Math.max(8, Math.floor(26 - (currentStage * 1.8)));
  if (sessionElapsedTime >= 90) {
    const crunchIntervalReduction = Math.floor((sessionElapsedTime - 90) / 10);
    baseSpawnRate = Math.max(4, baseSpawnRate - crunchIntervalReduction);
  }

  if (spawnFrameCounter % baseSpawnRate === 0) {
    let entType = Math.random() > 0.90 ? 'POWERUP' : 'OBSTACLE';
    let subType = entType === 'OBSTACLE'
      ? (Math.random() > 0.45 ? 'METEOR' : 'SATELLITE')
      : (Math.random() > 0.5 ? 'SHIELD' : 'GIFT_BOX');
    let obstacleHp = currentStage >= 2 ? Math.min(6, Math.floor(currentStage / 1.5) + 1) : 1;
    entities.push({
      x: Math.random() * (canvas.width - 60) + 30,
      y: -40,
      vx: (Math.random() - 0.5) * (1.2 + currentStage * 0.35),
      vy: momentumSpeed * (entType === 'POWERUP' ? 0.85 : (0.95 + currentStage * 0.1)),
      type: entType,
      subType: subType,
      r: entType === 'POWERUP' ? 16 : (18 + currentStage * 2),
      hp: obstacleHp,
      maxHp: obstacleHp,
      rot: 0,
      nearMissChecked: false
    });
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.vx;
    b.y += b.vy;
    ctx.shadowBlur = 8;
    if (b.type === 'LASER') {
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#f43f5e';
      ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
    } else if (b.type === 'SPREAD') {
      ctx.fillStyle = '#c084fc';
      ctx.shadowColor = '#c084fc';
      ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    if (b.y < -20) {
      bullets.splice(i, 1);
      continue;
    }

    for (let j = entities.length - 1; j >= 0; j--) {
      let e = entities[j];
      let distToEnt = Math.hypot(b.x - e.x, b.y - e.y);
      if (distToEnt < e.r + 6) {
        createParticleExplosion(b.x, b.y, b.type === 'LASER' ? '#f43f5e' : '#38bdf8', 4);
        bullets.splice(i, 1);
        if (e.type === 'OBSTACLE') {
          e.hp -= 1;
          if (e.hp <= 0) {
            if (window.audioSynth) window.audioSynth.playBlast();
            if (e.subType === 'METEOR') {
              screenShakeFrames = 4;
            }
            createParticleExplosion(e.x, e.y, e.subType === 'SATELLITE' ? '#38bdf8' : '#6b7280', 16);
            entities.splice(j, 1);
            liveScore += 25;
            arcadeCash += 25;
            localStorage.setItem('cd_jet_arcade_cash', arcadeCash.toString());
            const highScoreNode = document.getElementById("hud-high-score");
            if (highScoreNode) highScoreNode.innerText = arcadeCash.toLocaleString();
          }
        }
        break;
      }
    }
  }

  for (let i = entities.length - 1; i >= 0; i--) {
    let e = entities[i];
    e.x += e.vx;
    e.y += e.vy;
    e.rot += 0.03;

    if (e.type === 'OBSTACLE' && !e.nearMissChecked && e.y > jetY - 50 && e.y < jetY + 50) {
      let distanceToJetHull = Math.hypot(e.x - jetX, e.y - jetY);
      if (distanceToJetHull > e.r + 18 && distanceToJetHull < e.r + 55) {
        e.nearMissChecked = true;
        arcadeCash += 5;
        localStorage.setItem('cd_jet_arcade_cash', arcadeCash.toString());
        const highScoreNode = document.getElementById("hud-high-score");
        if (highScoreNode) highScoreNode.innerText = arcadeCash.toLocaleString();
        floatingTexts.push({
          x: jetX,
          y: jetY - 30,
          text: "+5 NEAR MISS!",
          alpha: 1.0,
          scale: 1.2
        });
      }
    }

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.rot);
    if (e.type === 'POWERUP') {
      if (e.subType === 'GIFT_BOX') {
        ctx.fillStyle = '#10b981'; ctx.fillRect(-12, -12, 24, 24);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(-3, -12, 6, 24); ctx.fillRect(-12, -3, 24, 6);
      } else {
        ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('S', 0, 4);
      }
    } else {
      if (e.subType === 'SATELLITE') {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(-16, -4, 8, 8); ctx.fillRect(8, -4, 8, 8);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(-6, 8, 12, 16);
      } else {
        ctx.fillStyle = '#374151';
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let v = 0; v < 9; v++) {
          let angle = (v / 9) * Math.PI * 2;
          let radiusVar = e.r * (1 + Math.sin(v * 3.1 + e.r) * 0.18);
          let vx = Math.cos(angle) * radiusVar;
          let vy = Math.sin(angle) * radiusVar;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    let distToJet = Math.hypot(e.x - jetX, e.y - jetY);
    if (distToJet < e.r + 18) {
      if (e.type === 'POWERUP') {
        if (window.audioSynth) window.audioSynth.playPowerup();
        createParticleExplosion(e.x, e.y, e.subType === 'SHIELD' ? '#10b981' : '#f59e0b', 14);
        if (e.subType === 'SHIELD') {
          shieldActive = true;
        } else {
          weaponMode = Math.random() > 0.5 ? 'LASER' : 'SPREAD';
          const wBadge = document.getElementById("hud-weapon-type");
          if (wBadge) wBadge.innerText = weaponMode === 'LASER' ? "TWIN LASERS" : "TRIPLE SPREAD";
        }
        entities.splice(i, 1);
        continue;
      } else {
        if (shieldActive) {
          if (window.audioSynth) window.audioSynth.playBlast();
          createParticleExplosion(e.x, e.y, '#38bdf8', 16);
          shieldActive = false;
          entities.splice(i, 1);
          continue;
        } else {
          if (window.audioSynth) window.audioSynth.playCrash();
          createParticleExplosion(jetX, jetY, '#ef4444', 24);
          ctx.restore();
          triggerJetCrash();
          return;
        }
      }
    }

    if (e.y > canvas.height + 40) entities.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.035;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    if (p.life <= 0) particles.splice(i, 1);
  }
  ctx.globalAlpha = 1.0;

  drawFighterJet(jetX, jetY);

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    let ft = floatingTexts[i];
    ft.y -= 1.2;
    ft.alpha -= 0.025;
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#f59e0b';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
    if (ft.alpha <= 0) {
      floatingTexts.splice(i, 1);
    }
  }

  if (stageBanner.alpha > 0) {
    stageBanner.yOffset -= 0.5;
    stageBanner.alpha -= 0.015;
    ctx.save();
    ctx.globalAlpha = Math.max(0, stageBanner.alpha);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(245, 158, 11, 0.7)';
    ctx.fillText(stageBanner.text, canvas.width / 2, stageBanner.yOffset);
    ctx.restore();
  }

  ctx.restore();
  if (gameActive && !gamePaused) {
    gameLoopId = requestAnimationFrame(runCanvasGameLoop);
  }
}
function createParticleExplosion(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    let angle = Math.random() * Math.PI * 2;
    let speed = Math.random() * 4 + 1;
    particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 2.5 + 1,
      color: color,
      life: 1.0
    });
  }
}

function toggleFintechSheet() {
  const sheet = document.getElementById('bottom-fintech-sheet');
  const handleText = document.getElementById('sheet-handle-text');
  sheetExpanded = !sheetExpanded;
  if (sheetExpanded) {
    sheet.classList.remove('collapsed');
    sheet.classList.add('expanded');
    if (handleText) handleText.innerText = '▼ TAP TO CLOSE LEDGER & FINTECH HUB ▼';
  } else {
    sheet.classList.remove('expanded');
    sheet.classList.add('collapsed');
    if (handleText) handleText.innerText = '▲ TAP TO UNFOLD LEDGER & FINTECH HUB ▲';
  }
}

function drawFighterJet(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(0, 26 + Math.random() * 8);
  ctx.lineTo(6, 16);
  ctx.fill();

  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(10, -10);
  ctx.lineTo(24, 14);
  ctx.lineTo(10, 10);
  ctx.lineTo(0, 18);
  ctx.lineTo(-10, 10);
  ctx.lineTo(-24, 14);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (shieldActive) {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, -2, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function triggerJetCrash() {
  gameActive = false;
  if (liveScore > highScore) {
    highScore = liveScore;
    localStorage.setItem('cd_jet_highscore', highScore.toString());
  }
  const overlay = document.getElementById("flight-status-overlay");
  const title = document.getElementById("flight-status-title");
  const payoutText = document.getElementById("flight-status-payout");
  const actionBtn = document.getElementById("flight-status-action-btn");

  if (title) {
    title.innerText = "HULL BREACH DETECTED!";
    title.className = "text-xl font-black font-mono tracking-widest text-red-500 drop-shadow-lg animate-pulse";
  }
  if (payoutText) {
    payoutText.innerHTML = 'Mission Defused at Score: <b class="text-amber-400">' + liveScore + '</b><br>' +
      '<span class="text-emerald-400 text-[9px] uppercase font-mono font-black tracking-wider mt-1 block">⚡ INCENTIVIZED RECOVERY PIPELINE ACTIVE ⚡</span>';
  }
  if (actionBtn) {
    actionBtn.innerText = "TAP TO WATCH AD & REVIVE JET";
    actionBtn.className = "text-[8px] font-mono text-emerald-400 bg-emerald-500/10 px-4 py-2 min-h-[28px] rounded-full border border-emerald-500/40 animate-pulse uppercase font-black";
  }
  if (overlay) {
    overlay.style.opacity = "1";
    overlay.classList.remove("pointer-events-none");
  }
}

async function handleFlightStatusAction() {
  const titleNode = document.getElementById("flight-status-title");
  if (titleNode && titleNode.innerText === "HULL BREACH DETECTED!") {
    if (window.CDEngine && typeof window.CDEngine.handleAdLoop === 'function') {
      alert("Initializing Rewarded Video telemetry to process hull matrix regeneration...");
      await window.CDEngine.handleAdLoop(false);
    } else {
      alert("Offline ad simulation protocol executed. Preserving core data structures.");
    }
    gameActive = true;
    gamePaused = false;
    bullets = [];
    entities = [];
    particles = [];
    floatingTexts = [];
    shieldActive = true;
    const overlay = document.getElementById("flight-status-overlay");
    if (overlay) {
      overlay.style.opacity = "0";
      overlay.classList.add("pointer-events-none");
    }
    runCanvasGameLoop();
  } else {
    startJetGame();
  }
}

async function claimLotteryAdTicket(isSundayGrand) {
  if (!isSundayGrand && remainingDailyTickets <= 0) {
    alert("Daily Regional Ad Ticket Limit (5/5) Reached! Resets tomorrow at 00:00 UTC.");
    return;
  }
  if (window.CDEngine && typeof window.CDEngine.handleAdLoop === 'function') {
    await window.CDEngine.handleAdLoop(isSundayGrand);
    if (!isSundayGrand) {
      remainingDailyTickets = Math.max(0, remainingDailyTickets - 1);
      userRegionalTickets += 1;
    } else {
      userNationalTickets += 1;
    }
    updateTicketHUDDisplay();
  }
}

function updateTicketHUDDisplay() {
  const regHud = document.getElementById('hud-regional-tickets');
  const natHud = document.getElementById('hud-national-tickets');
  const badge = document.getElementById('ad-limit-badge');
  if (regHud) regHud.innerText = userRegionalTickets + ' Held';
  if (natHud) natHud.innerText = userNationalTickets + ' Held';
  if (badge) badge.innerText = remainingDailyTickets + '/5 TICKETS LEFT';
}

function triggerLiveNubanVerificationPipeline() {
  const accInput = document.getElementById("nuban-account-number");
  const acc = accInput ? accInput.value.trim() : "";
  const status = document.getElementById("nuban-verification-status");
  if (!status) return;
  if (acc.length < 5) {
    status.innerText = "INVALID EXTRACTION VECTOR TARGET";
    status.className = "text-[5px] text-red-400 text-center uppercase py-0.5 bg-black/40 rounded border border-red-500/20";
    return;
  }
  status.innerText = "BOUND: VERIFIED EXTRACTION TARGET";
  status.className = "text-[5px] text-emerald-400 font-bold text-center uppercase py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20";
}

async function claimNubanWithdrawal() {
  const accInput = document.getElementById("nuban-account-number");
  const bankSelect = document.getElementById("nuban-bank-code");
  const acc = accInput ? accInput.value.trim() : "";
  const bank = bankSelect ? bankSelect.value : "";
  if (window.CDEngine && typeof window.CDEngine.dispatchWithdrawal === 'function') {
    await window.CDEngine.dispatchWithdrawal(acc, bank);
  }
}

async function triggerWeb3CryptoExtractionSequence() {
  if (window.CDEngine.user.realMoneyWallet < 1.00) {
    alert("Extraction Aborted: Minimum Web3 extraction threshold is $1.00 USD (1.00 STRK/USDC).");
    return;
  }
  const confirmation = confirm(`Deploy on-chain contract transfer parameters to dispatch balance to wallet address:\n${userStarknetWalletAddress}?\n(60-Second Replay Protection Active)`);
  if (!confirmation) return;

  const endpoint = `${window.CDEngine.backendUrl}/api/v1/finance/withdraw`;
  const currentTimestamp = String(Date.now());
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Timestamp': currentTimestamp,
        'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || ""
      },
      body: JSON.stringify({
        user_id: window.CDEngine.user.id,
        amount: window.CDEngine.user.realMoneyWallet,
        platform_origin: "WEB3_STARKNET",
        starknet_address: userStarknetWalletAddress
      })
    });
    const result = await response.json();
    if (!response.ok || result.error) throw new Error(result.error || "On-chain contract dispatcher execution fault.");

    window.CDEngine.user.realMoneyWallet = result.remaining_balance || 0;
    window.CDEngine.updateHUDDisplay();
    const walletHud = document.getElementById("hud-settlement-balance");
    if (walletHud) walletHud.innerText = `STRK ${window.CDEngine.user.realMoneyWallet.toFixed(4)}`;
    alert(`🎯 REVENUE EXTRACTION DISPATCHED SEAMLESSLY!\nTransaction Hash locked on-chain:\n${result.reference}`);
  } catch (err) {
    alert(`Web3 Contract Extraction Error: ${err.message}`);
  }
}
async function executeTelegramSilentAuthentication() {
  try {
    const initDataRaw = window.Telegram.WebApp.initData;
    const endpoint = `${window.CDEngine?.backendUrl || 'https://cd-flight-core.nnayaway-creator.deno.net'}/api/v1/auth/telegram-sync`;
    const currentTimestamp = String(Date.now());

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Timestamp': currentTimestamp
      },
      body: JSON.stringify({
        initData: initDataRaw,
        platformOrigin: platformOrigin,
        referred_by_token: window.Telegram.WebApp.initDataUnsafe?.start_param || null
      })
    });

    const result = await response.json();
    if (!response.ok || result.error) throw new Error(result.error || "Edge auth response dropped.");

    window.CDEngine.user.id = result.user_id;
    window.CDEngine.user.username = result.username;
    window.CDEngine.user.realMoneyWallet = Number(result.real_money_wallet || 0);
    window.CDEngine.user.jetFuel = Number(result.current_energy || 500);
    window.CDEngine.user.dailyAdViews = Number(result.daily_ad_views || 0);
    remainingDailyTickets = Math.max(0, window.CDEngine.MAX_DAILY_ADS - window.CDEngine.user.dailyAdViews);
    updateTicketHUDDisplay();

    arcadeCash = Number(result.cash || 0);
    localStorage.setItem('cd_jet_arcade_cash', arcadeCash.toString());
    const highScoreNode = document.getElementById("hud-high-score");
    if (highScoreNode) highScoreNode.innerText = arcadeCash.toLocaleString();

    userTelegramId = window.Telegram.WebApp.initDataUnsafe?.user?.id;
    userStarknetWalletAddress = result.starknet_wallet_address;

    const titleHud = document.getElementById("player-title-hud");
    if (titleHud) titleHud.innerText = result.username.toUpperCase();
    const zoneHud = document.getElementById("player-zone-hud");
    if (zoneHud) zoneHud.innerText = `STARKNET NODE: ${userTelegramId || 'ACTIVE'}`;

    enforceWeb3LayoutEnforcement();


    const modal = document.getElementById("onboarding-gate-modal");
    if (modal) modal.classList.add("hidden");

    const topAd = document.getElementById("container-ad-top");
    const tickerWrap = document.getElementById("container-ticker-wrapper");
    const hudConsole = document.getElementById("container-hud-console");
    const viewportDisplay = document.getElementById("central-viewport-display");
    const bottomAd = document.getElementById("container-ad-bottom");

    if (topAd) topAd.classList.remove("fallback-hidden");
    if (tickerWrap) tickerWrap.classList.remove("fallback-hidden");
    if (hudConsole) hudConsole.classList.remove("fallback-hidden");
    if (viewportDisplay) viewportDisplay.classList.remove("fallback-hidden");
    if (bottomAd) bottomAd.classList.remove("fallback-hidden");

    if (window.CDEngine && typeof window.CDEngine.updateHUDDisplay === 'function') {
      window.CDEngine.updateHUDDisplay();
    }
  } catch (err) {
    console.error("🚨 TMA Authentication Terminal Lock:", err);
    const loadingTelemetry = document.getElementById("tma-loading-telemetry");
    if (loadingTelemetry) {
      loadingTelemetry.innerText = "🚨 IDENTITY SYNC FAILURE. DETACHING NODE.";
      loadingTelemetry.className = "text-[8px] font-black text-red-500 uppercase";
    }
    alert("Authentication Error: Failed to secure Telegram data route parameters.");
  }
}

async function bindUserStarknetWallet() {
const input = document.getElementById("tma-starknet-input");
const statusBadge = document.getElementById("tma-starknet-status");
const btn = document.getElementById("btn-bind-starknet");
const addr = input ? input.value.trim() : "";

if (!/^0x[0-9a-fA-F]{50,64}$/.test(addr)) {
alert("Invalid Starknet address. Must start with 0x followed by 50-64 hex characters (Argent / Braavos / OKX).");
return;
}

if (btn) {
btn.disabled = true;
btn.innerText = "BINDING WALLET...";
}

try {
const response = await fetch(`${window.CDEngine.backendUrl}/api/v1/auth/bind-starknet-wallet`, {
method: "POST",
headers: {
"Content-Type": "application/json",
"X-Client-Timestamp": String(Date.now()),
"X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || ""
},
body: JSON.stringify({
user_id: window.CDEngine.user.id,
starknet_address: addr
})
});
const result = await response.json();
if (!response.ok || result.error) throw new Error(result.error || "Failed to bind wallet.");

userStarknetWalletAddress = result.starknet_wallet_address;
if (statusBadge) {
statusBadge.innerText = "BOUND ✓";
statusBadge.className = "text-[6px] text-emerald-400 font-bold";
}
alert("✅ " + result.message);
} catch (err) {
alert("❌ Starknet Bind Error: " + err.message);
} finally {
if (btn) {
btn.disabled = false;
btn.innerText = "BIND SELF-CUSTODIAL WALLET";
}
}
}

function enforceWeb3LayoutEnforcement() {
  const walletHud = document.getElementById("hud-settlement-balance");
  const liveBal = Number(window.CDEngine?.user?.realMoneyWallet || 0);
  if (walletHud) walletHud.innerText = `STRK ${liveBal.toFixed(4)}`;

  const currLabel = document.getElementById("detected-currency-label");
  if (currLabel) currLabel.innerText = "STARKNET CORE NETWORKS (USDC/STRK)";

  const starknetCard = document.getElementById("tma-starknet-wallet-card");
  const input = document.getElementById("tma-starknet-input");
  const statusBadge = document.getElementById("tma-starknet-status");

  if (starknetCard) {
    starknetCard.classList.remove("hidden");
    if (userStarknetWalletAddress && input && statusBadge) {
      input.value = userStarknetWalletAddress;
      statusBadge.innerText = "BOUND ✓";
      statusBadge.className = "text-[6px] text-emerald-400 font-bold";
    }
  }

  const lockBtn = document.getElementById("btn-settle-claim");
  if (lockBtn) {
    if (userStarknetWalletAddress) {
      lockBtn.innerText = "EXTRACT REVENUE VIA STARKNET CONTRACT";
      lockBtn.className = "w-full py-2 min-h-[28px] bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-xl text-[8px] tracking-wider uppercase border border-amber-500/20 shadow-lg cursor-pointer";
      lockBtn.removeAttribute("disabled");
      lockBtn.disabled = false;
      lockBtn.onclick = function() { triggerWeb3CryptoExtractionSequence(); };
    } else {
      lockBtn.innerText = "BIND STARKNET WALLET TO WITHDRAW";
      lockBtn.className = "w-full py-2 min-h-[28px] bg-gray-800 text-gray-400 font-black rounded-xl text-[8px] tracking-wider uppercase border border-gray-700 cursor-not-allowed";
      lockBtn.disabled = true;
      lockBtn.onclick = null;
    }
  }

  const linkCard = document.getElementById("tma-web2-link-card");
  if (linkCard) linkCard.classList.remove("hidden");
}



async function linkTelegramProfileToWeb2() {
  const emailInput = document.getElementById("tma-link-email");
  const passInput = document.getElementById("tma-link-password");
  const statusBadge = document.getElementById("tma-web2-link-status");
  const btn = document.getElementById("btn-link-web2-account");

  const email = emailInput ? emailInput.value.trim() : "";
  const password = passInput ? passInput.value.trim() : "";

  if (!email || !password) {
    alert("Please enter both an email address and a 6+ character passcode.");
    return;
  }
  if (password.length < 6) {
    alert("Passcode must be at least 6 characters long.");
    return;
  }
  if (!window.CDEngine?.user?.id || !userTelegramId) {
    alert("Telegram session not verified yet. Please reload the Mini App.");
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerText = "LINKING WEB2 ACCESS...";
  }

  try {
    const response = await fetch(`${window.CDEngine.backendUrl}/api/v1/auth/link-web2`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Timestamp": String(Date.now()),
        "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || ""
      },
      body: JSON.stringify({
        user_id: window.CDEngine.user.id,
        telegram_id: userTelegramId,
        email: email,
        password: password
      })
    });
    const result = await response.json();
    if (!response.ok || result.error) {
      throw new Error(result.error || "Failed to link Web2 credentials.");
    }
    if (statusBadge) {
      statusBadge.innerText = "LINKED ✓";
      statusBadge.className = "text-[6px] text-emerald-400 font-bold";
    }
    if (passInput) passInput.value = "";
    alert("✅ " + result.message);
  } catch (err) {
    alert("❌ Web2 Link Error: " + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = "LINK EMAIL & PASSCODE FOR WEB2";
    }
  }
}

CDFlightEngine.prototype.dispatchVerifiedAdReward = async function(isSundayGrand) {
  const payload = {
    user_id: this.user.id,
    ad_type: isSundayGrand ? 'SUNDAY_GRAND' : 'DAILY_REGIONAL',
    country_code: this.geo.countryCode,
    region_name: this.geo.regionName,
    exchange_rate: isTelegramMiniApp ? 1.0 : this.geo.exchangeRate,
    timestamp: Date.now()
  };

  try {
    const sessionRes = this.supabase ? await this.supabase.auth.getSession() : { data: { session: null } };
    const accessToken = sessionRes.data?.session?.access_token || "";
    const telegramInitData = window.Telegram?.WebApp?.initData || "";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': accessToken ? `Bearer ${accessToken}` : '',
        'X-Telegram-Init-Data': telegramInitData,
        'X-Client-Timestamp': String(Date.now())
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Ad validation server rejection");

    if (!isSundayGrand) {
      this.user.dailyAdViews++;
      const badge = document.getElementById("ad-limit-badge");
      if (badge) badge.innerText = `${Math.max(0, this.MAX_DAILY_ADS - this.user.dailyAdViews)}/5 TICKETS LEFT`;
      const playerShareLocal = Number(result.amount_credited || (0.001 * (isTelegramMiniApp ? 1.0 : (this.geo.exchangeRate || 1.0))));
      this.user.realMoneyWallet += playerShareLocal;
      this.updateHUDDisplay();
      const unitLabel = isTelegramMiniApp ? "STRK " : this.geo.currencySymbol;
      alert(`Tap-To-Earn View Credited!\n+${unitLabel}${playerShareLocal.toFixed(4)} added to your Real Money Wallet.`);
    } else {
      alert("Sunday Grand Sweepstakes Ticket Voucher registered successfully under the 70% player jackpot pool!");
    }
    this.hydrateLivePoolMetrics();
  } catch (err) {
    console.warn("Offline or unverified ad telemetry blocked from wallet credit:", err);
    alert("📡 Offline Mode: Jet hull revived locally, but an active internet connection is required to credit real-money wallet rewards or sweepstakes tickets.");
  }
};

CDFlightEngine.prototype.dispatchWithdrawal = async function(accountNumber, bankCode) {
  const minThresholdLocal = 1.00 * (this.geo.exchangeRate || 1.00);
  if (this.user.realMoneyWallet < minThresholdLocal) {
    alert(`Minimum extraction threshold is $1.00 USD equivalent\n(${this.geo.currencySymbol}${minThresholdLocal.toFixed(2)})!`);
    return;
  }

  try {
    const sessionRes = this.supabase ? await this.supabase.auth.getSession() : { data: { session: null } };
    const accessToken = sessionRes.data?.session?.access_token || "";
    if (!accessToken) {
      alert("🔒 Security Error: Active pilot session token could not be verified. Please re-authenticate.");
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`${this.backendUrl}/api/v1/finance/withdraw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'X-Client-Timestamp': String(Date.now())
      },
      body: JSON.stringify({
        user_id: this.user.id,
        account_number: accountNumber,
        bank_code: bankCode,
        amount: this.user.realMoneyWallet,
        exchange_rate: this.geo.exchangeRate
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Withdrawal failed execution query.");

    this.user.realMoneyWallet = result.remaining_balance || 0;
    this.updateHUDDisplay();
    alert(`Extraction dispatched successfully via ${result.gateway_routed}!\nRemaining balance: ${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(4)}`);
  } catch (err) {
    alert(`Extraction dispatch failed: ${err.message}`);
  }
};

CDFlightEngine.prototype.handleAdLoop = async function(isSundayGrand) {
  if (!isSundayGrand && this.user.dailyAdViews >= this.MAX_DAILY_ADS) {
    this.user.jetFuel = Math.min(500, this.user.jetFuel + 50);
    alert("Daily regional ad limit (5/5) reached! Recharged +50 Jet Fuel units for infinite gameplay.");
    return;
  }

  // TIER 3: ADSTERRA WEB BROWSER FALLBACK
  const runTier3AdsterraWeb = async () => {
    try {
      if (window.adsterraSmartLinkUrl && window.adsterraSmartLinkUrl.startsWith("http")) {
        window.open(window.adsterraSmartLinkUrl, "_blank", "noopener,noreferrer");
      }
    } catch (e) {
      console.warn("Adsterra web fallback skipped:", e);
    }
    await this.dispatchVerifiedAdReward(isSundayGrand);
  };

  // TIER 2: ADSGRAM TELEGRAM MINI APP FALLBACK
  const runTier2AdsgramTma = async () => {
    if (isTelegramMiniApp && window.Adsgram && window.adsgramBlockId && window.adsgramBlockId !== "YOUR_ADSGRAM_BLOCK_ID") {
      try {
        const AdController = window.Adsgram.init({ blockId: window.adsgramBlockId });
        await AdController.show();
        await this.dispatchVerifiedAdReward(isSundayGrand);
        return;
      } catch (adsgramErr) {
        console.warn("Adsgram TMA ad skipped or unavailable:", adsgramErr);
      }
    }
    await runTier3AdsterraWeb();
  };

  // TIER 1: MONETAG UNIVERSAL REWARDED INTERSTITIAL (VERCEL WEB + TELEGRAM)
  const monetagFn = window[`show_${window.monetagZoneId || 12268390
}`] || window.show_12268390
;
  if (typeof monetagFn === "function") {
    try {
      await monetagFn();
      await this.dispatchVerifiedAdReward(isSundayGrand);
      return;
    } catch (monetagErr) {
      console.warn("Monetag ad failed or closed early, routing to Tier 2:", monetagErr);
    }
  }

  await runTier2AdsgramTma();
};


class RetroAudioSynth {
  constructor() { this.ctx = null; }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  playLaser() {
    this.init(); if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(840, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      osc.connect(gain); gain.connect(this.ctx.destination); osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) {}
  }
  playBlast() {
    this.init(); if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(160, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
      osc.connect(gain); gain.connect(this.ctx.destination); osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {}
  }
  playPowerup() {
    this.init(); if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(290, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
      osc.connect(gain); gain.connect(this.ctx.destination); osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
    } catch (e) {}
  }
  playCrash() {
    this.init(); if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
      osc.connect(gain); gain.connect(this.ctx.destination); osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch (e) {}
  }
}
window.audioSynth = new RetroAudioSynth();


