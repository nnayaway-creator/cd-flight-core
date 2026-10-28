import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "https://supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "YOUR_SERVICE_ROLE_KEY";
const HMAC_SERVER_SECRET = Deno.env.get("HMAC_SERVER_SECRET") || "SUPER_SECRET_HMAC_SIGNING_KEY_CD_FLIGHT_CORE";
const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY") || "sk_test_paystack_dummy_key";
const FLUTTERWAVE_SECRET_KEY = Deno.env.get("FLUTTERWAVE_SECRET_KEY") || "FLWSECK_TEST-dummy_key";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp, x-paystack-signature, x-flutterwave-signature",
  "Content-Type": "application/json"
};

// AFRICAN & GLOBAL PAYMENT JURISDICTION EXPANSION MATRIX
const JURISDICTION_MAP: Record<string, {
  countryCode: string;
  countryName: string;
  currencySymbol: string;
  currencyCode: string;
  exchangeRate: number;
  states: string[];
  banks: Array<{ value: string; name: string; type: string }>;
}> = {
  NG: {
    countryCode: "NG",
    countryName: "Nigeria",
    currencySymbol: "₦",
    currencyCode: "NGN",
    exchangeRate: 1600.00,
    states: ["Lagos State", "Kano State", "Rivers State", "Anambra State", "FCT Abuja", "Oyo State"],
    banks: [
      { value: "058", name: "GTBank", type: "nuban" },
      { value: "011", name: "First Bank", type: "nuban" },
      { value: "999992", name: "OPay", type: "nuban" },
      { value: "999991", name: "PalmPay", type: "nuban" }
    ]
  },
  GH: {
    countryCode: "GH",
    countryName: "Ghana",
    currencySymbol: "GH₵",
    currencyCode: "GHS",
    exchangeRate: 15.00,
    states: ["Greater Accra", "Ashanti", "Western", "Eastern", "Northern"],
    banks: [
      { value: "MTN_MOMO", name: "MTN MoMo", type: "mobile_money" },
      { value: "TELECEL", name: "Telecel Cash", type: "mobile_money" },
      { value: "GCB", name: "GCB Bank", type: "nuban" }
    ]
  },
  KE: {
    countryCode: "KE",
    countryName: "Kenya",
    currencySymbol: "KSh",
    currencyCode: "KES",
    exchangeRate: 130.00,
    states: ["Nairobi County", "Mombasa", "Kisumu", "Nakuru"],
    banks: [
      { value: "MPESA", name: "Safaricom M-Pesa Express", type: "mobile_money" },
      { value: "EQUITY", name: "Equity Bank", type: "nuban" },
      { value: "KCB", name: "KCB Bank", type: "nuban" }
    ]
  },
  ZA: {
    countryCode: "ZA",
    countryName: "South Africa",
    currencySymbol: "R",
    currencyCode: "ZAR",
    exchangeRate: 18.50,
    states: ["Gauteng", "Western Cape", "KwaZulu-Natal", "Eastern Cape"],
    banks: [
      { value: "FNB", name: "First National Bank", type: "eft" },
      { value: "ABSA", name: "ABSA Bank", type: "eft" },
      { value: "STANDARD", name: "Standard Bank", type: "eft" }
    ]
  },
  CI: {
    countryCode: "CI",
    countryName: "Côte d'Ivoire",
    currencySymbol: "CFA",
    currencyCode: "XOF",
    exchangeRate: 600.00,
    states: ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro"],
    banks: [
      { value: "ORANGE_CI", name: "Orange Money CI", type: "mobile_money" },
      { value: "MTN_CI", name: "MTN MoMo CI", type: "mobile_money" }
    ]
  },
  UG: {
    countryCode: "UG",
    countryName: "Uganda",
    currencySymbol: "USh",
    currencyCode: "UGX",
    exchangeRate: 3700.00,
    states: ["Kampala", "Jinja", "Mbarara", "Gulu"],
    banks: [
      { value: "MTN_UG", name: "MTN MoMo Uganda", type: "mobile_money" },
      { value: "AIRTEL_UG", name: "Airtel Money Uganda", type: "mobile_money" }
    ]
  },
  CM: {
    countryCode: "CM",
    countryName: "Cameroon",
    currencySymbol: "FCFA",
    currencyCode: "XAF",
    exchangeRate: 600.00,
    states: ["Douala", "Yaoundé", "Bamenda", "Bafoussam"],
    banks: [
      { value: "MTN_CM", name: "MTN MoMo Cameroon", type: "mobile_money" },
      { value: "ORANGE_CM", name: "Orange Money Cameroon", type: "mobile_money" }
    ]
  },
  EG: {
    countryCode: "EG",
    countryName: "Egypt",
    currencySymbol: "E£",
    currencyCode: "EGP",
    exchangeRate: 30.00,
    states: ["Cairo", "Alexandria", "Giza", "Luxor"],
    banks: [
      { value: "CIB", name: "Commercial International Bank", type: "fiat" },
      { value: "NBE", name: "National Bank of Egypt", type: "fiat" }
    ]
  },
  RW: {
    countryCode: "RW",
    countryName: "Rwanda",
    currencySymbol: "FRw",
    currencyCode: "RWF",
    exchangeRate: 1200.00,
    states: ["Kigali", "Butare", "Gitarama", "Ruhengeri"],
    banks: [
      { value: "MTN_RW", name: "MTN Mobile Money Rwanda", type: "mobile_money" },
      { value: "AIRTEL_RW", name: "Airtel Money Rwanda", type: "mobile_money" }
    ]
  },
  TZ: {
    countryCode: "TZ",
    countryName: "Tanzania",
    currencySymbol: "TSh",
    currencyCode: "TZS",
    exchangeRate: 2600.00,
    states: ["Dar es Salaam", "Mwanza", "Arusha", "Dodoma"],
    banks: [
      { value: "MPESA_TZ", name: "Vodacom M-Pesa Tanzania", type: "mobile_money" },
      { value: "AIRTEL_TZ", name: "Airtel Money Tanzania", type: "mobile_money" }
    ]
  },
  US: {
    countryCode: "US",
    countryName: "United States",
    currencySymbol: "$",
    currencyCode: "USD",
    exchangeRate: 1.00,
    states: ["California", "New York", "Texas", "Florida", "Ontario", "London Core"],
    banks: [
      { value: "STRIPE", name: "Stripe ACH Direct Deposit", type: "bacs" },
      { value: "PAYPAL", name: "PayPal Direct", type: "bacs" }
    ]
  }
};

// HMAC Device Signature Verification
async function verifyHmacSignature(payload: string, signature: string): Promise<boolean> {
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
    encoder.encode(payload)
  );
}

// Paystack Webhook HMAC SHA-512 Signature Verification
async function verifyPaystackSignature(payload: string, signature: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(PAYSTACK_SECRET_KEY),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["verify"]
  );
  const hexBytes = signature.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16));
  if (!hexBytes) return false;
  return await crypto.subtle.verify(
    "HMAC",
    key,
    new Uint8Array(hexBytes),
    encoder.encode(payload)
  );
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  // 1. ANTI-REPLAY TIMESTAMP MIDDLEWARE FOR ALL POST ROUTES
  if (req.method === "POST") {
    const clientTimestampStr = req.headers.get("X-Client-Timestamp");
    if (!clientTimestampStr) {
      return new Response(JSON.stringify({ error: "Security Lock Active: Missing X-Client-Timestamp validation header." }), {
        status: 400,
        headers: CORS_HEADERS
      });
    }
    const clientTimestamp = Number(clientTimestampStr);
    const serverTimestamp = Date.now();
    if (isNaN(clientTimestamp) || Math.abs(serverTimestamp - clientTimestamp) > 60000) {
      return new Response(JSON.stringify({ error: "Security Lock Active: Request timestamp skew exceeds 60-second tolerance window." }), {
        status: 400,
        headers: CORS_HEADERS
      });
    }
  }

  try {
    // LOCATION METADATA ENDPOINT VIA AUTOMATIC LOCATION ENGINE MAP
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const countryCode = (url.searchParams.get("country") || "NG").toUpperCase();
      const jurisdiction = JURISDICTION_MAP[countryCode] || JURISDICTION_MAP["NG"];
      return new Response(JSON.stringify({
        success: true,
        countryCode: jurisdiction.countryCode,
        countryName: jurisdiction.countryName,
        currencySymbol: jurisdiction.currencySymbol,
        currencyCode: jurisdiction.currencyCode,
        exchangeRate: jurisdiction.exchangeRate,
        states: jurisdiction.states,
        banks: jurisdiction.banks
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    // PILOT ACCOUNT INITIALIZATION (REGISTER ROUTE)
    if (path === "/api/v1/auth/register" && req.method === "POST") {
      const { username, email, password, country_code } = await req.json();
      if (!username || !email || !password) {
        return new Response(JSON.stringify({ error: "Missing required profile registration parameters." }), { status: 400, headers: CORS_HEADERS });
      }

      const encoder = new TextEncoder();
      const passData = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest("SHA-256", passData);
      const passwordHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join("");
      const targetUserId = crypto.randomUUID();

      const { data, error } = await supabase
        .from("leaderboard")
        .insert([{
          user_id: targetUserId,
          username,
          email: email.toLowerCase().trim(),
          cash: 0.00,
          real_money_wallet: 0.00,
          current_energy: 500,
          daily_ad_views: 0,
          country_code: country_code || "NG",
          is_blacklisted: false,
          bank_account: passwordHash
        }])
        .select("user_id, username, real_money_wallet, country_code")
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: "Registration failed or conflict identifier triggered: " + error.message }), { status: 409, headers: CORS_HEADERS });
      }

      return new Response(JSON.stringify({ success: true, user: data }), { status: 201, headers: CORS_HEADERS });
    }

    // PILOT SECURE HANGAR AUTHENTICATION (LOGIN ROUTE)
    if (path === "/api/v1/auth/login" && req.method === "POST") {
      const { email, password } = await req.json();
      if (!email || !password) {
        return new Response(JSON.stringify({ error: "Missing required email or access password entry vectors." }), { status: 400, headers: CORS_HEADERS });
      }

      const encoder = new TextEncoder();
      const passData = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest("SHA-256", passData);
      const inputHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join("");

      const { data: user, error } = await supabase
        .from("leaderboard")
        .select("user_id, username, real_money_wallet, country_code, bank_account, is_blacklisted")
        .eq("email", email.toLowerCase().trim())
        .single();

      if (error || !user || user.is_blacklisted || user.bank_account !== inputHash) {
        return new Response(JSON.stringify({ error: "Invalid credential parameters or account suspended. Flight clearance access denied." }), { status: 401, headers: CORS_HEADERS });
      }

      return new Response(JSON.stringify({
        success: true,
        user: {
          user_id: user.user_id,
          username: user.username,
          real_money_wallet: user.real_money_wallet,
          country_code: user.country_code
        }
      }), { status: 200, headers: CORS_HEADERS });
    }

    // VERIFY & RECORD REWARDED AD VIEW ENDPOINT WITH INCIDENT TRACKING & BLACKLIST AUTOMATION
    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      const signature = req.headers.get("X-Device-Signature") || "";
      const bodyText = await req.text();
      const body = JSON.parse(bodyText);
      const isValid = await verifyHmacSignature(bodyText, signature);

      if (!isValid) {
        const targetUserId = body.user_id || "UNKNOWN_EXPLOITER";
        await supabase.from("security_incident_logs").insert([{
          user_id: targetUserId,
          incident_type: "ANTI_CHEAT_SIGNATURE_MISMATCH",
          payload_snapshot: bodyText
        }]);

        if (body.user_id) {
          await supabase.from("leaderboard")
            .update({ is_blacklisted: true })
            .eq("user_id", body.user_id);
        }

        return new Response(JSON.stringify({ error: "Security Lock Active: Hangar telemetry signature verification rejected. Account blacklisted." }), { status: 401, headers: CORS_HEADERS });
      }

      const { user_id, country_code, exchange_rate } = body;
      const { data: user } = await supabase.from("leaderboard").select("daily_ad_views, real_money_wallet, current_energy, is_blacklisted").eq("user_id", user_id).single();

      if (!user || user.is_blacklisted) {
        return new Response(JSON.stringify({ error: "User not found or blacklisted." }), { status: 403, headers: CORS_HEADERS });
      }

      if (user.daily_ad_views >= 5) {
        await supabase.from("leaderboard").update({ current_energy: Math.min(500, user.current_energy + 50) }).eq("user_id", user_id);
        return new Response(JSON.stringify({ success: true, message: "Daily ad cap reached. +50 Fuel credited." }), { status: 200, headers: CORS_HEADERS });
      }

      const playerShareUSD = 0.001;
      const playerShareLocal = playerShareUSD * (exchange_rate || 1.0);

      await supabase.from("leaderboard").update({
        daily_ad_views: user.daily_ad_views + 1,
        real_money_wallet: user.real_money_wallet + playerShareLocal
      }).eq("user_id", user_id);

      return new Response(JSON.stringify({ success: true, amount_credited: playerShareLocal }), { status: 200, headers: CORS_HEADERS });
    }

    // HIGH-SECURITY OUTBOUND TRANSACTION DISPATCH & EMAIL CONFIRMATION GATEWAY ROUTE
    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      const { user_id, account_number, bank_code, amount, exchange_rate } = await req.json();

      const authHeader = req.headers.get("Authorization") || "";
      const token = authHeader.replace("Bearer ", "").trim();
      if (!token && !user_id) {
        return new Response(JSON.stringify({ error: "Authentication token missing or invalid session context." }), { status: 401, headers: CORS_HEADERS });
      }

      let authUserEmail: string | null = null;
      let emailConfirmedAt: string | null = null;
      let lastPasswordResetAt: string | null = null;

      if (token) {
        const { data: authData, error: authError } = await supabase.auth.getUser(token);
        if (authError || !authData.user) {
          return new Response(JSON.stringify({ error: "Unauthorized session token verification failed." }), { status: 401, headers: CORS_HEADERS });
        }
        authUserEmail = authData.user.email || null;
        emailConfirmedAt = authData.user.email_confirmed_at || null;
        lastPasswordResetAt = authData.user.updated_at || null;
      }

      const { data: user, error: userError } = await supabase
        .from("leaderboard")
        .select("real_money_wallet, is_blacklisted, country_code, username, email")
        .eq("user_id", user_id)
        .single();

      if (userError || !user || user.is_blacklisted) {
        return new Response(JSON.stringify({ error: "Account ineligible, suspended, or not found." }), { status: 403, headers: CORS_HEADERS });
      }

      const targetEmail = authUserEmail || user.email;
      if (targetEmail) {
        const { data: authAdminUser } = await supabase.auth.admin.listUsers();
        const matchedAuthUser = authAdminUser?.users?.find(u => u.email?.toLowerCase() === targetEmail.toLowerCase());
        if (matchedAuthUser) {
          emailConfirmedAt = matchedAuthUser.email_confirmed_at || null;
          lastPasswordResetAt = matchedAuthUser.updated_at || null;
        }
      }

      if (!emailConfirmedAt && targetEmail) {
        await supabase.from("payout_audit_ledger").insert([{
          user_id,
          bank_account: account_number,
          bank_code,
          payout_amount: amount,
          status: "FAILED_UNVERIFIED_EMAIL",
          payout_gateway: "BLOCKED_SECURITY_GATEWAY",
          paystack_reference: `BLOCKED-UNVERIFIED-${user_id}-${Date.now()}`
        }]);
        return new Response(JSON.stringify({ error: "Security Lock Active: Email confirmation required! Please check your inbox and verify your email address before initiating cash extractions." }), { status: 403, headers: CORS_HEADERS });
      }

      if (lastPasswordResetAt) {
        const resetTime = new Date(lastPasswordResetAt).getTime();
        const nowTime = Date.now();
        const tenMinutesInMs = 10 * 60 * 1000;
        if ((nowTime - resetTime) < tenMinutesInMs) {
          await supabase.from("payout_audit_ledger").insert([{
            user_id,
            bank_account: account_number,
            bank_code,
            payout_amount: amount,
            status: "FAILED_SECURITY_COOLDOWN",
            payout_gateway: "BLOCKED_SECURITY_GATEWAY",
            paystack_reference: `BLOCKED-COOLDOWN-${user_id}-${Date.now()}`
          }]);
          return new Response(JSON.stringify({ error: "Security Cooldown Active: Outbound extractions are temporarily restricted for 10 minutes following recent password recovery or credential override events." }), { status: 403, headers: CORS_HEADERS });
        }
      }

      const jurisdictionConfig = JURISDICTION_MAP["NG"];
      const country = (user.country_code || "NG").toUpperCase();
      const jurisdiction = JURISDICTION_MAP[country] || jurisdictionConfig;
      const activeExchangeRate = Number(exchange_rate || jurisdiction.exchangeRate || 1600.00);
      
      // 3. CONCURRENCY SAFE FINTECH FLOORS USING STRICT FLOOR ROUNDING
      const minThresholdLocal = Math.floor(1.00 * activeExchangeRate);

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
        return new Response(JSON.stringify({ error: "Concurrent transaction conflict or balance duplication prevention triggered." }), { status: 409, headers: CORS_HEADERS });
      }

      const priorityPaystackCountries = ["NG", "GH", "KE", "ZA", "CI"];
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

      try {
        let responseOk = false;
        let responseData: any = {};

        if (gatewayToUse === "PAYSTACK") {
          const selectedBankObj = jurisdiction.banks.find(b => String(b.value).trim() === String(bank_code).trim());
          let recipientType = selectedBankObj?.type || "nuban";
          if (!selectedBankObj && ["MTN_MOMO", "TELECEL", "MPESA"].includes(String(bank_code).trim().toUpperCase())) {
            recipientType = "mobile_money";
          }

          const recipientRes = await fetch("https://api.paystack.co/transferrecipient", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${PAYSTACK_SECRET_KEY}`,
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
            throw new Error(recipientData.message || "Failed to create Paystack transfer recipient");
          }

          const recipientCode = recipientData.data.recipient_code;
          const minorUnitsAmount = Math.round(amount * 100);

          const transferRes = await fetch("https://api.paystack.co/transfer", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${PAYSTACK_SECRET_KEY}`,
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
          if (!responseOk) throw new Error(responseData.message || "Paystack fund transfer dispatch failed");
        } else {
          const minorUnitsAmount = Math.round(amount * 100);
          const transferRes = await fetch("https://api.flutterwave.com/v3/transfers", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${FLUTTERWAVE_SECRET_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              account_bank: bank_code,
              account_number: account_number,
              amount: amount,
              currency: jurisdiction.currencyCode,
              narration: "CD Space Fighter Extraction",
              reference: referenceId,
              beneficiary_name: user.username || "CD Pilot"
            })
          });

          responseData = await transferRes.json();
          responseOk = transferRes.ok && responseData.status === "success";
          if (!responseOk) throw new Error(responseData.message || "Flutterwave payout dispatch failed");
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
        console.error(`${gatewayToUse} gateway failure, executing emergency wallet balance restoration:`, err.message);
        await supabase.from("payout_audit_ledger")
          .update({ status: "FAILED_DISBURSEMENT_REVERSED" })
          .eq("paystack_reference", referenceId);

        const { data: currentUsr } = await supabase.from("leaderboard").select("real_money_wallet").eq("user_id", user_id).single();
        const restoredBalance = (currentUsr?.real_money_wallet || 0) + amount;
        await supabase.from("leaderboard")
          .update({ real_money_wallet: restoredBalance })
          .eq("user_id", user_id);

        return new Response(JSON.stringify({
          error: `Extraction dispatch failed and funds were automatically restored to your wallet: ${err.message}`,
          restored_balance: restoredBalance
        }), { status: 500, headers: CORS_HEADERS });
      }
    }

    // 4. INBOUND PAYSTACK WEBHOOK LISTENER WITH SNAKE_CASE PAYSTACK_REFERENCE MAPPING INTEGRITY
    if (path === "/api/v1/hooks/paystack-webhook" && req.method === "POST") {
      const paystackSig = req.headers.get("x-paystack-signature") || "";
      const rawPayload = await req.text();
      const isVerified = await verifyPaystackSignature(rawPayload, paystackSig);

      if (!isVerified) {
        return new Response(JSON.stringify({ error: "Invalid Paystack Webhook Signature" }), { status: 401, headers: CORS_HEADERS });
      }

      const eventObj = JSON.parse(rawPayload);
      const eventType = eventObj.event;
      const data = eventObj.data;
      const reference = data?.reference;

      if (reference) {
        if (eventType === "transfer.success") {
          await supabase.from("payout_audit_ledger")
            .update({ status: "SETTLED_SUCCESS" })
            .eq("paystack_reference", reference);
        } else if (eventType === "transfer.failed" || eventType === "transfer.reversed") {
          const { data: ledgerEntry } = await supabase.from("payout_audit_ledger")
            .select("user_id, payout_amount, status")
            .eq("paystack_reference", reference)
            .single();

          if (ledgerEntry && ledgerEntry.status !== "FAILED_DISBURSEMENT" && ledgerEntry.status !== "SETTLED_SUCCESS") {
            await supabase.from("payout_audit_ledger")
              .update({ status: "FAILED_DISBURSEMENT" })
              .eq("paystack_reference", reference);

            const { data: usrRow } = await supabase.from("leaderboard")
              .select("real_money_wallet")
              .eq("user_id", ledgerEntry.user_id)
              .single();

            if (usrRow) {
              const newRefundBalance = usrRow.real_money_wallet + ledgerEntry.payout_amount;
              await supabase.from("leaderboard")
                .update({ real_money_wallet: newRefundBalance })
                .eq("user_id", ledgerEntry.user_id);
            }
          }
        }
      }

      return new Response(JSON.stringify({ received: true }), { status: 200, headers: CORS_HEADERS });
    }

    // CRON LOTTERY DRAW EXECUTION
    if (path === "/api/v1/cron/trigger-draws" && req.method === "POST") {
      const { data: regionalResult } = await supabase.rpc("execute_all_regional_lottery_draws");
      const { data: sundayResult } = await supabase.rpc("execute_weekly_lottery_draw_event");

      return new Response(JSON.stringify({
        success: true,
        message: "Synchronized lottery draws executed successfully across all jurisdictions.",
        regionalResult,
        sundayResult
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers: CORS_HEADERS });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS_HEADERS });
  }
});

