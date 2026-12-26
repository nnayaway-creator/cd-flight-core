// quests.js: daily quests screen. Uses the game's own login and backend address.
(function () {
  const api = async (path, body) => {
    const r = await fetch(CDEngine.backendUrl + path, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...(body || {}), initData: getTelegramInitDataString() }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) throw new Error(j.error || "Server error " + r.status);
    return j;
  };
  const open = (u) => {
    const tg = window.Telegram?.WebApp;
    if (/^https:\/\/t\.me\//.test(u) && tg?.openTelegramLink) tg.openTelegramLink(u);
    else if (tg?.openLink) tg.openLink(u);
    else window.open(u, "_blank", "noopener");
  };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  let root, timer, nextAt = 0, buttons = [];

  function shell() {
    if (root) return root;
    root = el("div"); root.id = "quests-overlay";
    root.style.cssText = "position:fixed;inset:0;z-index:60;display:none;justify-content:center;padding:12px;background:rgba(4,6,13,.94);overflow:auto";
    const card = el("div", "", "overlay-card");
    card.style.height = "fit-content";
    card.append(el("h2", "DAILY QUESTS", "overlay-title"), el("p", "", "overlay-sub"), el("div"), el("button", "CLOSE", "hud-btn"));
    card.children[2].style.cssText = "display:grid;gap:8px";
    card.children[3].style.padding = "12px";
    card.children[3].onclick = () => { root.style.display = "none"; clearInterval(timer); };
    root.append(card);
    document.body.append(root);
    return root;
  }
  function tick() {
    const left = Math.max(0, Math.ceil((nextAt - Date.now()) / 1000));
    const sub = shell().querySelector("p");
    if (left > 0) sub.dataset.wait = "Next quest in " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    else delete sub.dataset.wait;
    sub.textContent = (sub.dataset.wait ? sub.dataset.wait + " • " : "") + (sub.dataset.info || "");
    buttons.forEach((b) => { b.disabled = left > 0 || b.dataset.lock === "1"; });
  }
  const ask = (q, card) => new Promise((ok) => {
    const box = el("div"); box.style.cssText = "display:grid;gap:6px";
    box.append(el("strong", q.quiz_question || "Pick the answer"));
    (q.quiz_options || []).forEach((t, i) => { const o = el("button", t, "hud-btn"); o.style.padding = "10px"; o.onclick = () => { box.remove(); ok(i); }; box.append(o); });
    card.append(box);
  });
  async function invite(list) {
    try {
      const i = await api("/api/v1/referral/info");
      const link = window.Telegram?.WebApp?.initData ? i.link : i.web;
      const c = el("div", "", "sheet-row");
      c.style.cssText = "display:grid;gap:6px;text-align:left;padding:10px;border:1px solid rgba(251,191,36,.45);border-radius:8px";
      c.append(el("strong", "INVITE FRIENDS: unlock skins and rank. Cash bonus of $0.20 per active friend (up to 5) while the reward pool lasts"),
        el("span", "Invited " + i.invited + " • Active " + i.active + " • Earned $" + i.earned.toFixed(4), "overlay-sub"));
      const s = el("button", "SHARE MY LINK", "hud-btn hud-btn-amber"); s.style.padding = "12px";
      s.onclick = () => open("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent("Do daily quests and earn USDT in CD Flight Core"));
      const k = el("button", "COPY LINK", "hud-btn"); k.style.padding = "12px";
      k.onclick = () => { navigator.clipboard?.writeText(link).then(() => alert("Link copied")).catch(() => alert(link)); };
      c.append(s, k);
      list.prepend(c);
    } catch (e) { /* guests and offline: skip */ }
  }
  async function load() {
    const list = shell().children[0].children[2];
    list.replaceChildren(el("p", "Loading quests…", "overlay-sub"));
    try {
      const d = await api("/api/v1/quests/list");
      nextAt = d.next_at || 0; buttons = [];
      shell().querySelector("p").dataset.info = `Done today: ${d.done_today}/${d.max_per_day}`;
      list.replaceChildren();
      if (!d.quests.length) list.append(el("p", "No quests left right now. New ones open during the day.", "overlay-sub"));
      for (const q of d.quests) {
        const card = el("div", "", "sheet-row");
        card.style.cssText = "display:grid;gap:6px;text-align:left;padding:10px;border:1px solid rgba(148,163,184,.25);border-radius:8px";
        card.append(el("strong", q.title), el("span", (q.sponsor_name ? q.sponsor_name + " • " : "") + (q.reward_usd > 0 ? "+$" + q.reward_usd.toFixed(4) : "FREE TEST"), "overlay-sub"));
        if (q.description) card.append(el("span", q.description, "overlay-sub"));
        const b = el("button", "START", "hud-btn hud-btn-primary"); b.style.padding = "12px";
        let started = false;
        b.onclick = async () => {
          b.dataset.lock = "1"; tick();
          try {
            if (!started) {
              await api("/api/v1/quests/start", { quest_id: q.id });
              open(q.target_url); started = true;
              let s = q.min_seconds;
              const iv = setInterval(() => { b.textContent = "WAIT " + s + "s"; if (--s < 0) { clearInterval(iv); b.textContent = "VERIFY"; b.dataset.lock = "0"; tick(); } }, 1000);
            } else {
              b.textContent = "CHECKING…";
              const r = await api("/api/v1/quests/complete", { quest_id: q.id, answer: q.kind === "QUIZ" ? await ask(q, card) : undefined });
              localStorage.setItem("cd_bonus_revives", String(Number(localStorage.getItem("cd_bonus_revives") || 0) + 1));
              alert(r.reward_usd > 0 ? "Quest done! +$" + r.reward_usd.toFixed(4) : "Quest done!");
              if (window.executeTelegramSilentAuthentication) executeTelegramSilentAuthentication();
              load();
            }
          } catch (e) { alert(e.message); b.textContent = started ? "VERIFY" : "START"; b.dataset.lock = "0"; tick(); }
        };
        buttons.push(b); card.append(b); list.append(card);
      }
      await invite(list);
      tick(); clearInterval(timer); timer = setInterval(tick, 1000);
    } catch (e) {
      list.replaceChildren(el("p", e.message.includes("login") ? "Log in with Telegram to do quests." : e.message, "overlay-sub"));
    }
  }
  window.openQuests = () => { shell().style.display = "flex"; load(); };
})();
