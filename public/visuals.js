// visuals.js: neon sci-fi art for CD Flight Core. Drawing only: game logic is untouched.
(function () {
  const TAU = Math.PI * 2;
  const LOW = (navigator.hardwareConcurrency || 4) <= 3 || localStorage.getItem("cd_lowfx") === "1";
  const rgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); const n = m ? parseInt(m[1], 16) : 0x38bdf8; return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (h, t) => { const [r, g, b] = rgb(h), k = t < 0 ? 0 : 255, a = Math.abs(t); return `rgb(${Math.round(r + (k - r) * a)},${Math.round(g + (k - g) * a)},${Math.round(b + (k - b) * a)})`; };
  const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
  const glow = (c, x, y, r, col, a) => {
    if (LOW) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };
  const body = (c, pts, col, y0, y1) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, mix(col, 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, mix(col, -0.55));
    c.fillStyle = g; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
    c.lineWidth = 1.6; c.strokeStyle = mix(col, 0.7); c.stroke();
  };
  const flame = (c, x, y, len, w) => {
    const g = c.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.3, "#fde047"); g.addColorStop(0.7, "#f97316"); g.addColorStop(1, "rgba(249,115,22,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y + len); c.lineTo(x + w, y); c.closePath(); c.fill();
  };

  const SK = {
    blue: { wing: "#1d4ed8", body: "#3b82f6", glow: "#38bdf8" }, crimson: { wing: "#991b1b", body: "#ef4444", glow: "#fb7185" },
    emerald: { wing: "#047857", body: "#10b981", glow: "#34d399" }, gold: { wing: "#a16207", body: "#fbbf24", glow: "#fde047" },
    violet: { wing: "#6d28d9", body: "#a855f7", glow: "#c084fc" },
  };
  const A = window.CDArt = {
    skin: localStorage.getItem("cd_skin") || "blue",
    backdrop(c, cv, col, t) {
      const g = c.createLinearGradient(0, 0, 0, cv.height);
      g.addColorStop(0, "#02030a"); g.addColorStop(1, "#0a1226");
      c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
      if (LOW) return;
      const y = (t * 0.15) % (cv.height * 1.6);
      glow(c, cv.width * 0.2, y - cv.height * 0.3, cv.width * 0.7, col, 0.10);
      glow(c, cv.width * 0.85, ((y + cv.height * 0.8) % (cv.height * 1.6)) - cv.height * 0.3, cv.width * 0.6, "#a855f7", 0.08);
    },
    bullet(c, b) {
      glow(c, b.x, b.y, 11, b.color, 0.55);
      c.fillStyle = b.color; c.beginPath(); c.roundRect ? c.roundRect(b.x - 2.2, b.y - 9, 4.4, 17, 2.2) : c.rect(b.x - 2, b.y - 9, 4, 17); c.fill();
      c.fillStyle = "#ffffff"; c.fillRect(b.x - 0.8, b.y - 7, 1.6, 11);
    },
    enemyBullet(c, e) {
      glow(c, e.x, e.y, 13, e.color, 0.7);
      c.fillStyle = e.color; c.beginPath(); c.arc(e.x, e.y, 4.5, 0, TAU); c.fill();
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc(e.x, e.y, 1.8, 0, TAU); c.fill();
    },
    spark(c, p) {
      c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size * 0.9, 0, TAU); c.fill();
      if (p.size > 2) { c.fillStyle = "#fff"; c.fillRect(p.x - 0.5, p.y - 0.5, 1, 1); }
    },
    enemy(c, e, t) {
      const r = e.r, col = e.color, v = Math.floor(r) % 4, pulse = 0.6 + 0.4 * Math.sin(t * 0.15 + r);
      c.save(); c.translate(e.x, e.y);
      glow(c, 0, 0, r * 2.2, col, 0.35);
      if (v === 0) { // dart drone
        body(c, [[0, r], [r * 0.9, -r * 0.2], [r * 0.45, -r], [0, -r * 0.55], [-r * 0.45, -r], [-r * 0.9, -r * 0.2]], col, -r, r);
      } else if (v === 1) { // wasp
        body(c, [[0, r * 0.8], [r * 1.15, -r * 0.9], [r * 0.3, -r * 0.45], [0, -r], [-r * 0.3, -r * 0.45], [-r * 1.15, -r * 0.9]], col, -r, r);
        c.strokeStyle = mix(col, -0.6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.5); c.lineTo(-r * 0.2, r * 0.3); c.moveTo(r * 0.6, -r * 0.5); c.lineTo(r * 0.2, r * 0.3); c.stroke();
      } else if (v === 2) { // bomber
        const pts = []; for (let i = 0; i < 6; i++) pts.push([Math.cos(i * TAU / 6 + 0.52) * r, Math.sin(i * TAU / 6 + 0.52) * r * 0.95]);
        body(c, pts, col, -r, r);
        c.strokeStyle = mix(col, 0.8); c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, r * 0.55, 0, TAU); c.stroke();
      } else { // interceptor
        body(c, [[0, r * 1.1], [r * 0.55, 0], [r, -r], [0, -r * 0.4], [-r, -r], [-r * 0.55, 0]], col, -r, r);
      }
      glow(c, 0, 0, r * 0.9, "#ffffff", 0.5 * pulse);
      c.fillStyle = mix(col, 0.85); c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r * 0.09, 0, TAU); c.fill();
      c.restore();
    },
    boss(c, b, t) {
      const r = b.r, col = b.color, pulse = 0.6 + 0.4 * Math.sin(t * 0.1);
      c.save(); c.translate(b.x, b.y);
      glow(c, 0, 0, r * 2, col, 0.4);
      body(c, [[0, r], [r, -r * 0.4], [r * 0.45, -r], [-r * 0.45, -r], [-r, -r * 0.4]], col, -r, r);
      c.strokeStyle = mix(col, -0.6); c.lineWidth = 2; c.beginPath();
      c.moveTo(-r * 0.7, -r * 0.5); c.lineTo(-r * 0.25, r * 0.5); c.moveTo(r * 0.7, -r * 0.5); c.lineTo(r * 0.25, r * 0.5); c.moveTo(-r * 0.4, -r * 0.8); c.lineTo(r * 0.4, -r * 0.8); c.stroke();
      c.save(); c.rotate(t * 0.03); c.strokeStyle = mix(col, 0.8); c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.arc(0, 0, r * 0.5, 0, TAU); c.stroke(); c.restore();
      glow(c, 0, 0, r * 0.7, "#ffd166", 0.8 * pulse);
      c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(0, 0, r * 0.16, 0, TAU); c.fill();
      c.fillStyle = "#ff3b5c"; [-1, 1].forEach((s) => { c.beginPath(); c.arc(s * r * 0.8, -r * 0.35, r * 0.07, 0, TAU); c.fill(); });
      c.restore();
    },
    powerup(c, e, t) {
      const sh = e.subType === "SHIELD", col = sh ? "#22d3ee" : "#fbbf24", bob = Math.sin(t * 0.1) * 2;
      c.save(); c.translate(e.x, e.y + bob);
      glow(c, 0, 0, 24, col, 0.55);
      c.fillStyle = "rgba(4,10,24,0.9)"; c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * 13, Math.sin(i * TAU / 6) * 13); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = col; c.beginPath();
      if (sh) { c.moveTo(0, -7); c.lineTo(6, -4); c.lineTo(5, 3); c.lineTo(0, 8); c.lineTo(-5, 3); c.lineTo(-6, -4); }
      else { c.moveTo(2, -8); c.lineTo(-5, 1); c.lineTo(-1, 1); c.lineTo(-3, 8); c.lineTo(5, -2); c.lineTo(1, -2); }
      c.closePath(); c.fill(); c.restore();
    },
  };

  window.drawPlayerJetWithThrusters = function () {
    const c = ctx, t = spawnFrameCounter;
    c.save(); c.translate(jetX, jetY);
    if (playerInvulnFrames > 0 && Math.floor(playerInvulnFrames / 4) % 2 === 0) c.globalAlpha = 0.55;
    const sk = SK[A.skin] || SK.blue;
    const f = 11 + Math.sin(t * 0.85) * 4 + Math.random() * 4;
    glow(c, 0, 18, 26, sk.glow, 0.35);
    flame(c, -8, 14, f, 3.6); flame(c, 8, 14, f, 3.6);
    body(c, [[-7, 6], [-24, 18], [-22, 8], [-10, -8]], sk.wing, -8, 18);
    body(c, [[7, 6], [24, 18], [22, 8], [10, -8]], sk.wing, -8, 18);
    body(c, [[0, -28], [7, -6], [9, 14], [0, 10], [-9, 14], [-7, -6]], sk.body, -28, 14);
    const g = c.createLinearGradient(0, -18, 0, -2);
    g.addColorStop(0, "#e0f2fe"); g.addColorStop(1, "#0369a1");
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -10, 3.4, 8, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(-1, -13, 1, 3.5, 0, 0, TAU); c.fill();
    c.fillStyle = Math.floor(t / 10) % 2 ? "#f43f5e" : "#10b981";
    c.beginPath(); c.arc(-22, 12, 1.8, 0, TAU); c.arc(22, 12, 1.8, 0, TAU); c.fill();
    if (shieldActive) {
      const p = 0.7 + 0.3 * Math.sin(t * 0.2);
      glow(c, 0, -2, 38, "#22d3ee", 0.25 * p);
      c.strokeStyle = `rgba(34,211,238,${0.6 + 0.3 * p})`; c.lineWidth = 2; c.beginPath(); c.arc(0, -2, 31, 0, TAU); c.stroke();
      c.strokeStyle = "rgba(167,243,255,0.35)"; c.lineWidth = 1; c.save(); c.rotate(t * 0.02); c.beginPath();
      for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * 31, -2 + Math.sin(i * TAU / 6) * 31); c.closePath(); c.stroke(); c.restore();
    }
    c.restore();
  };
  const orig = window.createParticleExplosion;
  window.createParticleExplosion = (x, y, color, count = 16) => orig(x, y, color, Math.round(count * (LOW ? 1 : 1.6)));
})();
