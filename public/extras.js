// extras.js: pause-menu upgrades, hangar (skins) and revive rules. Loaded after app.js.
(function () {
  const REVIVE_COST = 50;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  // 1. Revives: 3 free a day, +1 for every finished quest, or buy one with arcade cash.
  window.CDRevive = {
    take() {
      const day = new Date().toISOString().slice(0, 10);
      let s = {}; try { s = JSON.parse(localStorage.getItem("cd_revives") || "{}"); } catch (e) {}
      if (s.d !== day) s = { d: day, n: 0 };
      if (s.n < 3) { s.n++; localStorage.setItem("cd_revives", JSON.stringify(s)); return { ok: true }; }
      const bonus = Number(localStorage.getItem("cd_bonus_revives") || 0);
      if (bonus > 0) { localStorage.setItem("cd_bonus_revives", String(bonus - 1)); return { ok: true }; }
      if (arcadeCash >= REVIVE_COST) {
        arcadeCash -= REVIVE_COST; localStorage.setItem("cd_jet_arcade_cash", String(arcadeCash)); syncScoreAndCashHud(); return { ok: true };
      }
      return { ok: false, error: "No revives left. Finish a quest for +1 revive, or collect " + REVIVE_COST + " cash to buy one." };
    },
  };

  // 2. Upgrade costs shown on the pause menu.
  const wrap = window.toggleGamePause;
  window.toggleGamePause = function () {
    wrap();
    document.querySelectorAll("[data-cost]").forEach((b) => {
      try { b.querySelector("small").textContent = " " + getArmoryCost(b.dataset.cost).toLocaleString(); } catch (e) {}
    });
  };

  // 3. Hangar.
  const SKINS = [
    ["blue", "Starter Blue", 0, 0], ["crimson", "Crimson Viper", 1, 10], ["emerald", "Emerald Ghost", 3, 30],
    ["gold", "Solar Gold", 5, 60], ["violet", "Phantom Violet", 10, 100],
  ];
  let root;
  async function stats() {
    try {
      const r = await fetch(CDEngine.backendUrl + "/api/v1/referral/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: getTelegramInitDataString() }) });
      const j = await r.json(); return r.ok && j.success ? j : null;
    } catch (e) { return null; }
  }
  window.openHangar = async function () {
    if (!root) {
      root = el("div"); root.style.cssText = "position:fixed;inset:0;z-index:60;display:none;justify-content:center;padding:12px;background:rgba(4,6,13,.94);overflow:auto";
      document.body.append(root);
    }
    root.style.display = "flex"; root.replaceChildren();
    const card = el("div", "", "overlay-card"); card.style.height = "fit-content";
    card.append(el("h2", "HANGAR", "overlay-title"), el("p", "Skins unlock when friends you invite finish 5 quests, or when you finish quests yourself.", "overlay-sub"));
    const s = await stats();
    if (!s) card.append(el("p", "Log in with Telegram to unlock skins.", "overlay-sub"));
    SKINS.forEach(([id, name, friends, quests]) => {
      const ok = !friends || (s && (s.active >= friends || s.quests_total >= quests));
      const b = el("button", ok ? (CDArt.skin === id ? name + "  ✓ EQUIPPED" : name) : name + "  🔒 " + friends + " friends or " + quests + " quests", ok ? "hud-btn hud-btn-primary" : "hud-btn");
      b.style.padding = "12px"; b.disabled = !ok;
      b.onclick = () => { localStorage.setItem("cd_skin", id); CDArt.skin = id; openHangar(); };
      card.append(b);
    });
    const close = el("button", "CLOSE", "hud-btn"); close.style.padding = "12px"; close.onclick = () => { root.style.display = "none"; };
    card.append(close); root.append(card);
  };
})();
