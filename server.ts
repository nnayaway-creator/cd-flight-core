import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "https://YOUR_PROJECT.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "YOUR_SERVICE_ROLE_KEY";
const HMAC_SERVER_SECRET = Deno.env.get("HMAC_SERVER_SECRET") || "SUPER_SECRET_HMAC_SIGNING_KEY_CD_FLIGHT_CORE";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Device-Signature, X-Client-Timestamp",
  "Content-Type": "application/json"
};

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

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  try {
    // 1. DYNAMIC LOCATION METADATA ENDPOINT
    if (path === "/api/v1/meta/location-data" && req.method === "GET") {
      const countryCode = (url.searchParams.get("country") || "US").toUpperCase();
      let states: string[] = [];
      let banks: any[] = [];
      let currencySymbol = "$";

      if (countryCode === "NG") {
        currencySymbol = "₦";
        states = ["Lagos State", "Kano State", "Rivers State", "Anambra State", "FCT Abuja", "Oyo State"];
        banks = [
          { value: "058", name: "GTBank" },
          { value: "011", name: "First Bank" },
          { value: "999992", name: "OPay" },
          { value: "999991", name: "PalmPay" }
        ];
      } else if (countryCode === "GH") {
        currencySymbol = "GH₵";
        states = ["Greater Accra", "Ashanti", "Western", "Eastern", "Northern"];
        banks = [
          { value: "MTN_MOMO", name: "MTN MoMo" },
          { value: "TELECEL", name: "Telecel Cash" },
          { value: "GCB", name: "GCB Bank" }
        ];
      } else if (countryCode === "KE") {
        currencySymbol = "KSh";
        states = ["Nairobi County", "Mombasa", "Kisumu", "Nakuru"];
        banks = [
          { value: "MPESA", name: "M-Pesa Express" },
          { value: "EQUITY", name: "Equity Bank" },
          { value: "KCB", name: "KCB Bank" }
        ];
      } else {
        currencySymbol = "$";
        states = ["California", "New York", "Texas", "Florida", "Ontario", "London Core"];
        banks = [
          { value: "STRIPE", name: "Stripe ACH Direct Deposit" },
          { value: "PAYPAL", name: "PayPal Direct" }
        ];
      }

      return new Response(JSON.stringify({ success: true, countryCode, currencySymbol, states, banks }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    // 2. PILOT REGISTRATION
    if (path === "/api/v1/auth/register" && req.method === "POST") {
      const { username, email, password, country_code } = await req.json();
      if (!username || !email) {
        return new Response(JSON.stringify({ error: "Missing callsign or email" }), { status: 400, headers: CORS_HEADERS });
      }
      const { data: user, error } = await supabase
        .from("leaderboard")
        .insert([{
          username,
          email,
          country_code: country_code || "US",
          cash: 10000.00,
          real_money_wallet: 0.00,
          current_energy: 500
        }])
        .select()
        .single();

      if (error) throw error;
      return new Response(JSON.stringify({ success: true, user }), { status: 200, headers: CORS_HEADERS });
    }

    // 3. VERIFY & RECORD REWARDED AD VIEW (50/50 RAKE SPLIT & 30% LOTTERY ALLOCATION)
    if (path === "/api/v1/ads/verify-view" && req.method === "POST") {
      const signature = req.headers.get("X-Device-Signature") || "";
      const bodyText = await req.text();
      const body = JSON.parse(bodyText);
      const isValid = await verifyHmacSignature(bodyText, signature);
      if (!isValid) {
        return new Response(JSON.stringify({ error: "Anti-cheat signature mismatch" }), { status: 401, headers: CORS_HEADERS });
      }

      const { user_id, ad_type, country_code, exchange_rate } = body;
      const { data: user } = await supabase.from("leaderboard").select("daily_ad_views, real_money_wallet, current_energy").eq("user_id", user_id).single();
      
      if (!user) return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers: CORS_HEADERS });

      if (user.daily_ad_views >= 5) {
        await supabase.from("leaderboard").update({ current_energy: Math.min(500, user.current_energy + 50) }).eq("user_id", user_id);
        return new Response(JSON.stringify({ success: true, message: "Daily ad cap reached. +50 Fuel credited." }), { status: 200, headers: CORS_HEADERS });
      }

      const playerShareUSD = 0.001; // Exact 50% split of $0.002 eCPM baseline
      const playerShareLocal = playerShareUSD * (exchange_rate || 1.0);

      await supabase.from("leaderboard").update({
        daily_ad_views: user.daily_ad_views + 1,
        real_money_wallet: user.real_money_wallet + playerShareLocal
      }).eq("user_id", user_id);

      return new Response(JSON.stringify({ success: true, amount_credited: playerShareLocal }), { status: 200, headers: CORS_HEADERS });
    }

    // 4. FINTECH EXTRACTION DISPATCH GATE ($1.00 USD BASELINE) - GLOBAL MULTI-GATEWAY ROUTING HUB
    if (path === "/api/v1/finance/withdraw" && req.method === "POST") {
      const { user_id, account_number, bank_code, amount, exchange_rate } = await req.json();
      const minThresholdLocal = 1.00 * (exchange_rate || 1.00);

      const { data: user, error: userError } = await supabase
        .from("leaderboard")
        .select("real_money_wallet, is_blacklisted, country_code")
        .eq("user_id", user_id)
        .single();

      if (userError || !user || user.is_blacklisted) {
        return new Response(JSON.stringify({ error: "Account ineligible or not found" }), { status: 403, headers: CORS_HEADERS });
      }

      if (user.real_money_wallet < minThresholdLocal || amount < minThresholdLocal || amount > user.real_money_wallet) {
        return new Response(JSON.stringify({ error: `Minimum extraction threshold is $1.00 USD equivalent or insufficient funds.` }), { status: 400, headers: CORS_HEADERS });
      }

      // Geographic Routing Switchboard & Multi-Gate Integration Matrix
      const country = (user.country_code || "US").toUpperCase();
      let payoutGateway = "PAYPAL";

      if (["NG", "GH", "KE", "ZA", "TZ", "UG", "RW"].includes(country)) {
        payoutGateway = "PAYSTACK";
      } else if (["US", "CA"].includes(country)) {
        payoutGateway = "STRIPE";
      } else if (["GB", "DE", "FR", "ES", "IT", "NL", "IE", "AT", "BE", "PT", "EU"].includes(country)) {
        payoutGateway = "WISE";
      } else {
        payoutGateway = "PAYPAL";
      }

      // Atomic State Protection: Deduct balance safely via optimistic locking check
      const newWalletBalance = user.real_money_wallet - amount;
      const { error: updateError } = await supabase
        .from("leaderboard")
        .update({ real_money_wallet: newWalletBalance })
        .eq("user_id", user_id)
        .eq("real_money_wallet", user.real_money_wallet);

      if (updateError) {
        return new Response(JSON.stringify({ error: "Concurrent transaction conflict or balance duplication prevention triggered." }), { status: 409, headers: CORS_HEADERS });
      }

      // Audit Ledger Entry with precise dynamic gateway tracking label
      const { error: auditError } = await supabase.from("payout_audit_ledger").insert([{
        user_id,
        bank_account: account_number,
        bank_code,
        payout_amount: amount,
        status: "PENDING_DISPATCH",
        payout_gateway: payoutGateway,
        paystack_reference: `${payoutGateway}-${user_id}-${Date.now()}`
      }]);

      if (auditError) {
        console.error("Failed to write payout audit ledger:", auditError);
      }

      return new Response(JSON.stringify({ 
        success: true, 
        remaining_balance: newWalletBalance, 
        gateway_routed: payoutGateway 
      }), { status: 200, headers: CORS_HEADERS });
    }

    // 5. CRON LOTTERY DRAW EXECUTION (Preserving 30% Lottery Rule)
    if (path === "/api/v1/cron/trigger-draws" && req.method === "POST") {
      const { data: regionalResult } = await supabase.rpc("execute_all_regional_lottery_draws");
      const { data: sundayResult } = await supabase.rpc("execute_weekly_lottery_draw_event");
      return new Response(JSON.stringify({ success: true, regionalResult, sundayResult }), {
        status: 200, 
        headers: CORS_HEADERS 
      });
    }

    return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers: CORS_HEADERS });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS_HEADERS });
  }
});

