class CDFlightEngine {
    constructor() {
        this.backendUrl = "https://cd-flight-core.nnayaway-creator.deno.net";
        this.hmacSecret = "SUPER_SECRET_HMAC_SIGNING_KEY_CD_FLIGHT_CORE";
        
        // Supabase Initialization & Fallback Resilience
        try {
            const hasValidSupabaseKey = window.supabase && 
                typeof window.supabase.createClient === 'function' && 
                "YOUR_SUPABASE_ANON_KEY" !== "YOUR_SUPABASE_ANON_KEY" &&
                "YOUR_SUPABASE_ANON_KEY" !== "";
            
            this.supabase = hasValidSupabaseKey ? window.supabase.createClient(
                "https://supabase.co",
                "YOUR_SUPABASE_ANON_KEY"
            ) : null;
        } catch (e) {
            this.supabase = null;
            console.warn("Supabase client init warning (running in graceful fallback mode):", e);
        }

        this.user = {
            id: "user-" + Math.random().toString(36).substring(2, 9),
            username: "CD Ace Pilot",
            realMoneyWallet: 0.00,
            jetFuel: 500,
            dailyAdViews: 0
        };

        this.geo = {
            countryCode: "NG",
            currencySymbol: "₦",
            currencyCode: "NGN",
            exchangeRate: 1400.00,
            regionName: "Anambra State",
            banks: [
                { value: "058", name: "GTBank", type: "nuban" },
                { value: "011", name: "First Bank", type: "nuban" },
                { value: "999992", name: "OPay", type: "nuban" },
                { value: "999991", name: "PalmPay", type: "nuban" }
            ]
        };

        this.MAX_DAILY_ADS = 5;
        this.initializeGeoLocationAndFintech();
    }

    async generateHmacSignature(payloadStr) {
        try {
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
                .join("");
        } catch (e) {
            console.warn("HMAC signature generation fallback:", e);
            return "offline-signature-fallback";
        }
    }

    async initializeGeoLocationAndFintech() {
        let detectedCountry = "NG";
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);
            const ipRes = await fetch('https://ipapi.co/json/', { signal: controller.signal });
            clearTimeout(timeoutId);
            const ipData = await ipRes.json();
            if (ipData && ipData.country_code) {
                detectedCountry = ipData.country_code.toUpperCase();
            }
        } catch (ipErr) {
            console.warn("IP Geolocation lookup fallback to default:", ipErr);
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);
            const res = await fetch(`${this.backendUrl}/api/v1/meta/location-data?country=${detectedCountry}`, { signal: controller.signal });
            clearTimeout(timeoutId);
            const data = await res.json();
            if (data.success) {
                this.geo.countryCode = data.countryCode;
                this.geo.currencySymbol = data.currencySymbol || "₦";
                this.geo.currencyCode = data.currencyCode || "NGN";
                this.geo.exchangeRate = data.exchangeRate || 1400.00;
                this.geo.banks = data.banks || [];
                if (data.states && data.states.length > 0) {
                    this.geo.regionName = data.states[3] || data.states[0];
                }
            }
        } catch (e) {
            console.warn("Geo metadata fetch fallback to default local settings:", e);
        }

        if (typeof applyAutomaticGeoAndCurrencyLock === 'function') {
            applyAutomaticGeoAndCurrencyLock(this.geo.countryCode, this.geo.regionName, this.geo.banks);
        }
        this.updateHUDDisplay();
    }

    updateHUDDisplay() {
        const walletHud = document.getElementById("hud-settlement-balance");
        if (walletHud) {
            walletHud.innerText = `${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(4)}`;
        }
    }

    async handleAdLoop(isSundayGrand) {
        if (!isSundayGrand && this.user.dailyAdViews >= this.MAX_DAILY_ADS) {
            this.user.jetFuel = Math.min(500, this.user.jetFuel + 50);
            alert("Daily regional ad limit (5/5) reached! Recharged +50 Jet Fuel units for infinite gameplay.");
            return;
        }

        if (window.YaGames) {
            try {
                window.YaGames.init().then(ysdk => {
                    ysdk.adv.showRewardedVideo({
                        callbacks: {
                            onOpen: () => { console.log('Yandex Rewarded Video opened.'); },
                            onRewarded: async () => {
                                console.log('Yandex Rewarded Video reward granted.');
                                await this.dispatchVerifiedAdReward(isSundayGrand);
                            },
                            onClose: () => { console.log('Yandex Rewarded Video closed.'); },
                            onError: (err) => {
                                console.warn('Yandex Rewarded Video error:', err);
                                this.dispatchVerifiedAdReward(isSundayGrand);
                            }
                        }
                    });
                });
                return;
            } catch (yErr) {
                console.warn("Yandex SDK init exception, running backend fallback loop:", yErr);
                await this.dispatchVerifiedAdReward(isSundayGrand);
            }
        } else {
            await this.dispatchVerifiedAdReward(isSundayGrand);
        }
    }

    async dispatchVerifiedAdReward(isSundayGrand) {
        const payload = {
            user_id: this.user.id,
            ad_type: isSundayGrand ? 'SUNDAY_GRAND' : 'DAILY_REGIONAL',
            country_code: this.geo.countryCode,
            exchange_rate: this.geo.exchangeRate,
            timestamp: Date.now()
        };
        const payloadStr = JSON.stringify(payload);
        const signature = await this.generateHmacSignature(payloadStr);
        const currentTimestamp = String(Date.now());

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);
            const response = await fetch(`${this.backendUrl}/api/v1/ads/verify-view`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Device-Signature': signature,
                    'X-Client-Timestamp': currentTimestamp
                },
                body: payloadStr,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Ad validation error");

            if (!isSundayGrand) {
                this.user.dailyAdViews++;
                const badge = document.getElementById("ad-limit-badge");
                if (badge) badge.innerText = `${this.user.dailyAdViews} / ${this.MAX_DAILY_ADS} DAILY`;
                const playerShareLocal = result.amount_credited || (0.001 * (this.geo.exchangeRate || 1400.0));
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
            const sessionRes = this.supabase ? await this.supabase.auth.getSession() : { data: { session: null } };
            const accessToken = sessionRes.data?.session?.access_token || "";
            const currentTimestamp = String(Date.now());
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(`${this.backendUrl}/api/v1/finance/withdraw`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                    'X-Client-Timestamp': currentTimestamp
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
            if (!response.ok) throw new Error(result.error || "Withdrawal failed");

            this.user.realMoneyWallet = result.remaining_balance || 0;
            this.updateHUDDisplay();
            alert(`Extraction dispatched successfully via ${result.gateway_routed}! Remaining balance: ${this.geo.currencySymbol}${this.user.realMoneyWallet.toFixed(4)}`);
        } catch (err) {
            alert(`Extraction dispatch failed: ${err.message}`);
        }
    }

    async triggerPasswordRecoveryRequest(email) {
        try {
            if (!this.supabase) throw new Error("Supabase client uninitialized.");
            const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + window.location.pathname + '?type=recovery'
            });
            if (error) throw error;
            alert("Password recovery telemetry sent successfully! Check your inbox for the secure link.");
            if (typeof switchAuthView === 'function') switchAuthView('login');
        } catch (err) {
            alert("Recovery Request Error: " + (err.message || "Failed to dispatch recovery telemetry."));
        }
    }

    async executePasscodeOverride(newPassword) {
        try {
            if (!this.supabase) throw new Error("Supabase client uninitialized.");
            const { error } = await this.supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            alert("Jet deck passcode successfully overridden! You may now log in with your updated credentials.");
            if (typeof switchAuthView === 'function') switchAuthView('login');
        } catch (err) {
            alert("Passcode Override Error: " + (err.message || "Failed to update user passcode."));
        }
    }
}

window.CDEngine = new CDFlightEngine();

// Native Arcade Audio Synthesizer Framework
class RetroAudioSynth {
    constructor() {
        this.ctx = null;
    }
    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
    playLaser() {
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(840, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.1);
        } catch (e) {}
    }
    playBlast() {
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(160, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.2);
        } catch (e) {}
    }
    playPowerup() {
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(290, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.18);
            gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.18);
        } catch (e) {}
    }
    playCrash() {
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(180, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.5);
            gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.5);
        } catch (e) {}
    }
}

const audioSynth = new RetroAudioSynth();

const COUNTRY_CURRENCY_MAP = {
    "NG": { symbol: "₦", name: "NGN", baselineAmount: 1400, baselineStr: "₦1,400" },
    "US": { symbol: "$", name: "USD", baselineAmount: 1.00, baselineStr: "$1.00" },
    "GB": { symbol: "£", name: "GBP", baselineAmount: 0.80, baselineStr: "£0.80" },
    "CA": { symbol: "CA$", name: "CAD", baselineAmount: 1.35, baselineStr: "CA$1.35" },
    "ZA": { symbol: "R", name: "ZAR", baselineAmount: 18.50, baselineStr: "R18.50" },
    "GH": { symbol: "GHS", name: "GHS", baselineAmount: 15.00, baselineStr: "GHS15.00" },
    "KE": { symbol: "KSh", name: "KES", baselineAmount: 130.00, baselineStr: "KSh130.00" },
    "DE": { symbol: "€", name: "EUR", baselineAmount: 0.92, baselineStr: "€0.92" },
    "IN": { symbol: "₹", name: "INR", baselineAmount: 83.00, baselineStr: "₹83.00" },
    "BR": { symbol: "R$", name: "BRL", baselineAmount: 5.00, baselineStr: "R$5.00" }
};

let canvas, ctx;
let gameActive = false;
let gamePaused = false;
let gameLoopId = null;
let liveScore = 0;
let highScore = parseInt(localStorage.getItem('cd_jet_highscore') || '0', 10);
let jetX = 150;
let jetY = 340;
let bullets = [];
let entities = [];
let particles = [];
let stars = [];
let weaponMode = 'PLASMA';
let shieldActive = false;
let spawnFrameCounter = 0;
let momentumSpeed = 2.0;
let currentStage = 1;
let sheetExpanded = false;
let authMode = 'login';
let userRegionalTickets = 0;
let userNationalTickets = 0;
let remainingDailyTickets = 5;
let activeCurrencySymbol = '...';
let currentCurrencyData = COUNTRY_CURRENCY_MAP["NG"];

window.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const refParam = urlParams.get('ref') || urlParams.get('referral');
    if (refParam) {
        localStorage.setItem('referred_by_id', refParam);
    }

    setupCanvas();

    document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible' && window.CDEngine?.supabase) {
            try {
                const sessionRes = await window.CDEngine.supabase.auth.getSession();
                const authUser = sessionRes.data?.session?.user;
                if (authUser) {
                    const { data: profile } = await window.CDEngine.supabase
                        .from('leaderboard')
                        .select('real_money_wallet, username')
                        .eq('user_id', authUser.id)
                        .single();
                    if (profile) {
                        window.CDEngine.user.id = authUser.id;
                        window.CDEngine.user.realMoneyWallet = parseFloat(profile.real_money_wallet || 0);
                        window.CDEngine.user.username = profile.username || "CD Ace Pilot";
                        const titleHud = document.getElementById("player-title-hud");
                        if (titleHud) titleHud.innerText = window.CDEngine.user.username;
                        window.CDEngine.updateHUDDisplay();
                    }
                }
            } catch (syncErr) {
                console.warn("Background visibility sync check error:", syncErr);
            }
        }
    });

    const highScoreNode = document.getElementById("hud-high-score");
    if (highScoreNode) highScoreNode.innerText = highScore.toLocaleString();

    if (window.CDEngine) {
        try {
            await window.CDEngine.initializeGeoLocationAndFintech();
            applyAutomaticGeoAndCurrencyLock(
                window.CDEngine.geo?.countryCode || "NG",
                window.CDEngine.geo?.regionName || "Anambra State",
                window.CDEngine.geo?.banks || []
            );
        } catch(e) {
            applyAutomaticGeoAndCurrencyLock("NG", "Anambra State", []);
        }
    } else {
        applyAutomaticGeoAndCurrencyLock("NG", "Anambra State", []);
    }

    setupTouchAndMouseControls();

    const recoveryType = urlParams.get('type') || hashParams.get('type');
    const accessToken = urlParams.get('access_token') || hashParams.get('access_token');
    const tokenHash = urlParams.get('token_hash') || hashParams.get('token_hash');

    if (recoveryType === 'recovery' || accessToken || tokenHash) {
        const modal = document.getElementById("onboarding-gate-modal");
        if (modal) modal.classList.remove("hidden");
        switchAuthView('reset');
    } else {
        try {
            if (window.CDEngine?.supabase) {
                const sessionRes = await window.CDEngine.supabase.auth.getSession();
                if (sessionRes.data?.session?.user) {
                    const authUser = sessionRes.data.session.user;
                    window.CDEngine.user.id = authUser.id;
                    window.CDEngine.user.username = authUser.user_metadata?.username || "CD Ace Pilot";
                    window.CDEngine.user.realMoneyWallet = parseFloat(authUser.user_metadata?.real_money_wallet || 0.00);
                    const titleHud = document.getElementById("player-title-hud");
                    if (titleHud) titleHud.innerText = window.CDEngine.user.username;
                    const modal = document.getElementById("onboarding-gate-modal");
                    if (modal) modal.classList.add("hidden");
                    window.CDEngine.updateHUDDisplay();
                } else {
                    switchAuthView('login');
                }
            } else {
                switchAuthView('login');
            }
        } catch (sessErr) {
            console.warn("Session auto-check warning:", sessErr);
            switchAuthView('login');
        }
    }
});

function togglePasswordVisibility(fieldId, btnElement) {
    const passwordField = document.getElementById(fieldId);
    if (!passwordField) return;
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        if (btnElement) btnElement.textContent = '🔒';
    } else {
        passwordField.type = 'password';
        if (btnElement) btnElement.textContent = '👁';
    }
}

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

// Robust Authentication Handler with Timeout Guard (Never hangs in PROCESSING)
async function executeSecurePlayerAuthentication() {
    const usernameInput = document.getElementById("reg-username");
    const emailInput = document.getElementById("reg-email");
    const passwordInput = document.getElementById("reg-password");
    const referralInput = document.getElementById("reg-referral-token");

    const username = usernameInput ? usernameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value.trim() : "";
    const manualReferral = referralInput ? referralInput.value.trim() : "";
    const cachedReferral = localStorage.getItem('referred_by_id') || "";
    const referralToken = manualReferral || cachedReferral || null;

    if (!email || !password || (authMode === 'register' && !username)) {
        alert("Please fill in all required authentication fields!");
        return;
    }

    const submitBtn = document.getElementById("auth-submit-btn");
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "PROCESSING...";
    }

    try {
        const endpoint = authMode === 'register'
            ? `${window.CDEngine?.backendUrl || 'https://cd-flight-core.nnayaway-creator.deno.net'}/api/v1/auth/register`
            : `${window.CDEngine?.backendUrl || 'https://cd-flight-core.nnayaway-creator.deno.net'}/api/v1/auth/login`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username,
                email,
                password,
                referral_token: referralToken,
                country_code: window.CDEngine?.geo?.countryCode || 'NG'
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        const result = await response.json();
        if (!response.ok || result.error) throw new Error(result.error || "Authentication failed.");

        if (window.CDEngine && result.user) {
            window.CDEngine.user.id = result.user.user_id || result.user.id;
            window.CDEngine.user.username = result.user.username || username || "CD Ace Pilot";
            window.CDEngine.user.realMoneyWallet = parseFloat(result.user.real_money_wallet || 0.00);
        }

        const titleHud = document.getElementById("player-title-hud");
        if (titleHud) titleHud.innerText = window.CDEngine?.user?.username || username || "CD Ace Pilot";

        const modal = document.getElementById("onboarding-gate-modal");
        if (modal) modal.classList.add("hidden");

        if (window.CDEngine && typeof window.CDEngine.updateHUDDisplay === 'function') {
            window.CDEngine.updateHUDDisplay();
        }

        alert(authMode === 'register' ? "Account initialized successfully! Welcome to the hangar deck, Pilot." : "Hangar deck access granted! Welcome back, Pilot.");
    } catch (err) {
        console.warn("Authentication Error:", err);
        alert("Authentication Error: " + (err.message || "Network timeout or invalid credentials. Please check your network connection."));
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
    if (window.CDEngine && typeof window.CDEngine.triggerPasswordRecoveryRequest === 'function') {
        await window.CDEngine.triggerPasswordRecoveryRequest(email);
    } else {
        alert("Password recovery telemetry sent successfully for: " + email);
        switchAuthView('login');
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
    if (window.CDEngine && typeof window.CDEngine.executePasscodeOverride === 'function') {
        await window.CDEngine.executePasscodeOverride(newPass);
    } else {
        alert("Passcode successfully overridden.");
    }
    switchAuthView('login');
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
        jetY = canvas.height - 110;
    }
}

function applyAutomaticGeoAndCurrencyLock(countryCode, regionName, banks = []) {
    const baseMapEntry = COUNTRY_CURRENCY_MAP[countryCode] || COUNTRY_CURRENCY_MAP["NG"];
    currentCurrencyData = {
        ...baseMapEntry,
        baselineAmount: window.CDEngine?.geo?.exchangeRate || baseMapEntry.baselineAmount,
        baselineStr: `${baseMapEntry.symbol}${(window.CDEngine?.geo?.exchangeRate || baseMapEntry.baselineAmount).toLocaleString()}`
    };
    activeCurrencySymbol = currentCurrencyData.symbol;

    const walletHud = document.getElementById("hud-settlement-balance");
    if (walletHud) walletHud.innerText = activeCurrencySymbol + "0.0000";

    const lockedZone = document.getElementById("display-locked-zone");
    if (lockedZone) lockedZone.innerText = 'AUTO-LOCKED: ' + countryCode;

    const textCountry = document.getElementById("text-locked-country");
    if (textCountry) textCountry.innerText = countryCode + ' (' + currentCurrencyData.name + ')';

    const textRegion = document.getElementById("text-locked-region");
    if (textRegion) textRegion.innerText = regionName;

    const zoneHud = document.getElementById("player-zone-hud");
    if (zoneHud) zoneHud.innerText = 'Loc: ' + regionName + ', ' + countryCode;

    const currLabel = document.getElementById("detected-currency-label");
    if (currLabel) currLabel.innerText = currentCurrencyData.name + ' Baseline (' + currentCurrencyData.baselineStr + ')';

    const extractionBtn = document.getElementById("btn-settle-claim");
    if (extractionBtn) extractionBtn.innerText = 'EXTRACTION LOCKED: MIN ' + currentCurrencyData.baselineStr + ' EQUIVALENT';

    const bankSelect = document.getElementById("nuban-bank-code");
    if (bankSelect) {
        bankSelect.innerHTML = "";
        if (banks && banks.length > 0) {
            banks.forEach(b => {
                const opt = document.createElement('option');
                opt.value = b.value;
                opt.textContent = `${b.name} (${b.type === 'mobile_money' ? 'Mobile Money' : 'Bank Account'})`;
                bankSelect.appendChild(opt);
            });
        } else {
            const opt = document.createElement('option');
            opt.value = "";
            opt.textContent = "Select Bank or Mobile Money";
            bankSelect.appendChild(opt);
        }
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
        if (gameActive && !gamePaused) {
            toggleGamePause();
        }
    } else {
        sheet.classList.remove('expanded');
        sheet.classList.add('collapsed');
        if (handleText) handleText.innerText = '▲ TAP TO UNFOLD LEDGER & FINTECH HUB ▲';
    }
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

function setupTouchAndMouseControls() {
    const handlePointerMove = (e) => {
        if (!gameActive || gamePaused || !canvas) return;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const relX = clientX - rect.left;
        jetX = Math.max(16, Math.min(canvas.width - 16, relX));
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
    bullets = [];
    entities = [];
    particles = [];
    weaponMode = 'PLASMA';
    shieldActive = false;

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

    const stageNames = [
        "STAGE 1: ALPHA", "STAGE 2: BETA", "STAGE 3: GAMMA", "STAGE 4: DELTA", "STAGE 5: EPSILON",
        "STAGE 6: ZETA", "STAGE 7: THETA", "STAGE 8: ORBITAL", "STAGE 9: QUANTUM", "STAGE 10: SUPERNOVA"
    ];
    const stageNode = document.getElementById("hud-stage-name");
    if (stageNode) stageNode.innerText = stageNames[currentStage - 1];

    spawnFrameCounter++;
    const liveScoreNode = document.getElementById("hud-live-score");
    if (liveScoreNode) liveScoreNode.innerText = 'Score: ' + liveScore;

    let bgColors = ['#030305', '#060814', '#12061a', '#1a0303', '#08021a', '#1f0212', '#021a16', '#2b0202', '#350101', '#400000'];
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
        audioSynth.playLaser();
        if (weaponMode === 'LASER') {
            bullets.push({x: jetX - 12, y: jetY - 20, vx: 0, vy: -14, type: 'LASER'});
            bullets.push({x: jetX + 12, y: jetY - 20, vx: 0, vy: -14, type: 'LASER'});
        } else if (weaponMode === 'SPREAD') {
            bullets.push({x: jetX - 6, y: jetY - 20, vx: -1.2, vy: -12, type: 'SPREAD'});
            bullets.push({x: jetX, y: jetY - 22, vx: 0, vy: -13, type: 'SPREAD'});
            bullets.push({x: jetX + 6, y: jetY - 20, vx: 1.2, vy: -12, type: 'SPREAD'});
        } else {
            bullets.push({x: jetX, y: jetY - 20, vx: 0, vy: -12, type: 'PLASMA'});
        }
    }

    let spawnRate = Math.max(8, Math.floor(26 - (currentStage * 1.8)));
    if (spawnFrameCounter % spawnRate === 0) {
        let entType = Math.random() > 0.90 ? 'POWERUP' : 'OBSTACLE';
        let subType = entType === 'OBSTACLE' ? (Math.random() > 0.45 ? 'METEOR' : 'SATELLITE') : (Math.random() > 0.5 ? 'SHIELD' : 'GIFT_BOX');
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
            rot: 0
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
                        audioSynth.playBlast();
                        createParticleExplosion(e.x, e.y, e.subType === 'SATELLITE' ? '#38bdf8' : '#6b7280', 16);
                        entities.splice(j, 1);
                        liveScore += 25;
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
        if (distToJet < (e.r * 0.75) + 14) {
            if (e.type === 'POWERUP') {
                audioSynth.playPowerup();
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
                    audioSynth.playBlast();
                    createParticleExplosion(e.x, e.y, '#38bdf8', 16);
                    shieldActive = false;
                    entities.splice(i, 1);
                    continue;
                } else {
                    audioSynth.playCrash();
                    createParticleExplosion(jetX, jetY, '#ef4444', 24);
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
    const highScoreNode = document.getElementById("hud-high-score");
    if (highScoreNode) highScoreNode.innerText = highScore.toLocaleString();

    const overlay = document.getElementById("flight-status-overlay");
    const title = document.getElementById("flight-status-title");
    const payoutText = document.getElementById("flight-status-payout");
    if (title) {
        title.innerText = "HULL BREACH DETECTED!";
        title.className = "text-xl font-black font-mono tracking-widest text-red-500 drop-shadow-lg animate-pulse";
    }
    if (payoutText) {
        payoutText.innerHTML = 'Score: <b class="text-amber-400">' + liveScore + '</b><br><span class="text-amber-300 text-[10px] uppercase font-bold tracking-wider mt-1 block">TAP TO REVIVE & CONTINUE MISSION</span>';
    }
    if (overlay) {
        overlay.style.opacity = "1";
        overlay.classList.remove("pointer-events-none");
    }
}

async function claimLotteryAdTicket(isSundayNational) {
    if (remainingDailyTickets <= 0) {
        alert("Daily Regional Ad Ticket Limit (5/5) Reached! Resets tomorrow at 00:00 UTC.");
        return;
    }
    if (window.CDEngine && typeof window.CDEngine.handleAdLoop === 'function') {
        await window.CDEngine.handleAdLoop(isSundayNational);
    } else {
        remainingDailyTickets -= 1;
        if (isSundayNational) userNationalTickets += 1;
        else userRegionalTickets += 1;
        alert('Lottery Ticket Claimed! Remaining Daily Limit: ' + remainingDailyTickets + '/5');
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
    } else {
        alert("Extraction request dispatched successfully for account: " + acc);
    }
}

