// wallets.js: one adapter per chain. Telegram = TON, browser = Starknet Sepolia.
(function () {
  const inTg = Boolean(window.Telegram?.WebApp?.initData);
  const $ = (id) => document.getElementById(id);
  const api = async (path, body) => {
    const r = await fetch(window.CDEngine.backendUrl + path, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, initData: getTelegramInitDataString() }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) throw new Error(j.error || "Server error " + r.status);
    return j;
  };
  const loadScript = (src) => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error("Could not load wallet. Check your network."));
    document.head.append(s);
  });
  let tonUI, address = "";
  const chains = {
    ton: {
      label: "CONNECT TON WALLET",
      async connect() {
        if (!tonUI) {
          await loadScript("https://cdn.jsdelivr.net/npm/@tonconnect/ui@2.0.9/dist/tonconnect-ui.min.js");
          tonUI = new window.TON_CONNECT_UI.TonConnectUI({ manifestUrl: location.origin + "/tonconnect-manifest.json",
            actionsConfiguration: { twaReturnUrl: "https://t.me/cd_space_fighter_bot/app" } });
          tonUI.onStatusChange(async (w) => {
            if (!w) return;
            try { await api("/api/v1/auth/bind-ton-wallet", { ton_address: w.account.address }); show(w.account.address); }
            catch (e) { alert(e.message); }
          });
        }
        await tonUI.connectionRestored;
        if (!tonUI.wallet) await tonUI.openModal();
      },
      claim: (amount) => api("/api/v1/finance/withdraw-ton", { amount }),
    },
    starknet: {
      label: "CONNECT STARKNET WALLET",
      async connect() {
        const w = window.starknet_argentX || window.starknet_braavos || window.starknet;
        if (!w) throw new Error("Open this page in the Ready or Braavos browser, or install the extension.");
        const [a] = await w.request({ type: "wallet_requestAccounts" });
        const chain = await w.request({ type: "wallet_requestChainId" });
        if (chain !== "0x534e5f5345504f4c4941" && chain !== "SN_SEPOLIA") throw new Error("Switch your wallet to Sepolia.");
        const full = "0x" + a.slice(2).padStart(64, "0").toLowerCase();
        await api("/api/v1/auth/bind-starknet-wallet", { starknet_address: full });
        show(full);
      },
      claim: (amount) => api("/api/v1/finance/withdraw", { amount, tokenSymbol: "STRK", starknet_address: address }),
    },
  };
  const chain = chains[inTg ? "ton" : "starknet"];
  window.CD_WALLETS = true; // stops app.js overwriting the wallet label
  function show(a) {
    address = a;
    $("starknet-bound-badge").textContent = "WALLET " + a.slice(0, 6) + "…" + a.slice(-4);
  }
  const badge = $("starknet-bound-badge"), bind = badge.nextElementSibling;
  const claimBtn = document.querySelector('[onclick="claimStarknetSettlement()"]');
  badge.textContent = "NO WALLET CONNECTED";
  bind.textContent = chain.label;
  claimBtn.textContent = inTg ? "CLAIM TO TON WALLET (MIN $1.00)" : "CLAIM ON STARKNET SEPOLIA (MIN $1.00)";
  $("starknet-wallet-input").style.display = "none";
  $("starknet-withdraw-token").style.display = "none";

  window.bindStarknetWalletFromUi = async () => {
    try { await chain.connect(); } catch (e) { alert(e.message); }
  };
  window.claimStarknetSettlement = async () => {
    if (!address) return alert("Connect your wallet first.");
    claimBtn.disabled = true;
    try {
      const r = await chain.claim(Number($("starknet-withdraw-amount").value));
      alert("Claim queued for approval. Ref: " + r.tx_reference);
      await executeTelegramSilentAuthentication();
    } catch (e) { alert(e.message); }
    claimBtn.disabled = false;
  };
})();
