class CDFlightEngine {
    constructor() {
        // Core Deno Backend Deployment Endpoint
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

    // 1. CRYPTOGRAPHIC HMAC SIGNATURE GENERATOR (ANTI-CHEAT)
    async generateHmacSignature(payloadStr) {
        const encoder = new TextEncoder();
        const keyData = encoder.encode(this.hmacSecret);
        const messageData = encoder.encode(payloadStr);

        const cryptoKey = await crypto.subtle.importKey(
            "raw",
            keyData,
            { name: "HMAC", hash: "SHA-256" },
            false,
            ["sign"]
        );

        const signatureBuffer = await crypto.subtle.sign("HMAC", cryptoKey, messageData);
        const hashArray = Array.from(new Uint8Array(signatureBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // 2. IP GEOLOCATION & BACKEND FINTECH/STATE METADATA INITIALIZER
    async initializeGeoLocationAndFintech() {
        try {
            // Step A: Detect IP geolocation
            const ipRes = await fetch('https://ipapi.co/json/');
            const ipData = await ipRes.json();
            
            if (ipData && ipData.country_code) {
                this.geo.countryCode = ipData.country_code;
                this.geo.currencyCode = ipData.currency || "USD";
                this.geo.currencySymbol = ipData.currency || "$";
            }
        } catch (err) {
            console.warn("Geo-IP lookup fallback to USD baseline:", err);
        }

        // Step B: Query live Deno backend for localized states & banking gateways
        try {
            const metaRes = await fetch(`${this.backendUrl}/api/v1/meta/location-data?country=${this.geo.countryCode}`);
            const meta = await metaRes.json();

            if (meta && meta.success) {
                if (meta.currencySymbol) this.geo.currencySymbol = meta.currencySymbol;

                // Populate dynamic State/Province selector
                const stateSelect = document.getElementById("select-state-node");
                if (stateSelect && meta.states) {
                    stateSelect.innerHTML = meta.states.map(s => `<option value="${s}">${s}</option>`).join('');
                }

                // Populate localized Banking Gateways (OPay/PalmPay/GTBank for NG, M-Pesa for KE, Stripe/PayPal for US)
                const bankSelect = document.getElementById("nuban-bank-code");
                if (bankSelect && meta.banks) {
                    bankSelect.innerHTML = meta.banks.map(b => `<option value="${b.value}">${b.name}</option>`).join('');
                }

                // Hydrate HUD Labels
                const currLabel = document.getElementById("detected-currency-label");
                if (currLabel) currLabel.innerText = `${this.geo.currencySymbol} Baseline ($1.00 Eq)`;
                
                const countryBadge = document.getElementById("detected-country-code");
                if (countryBadge) countryBadge.innerText = `NODE: ${this.geo.countryCode}`;
            }
        } catch (metaErr) {
            console.error("Backend metadata fetch failed:", metaErr);
        }

        this.updateHUDDisplay();
        this.updateGrindHUDDisplay();
    }

    // 3. MODULAR UI & TELEMETRY HUD UPDATERS
    updateHUDDisplay() {
        const coinNode = document.getElementById("hud-virtual-balance");
        const walletNode = document.getElementById("hud-settlement-balance");
        const playerZone = document.getElementById("player-zone-hud");

        if (coinNode) coinNode.innerText = this.user.coins.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        if (walletNode) walletNode.innerText = `${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(2)}`;
        if (playerZone) playerZone.innerText = `Loc: ${this.geo.countryCode}`;
    }

    updateGrindHUDDisplay() {
        const postAdsNode = document.getElementById("stat-post-ads");
        const coinsFarmedNode = document.getElementById("stat-coins-farmed");
        const vaultTasksNode = document.getElementById("stat-vault-tasks");

        if (postAdsNode) postAdsNode.innerText = `${this.grindTracker.postCapViews} Views`;
        if (coinsFarmedNode) {
            coinsFarmedNode.innerText = `${this.grindTracker.coinsFarmedToday.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} COINS`;
        }
        if (vaultTasksNode) vaultTasksNode.innerText = `${this.grindTracker.vaultTasksDone} / INF`;
    }

    // 4. SECURE REWARDED AD LOOP (50/50 RAKE SPLIT & HMAC SIGNING)
    async handleAdLoop(isSundayGrand) {
        if (!isSundayGrand && this.user.dailyAdViews >= this.MAX_DAILY_ADS) {
            this.user.fuel = Math.min(500, this.user.fuel + 50);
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

        try {
            const res = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Device-Signature': signature
                },
                body: payloadStr
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Ad validation failed");

            if (!isSundayGrand) {
                this.user.dailyAdViews++;
                const badge = document.getElementById("ad-limit-badge");
                if (badge) badge.innerText = `${this.user.dailyAdViews} / ${this.MAX_DAILY_ADS} DAILY`;
                
                const playerShareLocal = result.amount_credited || (0.001 * this.geo.exchangeRate);
                this.user.realMoneyWallet += playerShareLocal;
                this.updateHUDDisplay();
                alert(`Ad View Credited! +${this.geo.currencySymbol}${playerShareLocal.toFixed(4)} added to your Real Money Wallet.`);
            } else {
                alert("Sunday Grand Sweepstakes Ticket Voucher registered successfully under the 30% jackpot allocation rule!");
            }
        } catch (err) {
            console.warn("Backend ad verification error, running sandbox fallback:", err);
            if (!isSundayGrand) {
                this.user.dailyAdViews++;
                this.user.realMoneyWallet += 0.001;
                this.updateHUDDisplay();
                alert(`Ad View Credited (Sandbox)! +${this.geo.currencySymbol}0.0010 added.`);
            }
        }
    }

    // 5. FINTECH EXTRACTION DISPATCH GATE ($1.00 USD BASELINE)
    async dispatchWithdrawal(accountNumber, bankCode) {
        const minThresholdLocal = 1.00 * this.geo.exchangeRate;
        if (this.user.realMoneyWallet < minThresholdLocal) {
            alert(`Minimum extraction threshold is $1.00 USD equivalent (${this.geo.currencySymbol}${minThresholdLocal.toFixed(2)}).`);
            return;
        }

        const payload = {
            user_id: this.user.id,
            account_number: accountNumber,
            bank_code: bankCode,
            amount: this.user.realMoneyWallet,
            exchange_rate: this.geo.exchangeRate
        };

        try {
            const res = await fetch(`${this.backendUrl}/api/v1/finance/withdraw`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Withdrawal dispatch failed");

            this.user.realMoneyWallet = result.remaining_balance;
            this.updateHUDDisplay();
            alert(`Extraction Successful! Routed via ${result.gateway_routed}. Funds dispatched to your target account.`);
        } catch (err) {
            alert(`Extraction Error: ${err.message}`);
        }
    }
}

// Instantiate Global Engine Reference
window.CDEngine = new CDFlightEngine();

// Vault Task & UI Event Bindings
function registerVaultTaskTrigger(elementId) {
    const targetEl = document.getElementById(elementId);
    if (targetEl) {
        targetEl.addEventListener("click", () => {
            window.CDEngine.grindTracker.vaultTasksDone++;
            window.CDEngine.updateGrindHUDDisplay();
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    window.CDEngine.updateHUDDisplay();
    window.CDEngine.updateGrindHUDDisplay();
    registerVaultTaskTrigger("btn-regional-telemetry-task");
    registerVaultTaskTrigger("btn-atmospheric-ballast-task");
});
