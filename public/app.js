
class CDFlightEngine {
  constructor() {
    this.backendUrl = "https://cd-flight-core.nnayaway-creator.deno.net";
    this.hmacSecret = "SUPER_SECRET_HMAC_SIGNING_KEY_CD_FLIGHT_CORE";
    this.user = {
      id: "user-" + Math.random().toString(36).substring(2, 9),
      username: "CD Aviator",
      coins: 10000.00,
      realMoneyWallet: 0.00,
      fuel: 500,
      dailyAdViews: 0
    };
    
    // 1. REGISTER LOCALIZED TRACKING VARIABLE PROFILE MAP
    this.grindTracker = {
      postCapViews: 0,
      coinsFarmedToday: 0,
      vaultTasksDone: 0
    };

    this.geo = {
      countryCode: "US",
      currencySymbol: "$",
      currencyCode: "USD",
      exchangeRate: 1.00
    };
    this.MAX_DAILY_ADS = 5;
    this.initializeGeoLocationAndFintech();
  }

  // 2. MODULAR UI RENDERER HELPER FUNCTION
  updateGrindHUDDisplay() {
    const postAdsNode = document.getElementById("stat-post-ads");
    const coinsFarmedNode = document.getElementById("stat-coins-farmed");
    const vaultTasksNode = document.getElementById("stat-vault-tasks");

    if (postAdsNode) {
      postAdsNode.innerText = `${this.grindTracker.postCapViews} Views`;
    }
    if (coinsFarmedNode) {
      coinsFarmedNode.innerText = `${this.grindTracker.coinsFarmedToday.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} COINS`;
    }
    if (vaultTasksNode) {
      vaultTasksNode.innerText = `${this.grindTracker.vaultTasksDone} / INF`;
    }
  }

  // 3. AD VIEW CAP HOOK
  async handleAdLoop(isSundayGrand) {
    if (!isSundayGrand && this.user.dailyAdViews >= this.MAX_DAILY_ADS) {
      this.user.fuel = Math.min(500, this.user.fuel + 50);
      
      // Increment post-cap view tracking & trigger display update
      this.grindTracker.postCapViews++;
      this.updateGrindHUDDisplay();

      alert("Daily regional ad limit (5/5) reached! Recharged +50 Flight Fuel units for infinite gameplay.");
      return;
    }

    const payload = {
      user_id: this.user.id,
      ad_type: isSundayGrand ? 'SUNDAY_GRAND' : 'DAILY_REGIONAL',
      country_code: this.geo.countryCode,
      exchange_rate: this.geo.exchangeRate,
      timestamp: Date.now()
    };
    const payloadStr = JSON.stringify(payload);
    const signature = await this.generateHmacSignature(payloadStr);

    setTimeout(() => {
      if (!isSundayGrand) {
        this.user.dailyAdViews++;
        const badge = document.getElementById("ad-limit-badge");
        if (badge) badge.innerText = `${this.user.dailyAdViews} / ${this.MAX_DAILY_ADS} DAILY`;
        
        const playerShareLocal = (0.002 * 0.50) * this.geo.exchangeRate;
        this.user.realMoneyWallet += playerShareLocal;
        this.updateHUDDisplay();
        alert(`Ad View Credited! +${this.geo.currencySymbol}${playerShareLocal.toFixed(4)} added to your Real Money Wallet.`);
      } else {
        alert("Sunday Grand Sweepstakes Ticket Voucher registered successfully under the 30% jackpot allocation rule!");
      }
    }, 800);
  }

  // Existing methods (initializeGeoLocationAndFintech, updateHUDDisplay, etc.) remain intact...
}


  // 4. FLIGHT ESCAPE CASH-OUT HOOK
function cashOutParachuteEscape() {
  if (!flightActive) return;
  clearInterval(flightLoopTimer);
  flightActive = false;

  const payoutCoins = Math.floor(100 * flightMultiplier);
  window.CDEngine.user.coins += payoutCoins;

  // Append payout into grind tracker and update telemetry HUD
  window.CDEngine.grindTracker.coinsFarmedToday += payoutCoins;
  window.CDEngine.updateGrindHUDDisplay();

  const viewport = document.getElementById("flight-arcade-viewport");
  const overlay = document.getElementById("flight-status-overlay");
  const title = document.getElementById("flight-status-title");
  const payoutText = document.getElementById("flight-status-payout");

  title.innerText = "PERFECT ESCAPE!";
  title.className = "text-xl font-black font-mono tracking-widest text-emerald-400 drop-shadow-lg animate-bounce";
  payoutText.innerText = `+${payoutCoins.toLocaleString()} COINS (${flightMultiplier.toFixed(2)}x)`;

  overlay.style.opacity = "1";
  viewport.classList.add("animate-escape-flash");
  setTimeout(() => viewport.classList.remove("animate-escape-flash"), 800);

  resetControlsAfterFlight();
  window.CDEngine.updateHUDDisplay();
}

// 5. VAULT TASK INTEGRATION HOOK & EVENT BINDINGS
function registerVaultTaskTrigger(elementId) {
  const targetEl = document.getElementById(elementId);
  if (targetEl) {
    targetEl.addEventListener("click", () => {
      window.CDEngine.grindTracker.vaultTasksDone++;
      window.CDEngine.updateGrindHUDDisplay();
    });
  }
}

// Bind event triggers for Regional Data Telemetry & Atmospheric Ballast tasks upon initialization
document.addEventListener("DOMContentLoaded", () => {
  registerVaultTaskTrigger("btn-regional-telemetry-task");
  registerVaultTaskTrigger("btn-atmospheric-ballast-task");
});

