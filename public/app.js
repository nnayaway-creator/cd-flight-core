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
            countryCode: "NG",
            currencySymbol: "₦",
            currencyCode: "NGN",
            exchangeRate: 1600.00,
            regionName: "Anambra State"
        };

        this.MAX_DAILY_ADS = 5;
        this.initializeGeoLocationAndFintech();
    }

    async generateHmacSignature(payloadStr) {
        const encoder = new TextEncoder();
        const keyData = encoder.encode(this.hmacSecret);
        const cryptoKey = await crypto.subtle.importKey(
            "raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
        );
        const signatureBuffer = await crypto.subtle.sign(
            "HMAC", cryptoKey, encoder.encode(payloadStr)
        );
        return Array.from(new Uint8Array(signatureBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    async initializeGeoLocationAndFintech() {
        try {
            const res = await fetch(`${this.backendUrl}/api/v1/meta/location-data?country=NG`);
            const data = await res.json();
            if (data.success) {
                this.geo.countryCode = data.countryCode;
                this.geo.currencySymbol = data.currencySymbol || "₦";
                if (data.states && data.states.length > 0) {
                    this.geo.regionName = data.states[3] || data.states[0];
                }
            }
        } catch (e) {
            console.warn("Geo lookup fallback to default local settings:", e);
        }

        if (typeof applyAutomaticGeoAndCurrencyLock === 'function') {
            applyAutomaticGeoAndCurrencyLock(this.geo.countryCode, this.geo.regionName);
        }
        this.updateGrindHUDDisplay();
        this.updateHUDDisplay();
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

    updateHUDDisplay() {
        const walletHud = document.getElementById("hud-settlement-balance");
        if (walletHud) {
            walletHud.innerText = `${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(2)}`;
        }
    }

    // 3. AD VIEW CAP HOOK & HMAC SIGNED VERIFICATION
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
            const response = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Device-Signature': signature
                },
                body: payloadStr
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Ad validation error");

            if (!isSundayGrand) {
                this.user.dailyAdViews++;
                const badge = document.getElementById("ad-limit-badge");
                if (badge) badge.innerText = `${this.user.dailyAdViews} / ${this.MAX_DAILY_ADS} DAILY`;
                
                const playerShareLocal = result.amount_credited || (0.001 * (this.geo.exchangeRate || 1.0));
                this.user.realMoneyWallet += playerShareLocal;
                this.updateHUDDisplay();
                alert(`Ad View Credited! +${this.geo.currencySymbol}${playerShareLocal.toFixed(4)} added to your Real Money Wallet.`);
            } else {
                alert("Sunday Grand Sweepstakes Ticket Voucher registered successfully under the 30% jackpot allocation rule!");
            }
        } catch (err) {
            console.warn("Offline ad fallback verification:", err);
            if (!isSundayGrand) {
                this.user.dailyAdViews++;
                const playerShareLocal = 0.001 * this.geo.exchangeRate;
                this.user.realMoneyWallet += playerShareLocal;
                this.updateHUDDisplay();
                alert(`Offline Ad Credited! +${this.geo.currencySymbol}${playerShareLocal.toFixed(4)} added.`);
            }
        }
    }

    async dispatchWithdrawal(accountNumber, bankCode) {
        const minThresholdLocal = 1.00 * this.geo.exchangeRate;
        if (this.user.realMoneyWallet < minThresholdLocal) {
            alert(`Minimum extraction threshold is $1.00 USD equivalent (${this.geo.currencySymbol}${minThresholdLocal.toFixed(2)})!`);
            return;
        }

        try {
            const response = await fetch(`${this.backendUrl}/api/v1/finance/withdraw`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: this.user.id,
                    account_number: accountNumber,
                    bank_code: bankCode,
                    amount: this.user.realMoneyWallet,
                    exchange_rate: this.geo.exchangeRate
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Withdrawal failed");

            this.user.realMoneyWallet = result.remaining_balance || 0;
            this.updateHUDDisplay();
            alert(`Extraction dispatched successfully via ${result.gateway_routed}! Remaining balance: ${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(2)}`);
        } catch (err) {
            alert(`Extraction dispatch failed: ${err.message}`);
        }
    }
}

// Global Engine Instance
window.CDEngine = new CDFlightEngine();

// Register Vault Tasks & UI Bindings
document.addEventListener("DOMContentLoaded", () => {
    const taskBtn1 = document.getElementById("btn-regional-telemetry-task");
    if (taskBtn1) {
        taskBtn1.addEventListener("click", () => {
            window.CDEngine.grindTracker.vaultTasksDone++;
            window.CDEngine.updateGrindHUDDisplay();
        });
    }
    const taskBtn2 = document.getElementById("btn-atmospheric-ballast-task");
    if (taskBtn2) {
        taskBtn2.addEventListener("click", () => {
            window.CDEngine.grindTracker.vaultTasksDone++;
            window.CDEngine.updateGrindHUDDisplay();
        });
    }
});
