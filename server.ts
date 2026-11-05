// ========================================================================
// CD FLIGHT CORE BACKEND ARCHITECTURE: MULTI-CURRENCY PRODUCTION REGISTER
// FILE: server.ts — HARDENED SECURITY MATRIX & SWEEPSTAKES DRAW PIPELINE
// PIPELINE VERSION: v3.55-global — SECURE WEB WORKSPACE PROFILES
// CORE DEPLOYMENT TARGET: DENO DEPLOY EDGE DEPLOYMENT ENGINE
// ========================================================================
import { serve } from "https://deno.land"; import { createClient } from "https://esm.sh"; const SUPABASE_URL = Deno.env.get("SUPABASE_URL"); const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); const HMAC_SERVER_SECRET = Deno.env.get("DATABASE_SERVER_SECRET_KEY") || Deno.env.get("HMAC_SERVER_SECRET"); if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !HMAC_SERVER_SECRET) {
throw new Error("Missing critical environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and HMAC_SERVER_SECRET must be set globally within the environment."); } const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } }); const CORS_HEADERS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp, x-paystack-signature, x-flutterwave-signature", "Content-Type": "application/json" };

const JURISDICTION_MAP: Record<string, JurisdictionDefinition> = {
  NG: { countryCode: "NG", countryName: "Nigeria", currencySymbol: "₦", currencyCode: "NGN", exchangeRate: 1400.00, states: ["Lagos State", "Kano State", "Anambra State"],
    banks: [
      { value: "058", name: "GTBank", type: "nuban" }, { value: "011", name: "First Bank", type: "nuban" },
      { value: "999992", name: "OPay", type: "nuban" }, { value: "999991", name: "PalmPay", type: "nuban" },
      { value: "100004", name: "Moniepoint MFB", type: "nuban" }, { value: "50606", name: "Kuda Bank", type: "nuban" }
    ]
  },
  GH: { countryCode: "GH", countryName: "Ghana", currencySymbol: "GH₵", currencyCode: "GHS", exchangeRate: 15.00, states: ["Greater Accra", "Ashanti Region"],
    banks: [
      { value: "MTN_MOMO", name: "MTN MoMo Express", type: "mobile_money" }, { value: "TELECEL", name: "Telecel Cash", type: "mobile_money" }, { value: "GCB", name: "GCB Bank Limited", type: "nuban" }
    ]
  },
  KE: { countryCode: "KE", countryName: "Kenya", currencySymbol: "KSh", currencyCode: "KES", exchangeRate: 130.00, states: ["Nairobi County", "Mombasa County"],
    banks: [
      { value: "MPESA", name: "Safaricom M-Pesa", type: "mobile_money" }, { value: "EQUITY", name: "Equity Bank Kenya", type: "nuban" }, { value: "KCB", name: "KCB Bank", type: "nuban" }
    ]
  },
  ZA: { countryCode: "ZA", countryName: "South Africa", currencySymbol: "R", currencyCode: "ZAR", exchangeRate: 18.50, states: ["Gauteng", "Western Cape"],
    banks: [
      { value: "FNB", name: "First National Bank", type: "eft" }, { value: "ABSA", name: "ABSA Bank", type: "eft" }, { value: "CAPITEC", name: "Capitec Bank", type: "eft" }
    ]
  },
  EG: { countryCode: "EG", countryName: "Egypt", currencySymbol: "E£", currencyCode: "EGP", exchangeRate: 48.50, states: ["Cairo Core", "Alexandria"],
    banks: [
      { value: "CIB", name: "Commercial International Bank", type: "nuban" }, { value: "VODAFONE_CASH", name: "Vodafone Cash Egypt", type: "mobile_money" }
    ]
  },
  UG: { countryCode: "UG", countryName: "Uganda", currencySymbol: "USh", currencyCode: "UGX", exchangeRate: 3700.00, states: ["Kampala Core", "Entebbe"],
    banks: [
      { value: "MTN_UG", name: "MTN MoMo Uganda", type: "mobile_money" }, { value: "AIRTEL_UG", name: "Airtel Money Uganda", type: "mobile_money" }
    ]
  },
  TZ: { countryCode: "TZ", countryName: "Tanzania", currencySymbol: "TSh", currencyCode: "TZS", exchangeRate: 2700.00, states: ["Dar es Salaam", "Arusha"],
    banks: [
      { value: "VODA_MPESA_TZ", name: "Vodacom M-Pesa Tanzania", type: "mobile_money" }, { value: "CRDB", name: "CRDB Bank", type: "nuban" }
    ]
  },
  RW: { countryCode: "RW", countryName: "Rwanda", currencySymbol: "FRw", currencyCode: "RWF", exchangeRate: 1350.00, states: ["Kigali Central", "Butare"],
    banks: [
      { value: "MTN_RW", name: "MTN MoMo Rwanda", type: "mobile_money" }, { value: "BK", name: "Bank of Kigali", type: "nuban" }
    ]
  },
  BR: { countryCode: "BR", countryName: "Brazil", currencySymbol: "R$", currencyCode: "BRL", exchangeRate: 5.70, states: ["São Paulo", "Rio de Janeiro"],
    banks: [
      { value: "PIX", name: "PIX Instant Transfer Vector", type: "bacs" }, { value: "NUBANK", name: "Nubank Brazil", type: "bacs" }
    ]
  },
  IN: { countryCode: "IN", countryName: "India", currencySymbol: "₹", currencyCode: "INR", exchangeRate: 83.50, states: ["Mumbai District", "Delhi Core"],
    banks: [
      { value: "UPI", name: "UPI Instant Gateway Node", type: "bacs" }, { value: "SBI", name: "State Bank of India", type: "bacs" }
    ]
  },
  US: { countryCode: "US", countryName: "United States", currencySymbol: "$", currencyCode: "USD", exchangeRate: 1.00, states: ["California", "New York"],
    banks: [
      { value: "STRIPE", name: "Stripe ACH Deposit", type: "bacs" }, { value: "PAYPAL", name: "PayPal Transfer", type: "bacs" }
    ]
  },
  GB: { countryCode: "GB", countryName: "United Kingdom", currencySymbol: "£", currencyCode: "GBP", exchangeRate: 0.78, states: ["London Core", "Manchester"],
    banks: [
      { value: "FPS", name: "UK Faster Payments System", type: "bacs" }, { value: "BARCLAYS_UK", name: "Barclays Bank UK", type: "bacs" }
    ]
  }
};

// 4. CRITICAL UTILITY METHOD: ENSURE VALID UUID MATRIX FORMAT
function ensureValidUuid(token: string | null): string {
  if (!token) return "00000000-0000-0000-0000-000000000000";
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(token.trim())) return token.trim();
  
  let hash = 0;
  const cleanStr = token.trim();
  for (let i = 0; i < cleanStr.length; i++) {
    hash = ((hash << 5) - hash) + cleanStr.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `${hex.substring(0, 8)}-0000-4000-8000-${hex.substring(0, 4)}00000000`;
}

// 5. ANTI-CHEAT SYNC LAYER: SECURITY SIGNATURE HMAC VALIDATION (FIXED SERIALIZATION DRIFT)
async function verifyHmacSignature(rawBodyText: string, signature: string): Promise<boolean> {
  try {
    if (!signature || signature.trim() === "") return false;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(HMAC_SERVER_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const hexBytes = signature.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16));
    if (!hexBytes) return false;
    return await crypto.subtle.verify(
      "HMAC", 
      key, 
      new Uint8Array(hexBytes),
      encoder.encode(rawBodyText)
    );
  } catch (e) {
    console.error("Cryptographic hardware evaluation fault:", e);
    return false;
  }
}


// 6. MAIN HTTP EDGE RUNTIME STREAM ENGINE RECEPTACLE
serve(async (req: Request) => {
  // Handle global CORS pre-flight inquiries seamlessly
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  // SECURITY LEVEL 1: ABSOLUTE TIMESTAMP TIMEOUT & SKEW SECURITY CHECK
  if (req.method === "POST" && !path.includes("/cron/")) {
    const clientTimestampStr = req.headers.get("X-Client-Timestamp");
    if (!clientTimestampStr) {
      return new Response(
        JSON.stringify({ error: "Security Lock Active: Missing execution verification sequence validation header." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
    const clientTimestamp = Number(clientTimestampStr);
    const serverTimestamp = Date.now();
    // Deny automated malicious replay requests leaking past a tight 60-second window
    if (isNaN(clientTimestamp) || Math.abs(serverTimestamp - clientTimestamp) > 60000) {
      return new Response(
        JSON.stringify({ error: "Security Lock Active: Request timestamp skew exceeds standard 60-second tolerance parameters." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
  }

 try {
    // GLOBAL REGIONAL NODE METADATA ROUTE (LOCATION-HYDRATION LAYER)
    // ENDPOINT: GET /api/v1/meta/location-data
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const countryCode = (url.searchParams.get("country") || "NG").toUpperCase();
      const jurisdiction = JURISDICTION_MAP[countryCode] || JURISDICTION_MAP["NG"];
      return new Response(
        JSON.stringify({
          success: true,
          countryCode: jurisdiction.countryCode,
          countryName: jurisdiction.countryName,
          currencySymbol: jurisdiction.currencySymbol,
          currencyCode: jurisdiction.currencyCode,
          exchangeRate: jurisdiction.exchangeRate,
          states: jurisdiction.states,
          banks: jurisdiction.banks
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

// SECURE PASSWORD RESET OVERRIDE ENDPOINT
// ENDPOINT: POST /api/v1/auth/reset-override
if (path === "/api/v1/auth/reset-override" && req.method === "POST") {
  const { password, token } = await req.json();

  if (!password || !token) {
    return new Response(
      JSON.stringify({ error: "Missing required password or token update parameters." }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    // 1. Validate recovery token inside the security incident logs
    const { data: incidentLog, error: logError } = await supabase
      .from("security_incident_logs")
      .select("user_id, payload_snapshot")
      .eq("incident_type", "PASSWORD_RECOVERY_INTENT_TOKEN_GENERATED")
      .like("payload_snapshot", `%${token.trim()}%`)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (logError || !incidentLog) {
      return new Response(
        JSON.stringify({ error: "Access Denied: Secure verification token is invalid or expired." }),
        { status: 401, headers: CORS_HEADERS }
      );
    }

    // 2. Check if token has already been consumed to prevent multi-use exploitation
    const { data: consumedCheck } = await supabase
      .from("security_incident_logs")
      .select("id")
      .eq("incident_type", "PASSWORD_RECOVERY_TOKEN_CONSUMED")
      .like("payload_snapshot", `%${token.trim()}%`)
      .limit(1);

    if (consumedCheck && consumedCheck.length > 0) {
      return new Response(
        JSON.stringify({ error: "Access Denied: This security token has already been consumed." }),
        { status: 410, headers: CORS_HEADERS }
      );
    }

    const pilotUserId = incidentLog.user_id;

    // 3. Securely hash the new plain-text passcode using standard SHA-256 process
    const encoder = new TextEncoder();
    const passData = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", passData);
    const updatedPasswordHash = Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join("");

    // 4. Update the pilot's profile entry if the account is active and non-blacklisted
    const { data: pilotProfile, error: updateError } = await supabase
      .from("leaderboard")
      .update({ 
        password_hash: updatedPasswordHash,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", pilotUserId)
      .eq("is_blacklisted", false)
      .select("user_id")
      .single();

    if (updateError || !pilotProfile) {
      return new Response(
        JSON.stringify({ error: "Account update rejected: Pilot account is locked or suspended." }),
        { status: 403, headers: CORS_HEADERS }
      );
    }

    // 5. Track token destruction by logging consumption parameters into security archives
    await supabase.from("security_incident_logs").insert([{
      user_id: pilotUserId,
      incident_type: "PASSWORD_RECOVERY_TOKEN_CONSUMED",
      payload_snapshot: JSON.stringify({ 
        token_reference: token.trim(), 
        timestamp_epoch: Date.now() 
      })
    }]);

    // 6. Return a clean JSON validation confirmation mapping back to the client interface
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Jet deck passcode successfully overridden across localized nodes." 
      }), 
      { status: 200, headers: CORS_HEADERS }
    );

  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Internal security engine fault: " + err.message }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
}


   // 1. VERIFY & RECORD REWARDED AD VIEW ENDPOINT (HARDENED INTEGRITY MATCH)
// ENDPOINT: POST /api/v1/ads/verify-view
if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
  const signature = req.headers.get("X-Device-Signature") || "";
  
  // Explicitly collect the incoming stream as plain unparsed text string first
  const bodyText = await req.text();
  
  // Verify using the raw unparsed string directly against Web Crypto primitives
  const isSignatureGenuine = await verifyHmacSignature(bodyText, signature);
  
  // Parse payload only after signature validation step for state isolation
  let body: any = {};
  try {
    body = JSON.parse(bodyText);
  } catch (_pErr) {
    return new Response(
      JSON.stringify({ error: "Security Lock Active: Malformed JSON payload telemetry." }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!isSignatureGenuine) {
    const untrustedUser = body.user_id || null;
    
    // Instantly capture snapshot under the new ANTI_CHEAT_SIGNATURE_MISMATCH_ALERT key
    await supabase.from("security_incident_logs").insert([{
      user_id: untrustedUser,
      incident_type: "ANTI_CHEAT_SIGNATURE_MISMATCH_ALERT",
      payload_snapshot: bodyText
    }]);

    // Instantly terminate and execute severe blacklist lockdown if profile user ID context is matched
    if (untrustedUser) {
      await supabase.from("leaderboard")
        .update({ is_blacklisted: true })
        .eq("user_id", untrustedUser);
    }

    return new Response(
      JSON.stringify({ error: "Security Lock Active: Hangar telemetry signature verification rejected. Profile suspended." }),
      { status: 401, headers: CORS_HEADERS }
    );
  }


     const { user_id, ad_type, country_code, exchange_rate } = body;
      const { data: user } = await supabase
        .from("leaderboard")
        .select("daily_ad_views, real_money_wallet, current_energy, is_blacklisted")
        .eq("user_id", user_id)
        .single();

      if (!user || user.is_blacklisted) {
        return new Response(
          JSON.stringify({ error: "User profile unlinked or account permanently blacklisted." }),
          { status: 403, headers: CORS_HEADERS }
        );
      }

      if (user.daily_ad_views >= 5 && ad_type === 'DAILY_REGIONAL') {
        await supabase.from("leaderboard")
          .update({ current_energy: Math.min(500, user.current_energy + 50) })
          .eq("user_id", user_id);

        return new Response(
          JSON.stringify({ success: true, message: "Daily ad limit cap reached. +50 Jet Fuel units recharged." }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

     const playerShareUSD = 0.001;
      const activeExchangeRate = exchange_rate || JURISDICTION_MAP[country_code]?.exchangeRate || 1400.0;
      const playerShareLocal = playerShareUSD * activeExchangeRate;

      // Apply the local currency conversion factor directly to the leaderboard's "real_money_wallet" metric
      await supabase.from("leaderboard")
        .update({
          daily_ad_views: user.daily_ad_views + 1,
          real_money_wallet: user.real_money_wallet + playerShareLocal
        })
        .eq("user_id", user_id);

      return new Response(
        JSON.stringify({ success: true, amount_credited: playerShareLocal }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

   // Locate this path block inside server.ts:
// if (path === "/api/v1/finance/withdraw" && req.method === "POST") { ... }
// REPLACE the contents of that entire "if" block with this code:

if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
  const { user_id, account_number, bank_code, amount, exchange_rate } = await req.json();
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace("Bearer ", "").trim();

  if (!token) {
    return new Response(
      JSON.stringify({ error: "Access Denied: Missing system authorization session tracking token." }),
      { status: 401, headers: CORS_HEADERS }
    );
  }

  // 1. Authenticate and decode the incoming native session tracking JWT token against Supabase Auth Engine
  const { data: { user: authenticatedUser }, error: authError } = await supabase.auth.getUser(token);

  if (authError || !authenticatedUser || authenticatedUser.id !== user_id) {
    return new Response(
      JSON.stringify({ error: "Access Denied: Session token signature verification failed or profile mismatch dropped." }),
      { status: 403, headers: CORS_HEADERS }
    );
  }

  // 2. Query the non-blacklisted status directly from your public ledger
  const { data: user, error: userError } = await supabase
    .from("leaderboard")
    .select("real_money_wallet, is_blacklisted, country_code, username, email")
    .eq("user_id", user_id)
    .single();

  if (userError || !user || user.is_blacklisted) {
    return new Response(
      JSON.stringify({ error: "Account ineligible, suspended, or not found in central registry context." }),
      { status: 403, headers: CORS_HEADERS }
    );
  }

  const country = (user.country_code || "NG").toUpperCase();
  const jurisdiction = JURISDICTION_MAP[country] || JURISDICTION_MAP["NG"];
  const activeExchangeRate = Number(exchange_rate || jurisdiction.exchangeRate || 1400.00);
  const minThresholdLocal = Math.floor(1.00 * activeExchangeRate);

  // Ensure tracking loops evaluate and deduct from real money balances cleanly
  if (user.real_money_wallet < minThresholdLocal || amount < minThresholdLocal || amount > user.real_money_wallet) {
    return new Response(JSON.stringify({
      error: `Minimum extraction threshold is ${jurisdiction.currencySymbol}${minThresholdLocal.toLocaleString()} (${jurisdiction.currencyCode} Equiv) or insufficient funds.`
    }), { status: 400, headers: CORS_HEADERS });
  }

  const newWalletBalance = user.real_money_wallet - amount;
  const referenceId = `CD-GATEWAY-${user_id}-${Date.now()}`;

  const { error: updateError } = await supabase
    .from("leaderboard")
    .update({ real_money_wallet: newWalletBalance })
    .eq("user_id", user_id)
    .eq("real_money_wallet", user.real_money_wallet);

  if (updateError) {
    return new Response(
      JSON.stringify({ error: "Concurrent transaction conflict or balance duplication protection block triggered." }),
      { status: 409, headers: CORS_HEADERS }
    );
  }

  const priorityPaystackCountries = ["NG", "GH", "KE", "ZA"];
  const gatewayToUse = priorityPaystackCountries.includes(country) ? "PAYSTACK" : "FLUTTERWAVE";

  await supabase.from("payout_audit_ledger").insert([{
    user_id,
    bank_account: account_number,
    bank_code,
    payout_amount: amount,
    status: "PENDING_DISPATCH",
    payout_gateway: gatewayToUse,
    paystack_reference: referenceId
  }]);

  // Outbound cross-border financial api routing execution continues below safely...
  try {
    let responseOk = false;
    let responseData: any = {};
    if (gatewayToUse === "PAYSTACK") {
      const selectedBankObj = jurisdiction.banks.find(b => String(b.value).trim() === String(bank_code).trim());
      const recipientType = selectedBankObj?.type || "nuban";
      const recipientRes = await fetch("https://paystack.co", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type: recipientType,
          name: user.username || "CD Pilot",
          account_number,
          bank_code,
          currency: jurisdiction.currencyCode
        })
      });
      const recipientData = await recipientRes.json();
      if (!recipientRes.ok || !recipientData.status) {
        throw new Error(recipientData.message || "Failed to finalize Paystack transfer recipient validation.");
      }
      const recipientCode = recipientData.data.recipient_code;
      const minorUnitsAmount = Math.round(amount * 100);
      const transferRes = await fetch("https://paystack.co", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          source: "balance",
          amount: minorUnitsAmount,
          recipient: recipientCode,
          reference: referenceId,
          reason: "Collective Disruptive Space Fighter Real-Money Payout Extraction"
        })
      });
      responseData = await transferRes.json();
      responseOk = transferRes.ok && responseData.status;
      if (!responseOk) throw new Error(responseData.message || "Paystack fund transfer dispatch failed.");
    } else {
      const transferRes = await fetch("https://flutterwave.com", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("FLUTTERWAVE_SECRET_KEY")}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          account_bank: bank_code,
          account_number: account_number,
          amount: amount,
          currency: jurisdiction.currencyCode,
          narration: "CD Space Fighter Global Extraction",
          reference: referenceId,
          beneficiary_name: user.username || "CD Pilot"
        })
      });
      responseData = await transferRes.json();
      responseOk = transferRes.ok && responseData.status === "success";
      if (!responseOk) throw new Error(responseData.message || "Flutterwave payout dispatch execution error.");
    }

    await supabase.from("payout_audit_ledger")
      .update({ status: "PROCESSING_DISPATCH" })
      .eq("paystack_reference", referenceId);

    return new Response(JSON.stringify({
      success: true,
      remaining_balance: newWalletBalance,
      gateway_routed: gatewayToUse,
      reference: referenceId
    }), { status: 200, headers: CORS_HEADERS });
  } catch (err: any) {
    await supabase.from("payout_audit_ledger")
      .update({ status: "FAILED_DISBURSEMENT_REVERSED" })
      .eq("paystack_reference", referenceId);
    const { data: currentUsr } = await supabase.from("leaderboard")
      .select("real_money_wallet")
      .eq("user_id", user_id)
      .single();
    const restoredBalance = (currentUsr?.real_money_wallet || 0) + amount;
    await supabase.from("leaderboard")
      .update({ real_money_wallet: restoredBalance })
      .eq("user_id", user_id);
    return new Response(JSON.stringify({
      error: `Extraction dispatch stalled. Balance automatically rolled back: ${err.message}`,
      restored_balance: restoredBalance
    }), { status: 500, headers: CORS_HEADERS });
  }
}


    // AUTOMATED SWEEPSTAKES & POOL DRAW PIPELINE ENGINE
    // ENDPOINT: GET/POST /api/v1/cron/execute-draw | CHANNELS: CRON WORKER
    if (path === "/api/v1/cron/execute-draw" && (req.method === "POST" || req.method === "GET")) {
      // --- STEP 1: RESOLVE THE GLOBAL SUNDAY NATIONAL JACKPOT POOL DRAW ---
      const { data: globalPool, error: poolError } = await supabase
        .from("global_lottery_state")
        .select("id, accumulated_jackpot_naira")
        .single();

      if (poolError || !globalPool) {
        throw new Error("Unable to establish communication with global lottery pool state storage matrix.");
      }

      const currentJackpot = Number(globalPool.accumulated_jackpot_naira || 0);
      let jackpotPayoutLog = "No active balance within pool layer.";

     if (currentJackpot > 0) {
        const { data: nationalTickets, error: ticketError } = await supabase
          .from("leaderboard")
          .select("user_id, player_lottery_tickets")
          .gt("player_lottery_tickets", 0)
          .eq("is_blacklisted", false);

        if (!ticketError && nationalTickets && nationalTickets.length > 0) {
          const drawingPool: string[] = [];
          for (const user of nationalTickets) {
            const weight = Math.min(Number(user.player_lottery_tickets), 500); 
            for (let w = 0; w < weight; w++) {
              drawingPool.push(user.user_id);
            }
          }

          if (drawingPool.length > 0) {
            const winningIndex = Math.floor(Math.random() * drawingPool.length);
            const winningUserId = drawingPool[winningIndex];
            const structuralJackpotAllocation = currentJackpot * 0.30; // 30% User Award Jackpot Allocation Split Rule

            const { data: winnerProfile } = await supabase
              .from("leaderboard")
              .select("real_money_wallet")
              .eq("user_id", winningUserId)
              .single();

           if (winnerProfile) {
              const updatedWalletAmount = Number(winnerProfile.real_money_wallet || 0) + structuralJackpotAllocation;
              await supabase.from("leaderboard")
                .update({ real_money_wallet: updatedWalletAmount })
                .eq("user_id", winningUserId);

              await supabase.from("global_lottery_state")
                .update({ accumulated_jackpot_naira: 0, last_draw_timestamp: new Date().toISOString() })
                .eq("id", globalPool.id);

              jackpotPayoutLog = `Winner ${winningUserId} successfully credited with 30% jackpot allocation: ₦${structuralJackpotAllocation.toFixed(4)}.`;
            }
          }
        } else {
          jackpotPayoutLog = "Draw sequence aborted cleanly: Zero valid lottery tickets registered across database indices.";
        }
      }

      // --- STEP 2: RESOLVE REGIONAL STATE DAILY LOTTERY POOLS ---
      const { data: activeStatePools } = await supabase
        .from("daily_state_lottery_pools")
        .select("*")
        .gt("accumulated_ad_naira", 0);

     const statePoolSettlementLog: string[] = [];
      if (activeStatePools && activeStatePools.length > 0) {
        for (const statePool of activeStatePools) {
          const { data: stateTickets } = await supabase
            .from("player_daily_state_tickets")
            .select("user_id, tickets_held")
            .eq("state_id", statePool.state_id)
            .gt("tickets_held", 0);

          if (stateTickets && stateTickets.length > 0) {
            const regionalDrawingPool: string[] = [];
            for (const tkt of stateTickets) {
              for (let count = 0; count < Number(tkt.tickets_held); count++) {
                regionalDrawingPool.push(tkt.user_id);
              }
            }

            if (regionalDrawingPool.length > 0) {
              const stateWinnerIndex = Math.floor(Math.random() * regionalDrawingPool.length);
              const stateWinnerUserId = regionalDrawingPool[stateWinnerIndex];
              const totalStateRewardNaira = Number(statePool.accumulated_ad_naira);

              const { data: stateWinnerProfile } = await supabase.from("leaderboard")
                .select("real_money_wallet")
                .eq("user_id", stateWinnerUserId)
                .single();

              if (stateWinnerProfile) {
                const newRegionalWalletTotal = Number(stateWinnerProfile.real_money_wallet || 0) + totalStateRewardNaira;
                await supabase.from("leaderboard")
                  .update({ real_money_wallet: newRegionalWalletTotal })
                  .eq("user_id", stateWinnerUserId);

                await supabase.from("daily_state_lottery_pools")
                  .update({ accumulated_ad_naira: 0, last_draw_timestamp: new Date().toISOString() })
                  .eq("state_id", statePool.state_id);

                statePoolSettlementLog.push(`Pool ${statePool.state_name} settled: ₦${totalStateRewardNaira} distributed to user ${stateWinnerUserId}.`);
              }
            }
          }
        }
      }

      // --- STEP 3: PERFORM ARCHIVAL CLEARANCE MAINTENANCES ---
      await supabase.from("player_daily_state_tickets").delete().gt("tickets_held", 0);
      await supabase.from("leaderboard").update({ player_lottery_tickets: 0 }).gt("player_lottery_tickets", 0);

      return new Response(JSON.stringify({
        success: true,
        execution_timestamp: new Date().toISOString(),
        national_sweepstakes_status: jackpotPayoutLog,
        regional_settlement_matrix: statePoolSettlementLog
      }), { status: 200, headers: CORS_HEADERS });
    }

    return new Response(JSON.stringify({ error: "Resource endpoint route matching failure." }), { status: 404, headers: CORS_HEADERS });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS_HEADERS });
  }
});

