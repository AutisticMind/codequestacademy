/* CodeQuest game engine: accounts, saves, XP/levels, rewards, achievements, UI chrome, sound & motion.
   Accounts live in this browser's localStorage (demo auth for a static GitHub Pages site).
   See README.md for swapping in Supabase/Firebase for real cloud accounts. */
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch { } }
  };
  const today = () => new Date().toISOString().slice(0, 10);
  const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const RANKS = [[1, "Initiate"], [5, "Scribe"], [10, "Journeyman"], [20, "Artificer"], [35, "Architect"], [50, "Luminary"]];
  const COLORS = ["#3f74e0", "#2b8a9a", "#3e9d6e", "#c9a046", "#c8683a", "#b04a55", "#8a6cc0", "#5d7fa8"];

  const ACHIEVEMENTS = [
    { id: "first_blood", icon: "swords", name: "First Blood", desc: "Complete your first step", gems: 2, test: s => doneCount(s) >= 1 },
    { id: "five", icon: "flag", name: "Adventurer", desc: "Complete 5 steps", gems: 3, test: s => doneCount(s) >= 5 },
    { id: "twenty", icon: "layers", name: "Veteran", desc: "Complete 20 steps", gems: 8, test: s => doneCount(s) >= 20 },
    { id: "boss", icon: "crown", name: "Boss Slayer", desc: "Defeat your first boss", gems: 5, test: s => (s.bosses || 0) >= 1 },
    { id: "polyglot", icon: "globe", name: "Polyglot", desc: "Complete steps in 5 different courses", gems: 6, test: s => coursesTouched(s) >= 5 },
    { id: "flawless", icon: "sparkles", name: "Flawless", desc: "Pass 3 steps on the first try", gems: 4, test: s => (s.firstTry || 0) >= 3 },
    { id: "level5", icon: "star", name: "Rising Star", desc: "Reach level 5", gems: 4, test: s => levelInfo(s.xp).level >= 5 },
    { id: "level10", icon: "award", name: "Adept", desc: "Reach level 10", gems: 10, test: s => levelInfo(s.xp).level >= 10 },
    { id: "streak3", icon: "flame", name: "On Fire", desc: "Keep a 3-day streak", gems: 3, test: s => s.streak >= 3 },
    { id: "shopper", icon: "bag", name: "Big Spender", desc: "Buy something in the shop", gems: 1, test: s => !!s.bought },
    { id: "mentor", icon: "message", name: "Mentored", desc: "Ask Byte 5 questions", gems: 2, test: s => (s.chats || 0) >= 5 },
    { id: "chapter", icon: "trophy", name: "Chapter Cleared", desc: "Finish every step in a chapter", gems: 6, test: s => window.COURSES && COURSES.some(c => c.missions.every(m => s.done[m.id])) },
    { id: "night_owl", icon: "moon", name: "Night Owl", desc: "Complete a step between midnight and 5am", gems: 2, test: s => !!s.nightOwl }
  ];
  function doneCount(s) { return Object.keys(s.done || {}).length; }
  function coursesTouched(s) { return new Set(Object.keys(s.done || {}).map(id => id.replace(/-\d+$/, ""))).size; }
  function needFor(level) { return 100 + (level - 1) * 50; }
  function levelInfo(xp) {
    let level = 1, rest = xp || 0;
    while (rest >= needFor(level)) { rest -= needFor(level); level++; }
    return { level, into: rest, need: needFor(level), pct: Math.round(rest / needFor(level) * 100) };
  }
  function rankFor(level) { let r = RANKS[0][1]; for (const [l, n] of RANKS) if (level >= l) r = n; return r; }
  function freshSave(name) {
    return { name, color: COLORS[Math.random() * COLORS.length | 0], img: null, xp: 0, gold: 50, gems: 0, streak: 0, lastDay: null, done: {}, badges: [], inventory: [], equipped: {}, potions: 1, freezes: 0, firstTry: 0, bosses: 0, chats: 0, known: [], daily: { day: today(), missions: 0, xp: 0, claimed: [] }, activity: {}, hintsUsed: {}, created: Date.now() };
  }
  async function hash(text) {
    try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
    catch { let h = 0; for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0; return "x" + h; }
  }
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ============================== Sound ============================== */
  const Sound = {
    ctx: null,
    get muted() { return LS.get("cq_mute", false); },
    set muted(v) { LS.set("cq_mute", v); },
    ac() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); return this.ctx; },
    tone(freq, { t = 0, dur = .15, type = "sine", vol = .08, slide = 0, attack = .005 } = {}) {
      const ctx = this.ac(); if (!ctx) return;
      const now = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + dur);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + attack); g.gain.exponentialRampToValueAtTime(.0001, now + dur);
      o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + dur + .05);
    },
    noise(dur = .15, vol = .05, t = 0) {
      const ctx = this.ac(); if (!ctx) return;
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = 1400; g.gain.value = vol;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(ctx.currentTime + t);
    },
    play(name) {
      if (this.muted) return;
      const T = this.tone.bind(this);
      switch (name) {
        case "click": T(620, { dur: .05, type: "triangle", vol: .035 }); break;
        case "hover": T(900, { dur: .03, vol: .012 }); break;
        case "tab": T(520, { dur: .06, type: "triangle", vol: .03 }); T(780, { t: .04, dur: .06, type: "triangle", vol: .025 }); break;
        case "run": T(330, { dur: .09, type: "triangle", vol: .05, slide: 220 }); break;
        case "pass": T(880, { dur: .08, type: "triangle", vol: .04 }); break;
        case "fail": T(220, { dur: .22, type: "sawtooth", vol: .035, slide: -80 }); T(165, { t: .1, dur: .25, type: "sawtooth", vol: .03, slide: -60 }); break;
        case "hit": this.noise(.12, .09); T(140, { dur: .15, type: "square", vol: .05, slide: -70 }); break;
        case "success": [523, 659, 784, 1047].forEach((f, i) => T(f, { t: i * .07, dur: .25, type: "triangle", vol: .055 })); T(1568, { t: .3, dur: .4, vol: .03 }); break;
        case "boss": [392, 523, 659, 784, 1047, 1319].forEach((f, i) => T(f, { t: i * .08, dur: .35, type: "square", vol: .035 })); this.noise(.5, .05, .45); break;
        case "level": [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => T(f, { t: i * .09, dur: .3, type: "triangle", vol: .06 })); break;
        case "coin": T(988, { dur: .07, type: "square", vol: .035 }); T(1319, { t: .07, dur: .22, type: "square", vol: .035 }); break;
        case "unlock": T(660, { dur: .1, vol: .05 }); T(990, { t: .08, dur: .1, vol: .05 }); T(1320, { t: .16, dur: .3, vol: .045 }); break;
        case "open": T(440, { dur: .1, vol: .04, slide: 300 }); break;
        case "close": T(700, { dur: .1, vol: .035, slide: -300 }); break;
        case "message": T(1046, { dur: .06, vol: .03 }); T(1318, { t: .06, dur: .1, vol: .025 }); break;
        case "error": T(300, { dur: .12, type: "square", vol: .03 }); T(250, { t: .1, dur: .15, type: "square", vol: .03 }); break;
      }
    }
  };

  /* ============================== FX ============================== */
  const FX = {
    reduced: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    burst(x, y, { count = 90, colors = ["#3f74e0", "#c9a046", "#3e9d6e", "#d8d8d8"], spread = 1, shapes = true } = {}) {
      if (this.reduced()) return;
      const c = document.createElement("canvas"); c.className = "fx"; document.body.append(c);
      const ctx = c.getContext("2d"), dpr = devicePixelRatio || 1;
      c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
      x ??= innerWidth / 2; y ??= innerHeight / 2.6;
      const ps = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2, v = (Math.random() * 9 + 4) * spread;
        return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, s: Math.random() * 5 + 3, c: colors[Math.random() * colors.length | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1, sq: shapes && Math.random() > .5 };
      });
      let f = 0;
      (function tick() {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ps.forEach(p => {
          p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .985; p.r += p.vr; p.life -= .009;
          ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
          if (p.sq) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, 7); ctx.fill(); }
          ctx.restore();
        });
        if (++f < 150) requestAnimationFrame(tick); else c.remove();
      })();
    },
    burstFrom(el, opts) { const r = el.getBoundingClientRect(); this.burst(r.left + r.width / 2, r.top + r.height / 2, opts); },
    floatText(el, html, color = "var(--gold)") {
      const r = el.getBoundingClientRect(), f = document.createElement("div");
      f.innerHTML = html;
      Object.assign(f.style, { position: "fixed", left: r.left + r.width / 2 + "px", top: r.top - 6 + "px", transform: "translate(-50%,0)", font: "700 15px var(--font)", color, zIndex: 500, pointerEvents: "none", transition: "all 1.1s cubic-bezier(.22,1,.36,1)", display: "flex", gap: "4px", alignItems: "center", whiteSpace: "nowrap" });
      document.body.append(f);
      requestAnimationFrame(() => { f.style.transform = "translate(-50%,-56px)"; f.style.opacity = 0; });
      setTimeout(() => f.remove(), 1200);
    },
    countUp(el, to, dur = 900) {
      const from = +el.dataset.val || 0; el.dataset.val = to;
      if (this.reduced() || from === to) { el.textContent = to.toLocaleString(); return; }
      const t0 = performance.now();
      (function step(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e).toLocaleString(); if (k < 1) requestAnimationFrame(step); })(t0);
    },
    reveal(root = document) {
      const els = root.querySelectorAll(".reveal:not(.in)");
      if (!("IntersectionObserver" in window) || this.reduced()) { els.forEach(e => e.classList.add("in")); return; }
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
      els.forEach(e => io.observe(e));
    },
    stagger(selector, step = .05) { document.querySelectorAll(selector).forEach((el, i) => { el.classList.add("reveal"); el.style.setProperty("--d", (i * step) + "s"); }); }
  };

  /* Global interaction polish: ripple, click sound, spotlight cards */
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".btn"); if (!b || FX.reduced()) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), rp = document.createElement("span");
    rp.className = "ripple"; Object.assign(rp.style, { width: s + "px", height: s + "px", left: e.clientX - r.left - s / 2 + "px", top: e.clientY - r.top - s / 2 + "px" });
    b.append(rp); setTimeout(() => rp.remove(), 600);
  });
  document.addEventListener("click", e => { if (e.target.closest(".btn, .nav a, .tabs button, .filters button, .icon-btn, .seg button")) Sound.play("click"); });
  document.addEventListener("pointermove", e => {
    const c = e.target.closest(".spot"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* Background glow + dot grid that follow the cursor */
  if (matchMedia("(pointer: fine)").matches && !FX.reduced()) {
    const grid = document.createElement("div"), glow = document.createElement("div");
    grid.className = "glow-grid"; glow.className = "cursor-glow";
    document.body.prepend(grid, glow);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, root = document.documentElement;
    const loop = () => {
      const k = window.CQ_GLOW_LERP || .18;
      x += (tx - x) * k; y += (ty - y) * k;
      root.style.setProperty("--gx", x + "px"); root.style.setProperty("--gy", y + "px");
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; if (!glow.classList.contains("on")) { x = tx; y = ty; glow.classList.add("on"); grid.classList.add("on"); } if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { glow.classList.remove("on"); grid.classList.remove("on"); });
  }

  /* ============================== Game ============================== */
  const Game = {
    ACHIEVEMENTS, COLORS, levelInfo, rankFor, LS, Sound, FX, esc,
    user: null, state: null,

    async signup(username, password, opts = {}) {
      username = (username || "").trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new Error("Username must be 3–20 letters, numbers or underscores.");
      if ((password || "").length < 6) throw new Error("Password must be at least 6 characters.");
      const users = LS.get("cq_users", {}), key = username.toLowerCase();
      if (users[key]) throw new Error("That username is already taken on this device.");
      const salt = crypto.getRandomValues ? [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16)).join("") : Math.random().toString(36).slice(2);
      users[key] = { name: username, salt, hash: await hash(salt + password), created: Date.now() };
      LS.set("cq_users", users);
      const save = freshSave(username);
      const guest = LS.get("cq_save_guest", null);
      if (guest && doneCount(guest) > 0) { Object.assign(save, guest, { name: username }); LS.del("cq_save_guest"); }
      if (opts.color) save.color = opts.color;
      if (opts.img) save.img = opts.img;
      LS.set("cq_save_" + key, save);
      LS.set("cq_session", key);
    },
    async login(username, password) {
      const users = LS.get("cq_users", {}), key = (username || "").trim().toLowerCase(), u = users[key];
      if (!u || u.hash !== await hash(u.salt + password)) throw new Error("Incorrect username or password.");
      LS.set("cq_session", key);
    },
    async changePassword(oldPw, newPw) {
      const users = LS.get("cq_users", {}), u = users[this.user];
      if (!u) throw new Error("Guests don't have a password. Create an account first.");
      if (u.oauth) throw new Error(`You sign in with ${u.provider === "azure" ? "Microsoft" : u.provider[0].toUpperCase() + u.provider.slice(1)}, so there's no password to change here.`);
      if (u.hash !== await hash(u.salt + oldPw)) throw new Error("Current password is incorrect.");
      if ((newPw || "").length < 6) throw new Error("New password must be at least 6 characters.");
      u.hash = await hash(u.salt + newPw); LS.set("cq_users", users);
    },
    guest() { if (!LS.get("cq_save_guest", null)) LS.set("cq_save_guest", freshSave("Guest")); LS.set("cq_session", "guest"); },
    logout() { LS.del("cq_session"); Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k)); location.href = "index.html"; },
    session() { return LS.get("cq_session", null); },
    isGuest() { return this.user === "guest"; },
    load() {
      const id = this.session(); if (!id) return null;
      this.user = id;
      this.state = Object.assign(freshSave(id === "guest" ? "Guest" : id), LS.get("cq_save_" + id, {}));
      this.touchDay();
      return this.state;
    },
    save() {
      if (!this.user) return;
      if (!LS.set("cq_save_" + this.user, this.state)) this.toast("Storage is full. Try a smaller avatar image.", "", "alert");
    },
    requireAuth() {
      if (!this.load()) { location.href = "login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search); return false; }
      return true;
    },

    /* ---------- Streaks & daily quests ---------- */
    touchDay() {
      const s = this.state, t = today();
      if (s.daily.day !== t) s.daily = { day: t, missions: 0, xp: 0, claimed: [] };
      if (s.lastDay === t) return;
      if (s.lastDay === yesterday()) s.streak++;
      else if (s.lastDay && s.freezes > 0 && s.streak > 0) { s.freezes--; s.streak++; this._pending = ["A streak freeze protected your streak.", "gold", "snowflake"]; }
      else s.streak = 1;
      s.lastDay = t; s.gold += 5; this.save();
      this._pending ||= [`Daily check-in: ${s.streak}-day streak. +5 gold`, "gold", "flame"];
    },
    dailyQuests() {
      const d = this.state.daily;
      return [
        { id: "d1", icon: "target", name: "Complete 1 step", have: d.missions, need: 1, gold: 15 },
        { id: "d3", icon: "swords", name: "Complete 3 steps", have: d.missions, need: 3, gold: 40, gems: 1 },
        { id: "dxp", icon: "zap", name: "Earn 150 XP today", have: d.xp, need: 150, gold: 30 }
      ].map(q => Object.assign(q, { complete: q.have >= q.need, claimed: d.claimed.includes(q.id) }));
    },
    claimDaily(id, el) {
      const q = this.dailyQuests().find(x => x.id === id);
      if (!q || !q.complete || q.claimed) return;
      this.state.daily.claimed.push(id); this.state.gold += q.gold; this.state.gems += q.gems || 0;
      this.save(); this.renderHud(true);
      Sound.play("coin"); if (el) { FX.burstFrom(el, { count: 40, colors: ["#f2b544", "#ffd98a", "#fff"] }); FX.floatText(el, `+${q.gold} gold`); }
      this.toast(`Quest reward claimed: +${q.gold} gold${q.gems ? `, +${q.gems} gem` : ""}`, "gold", "gold");
    },

    /* ---------- Rewards ---------- */
    award({ xp = 0, gold = 0, gems = 0 }) {
      const s = this.state, before = levelInfo(s.xp).level;
      s.xp += xp; s.gold += gold; s.gems += gems; s.daily.xp += xp;
      const t = today(); s.activity[t] = (s.activity[t] || 0) + 1;
      const after = levelInfo(s.xp).level;
      if (after > before) s.gold += 25 * (after - before);
      this.save(); this.renderHud(true);
      if (after > before) setTimeout(() => this.levelUp(after), 1600);
      this.checkAchievements();
      return after > before;
    },
    completeMission(m, firstTry) {
      const s = this.state;
      if (s.done[m.id]) return null;
      s.done[m.id] = Date.now(); s.daily.missions++;
      if (firstTry) s.firstTry = (s.firstTry || 0) + 1;
      if (m.boss) s.bosses = (s.bosses || 0) + 1;
      if (new Date().getHours() < 5) s.nightOwl = true;
      const xp = m.xp + (firstTry ? 25 : 0), gold = m.boss ? 40 : 10, gems = m.boss ? 3 : 0;
      this.award({ xp, gold, gems });
      return { xp, gold, gems };
    },
    checkAchievements() {
      const s = this.state;
      ACHIEVEMENTS.forEach(a => {
        if (!s.badges.includes(a.id) && a.test(s)) {
          s.badges.push(a.id); s.gems += a.gems; this.save(); this.renderHud(true);
          setTimeout(() => { Sound.play("unlock"); this.toast(`<b>Achievement unlocked: ${a.name}</b><div class="muted small">${a.desc} · +${a.gems} gems</div>`, "gold", a.icon); }, 1200);
        }
      });
    },

    /* ---------- Course helpers ---------- */
    courseProgress(c) {
      const done = c.missions.filter(m => this.state && this.state.done[m.id]).length;
      return { done, total: c.missions.length, pct: Math.round(done / c.missions.length * 100) };
    },
    prereqs(c) {
      return (c.prereq || []).map(id => { const pc = findCourse(id); const p = this.courseProgress(pc); return { course: pc, done: p.done === p.total, pct: p.pct }; });
    },
    prereqsMet(c) { return this.state && (this.state.known.includes(c.id) || this.prereqs(c).every(p => p.done)); },
    markKnown(c) { if (!this.state.known.includes(c.id)) { this.state.known.push(c.id); this.save(); } },
    /* Recommendation only: never blocks. Calls go() immediately, or after the learner chooses to continue. */
    gate(c, go) {
      if (this.prereqsMet(c)) return go();
      const missing = this.prereqs(c).filter(p => !p.done);
      const bg = this.modal(`
        <div class="modal-icon gold">${Icon("info", 34)}</div>
        <h2>Recommended first</h2>
        <p class="muted">${esc(c.name)} builds on ideas from ${missing.map(p => `<b style="color:var(--text)">${esc(p.course.name)}</b>`).join(" and ")}. You're welcome to start now if you already know the basics.</p>
        <div class="stack" style="margin-top:22px;gap:10px">
          <button class="btn btn-primary btn-lg btn-block" data-go>I know the basics, start anyway</button>
          ${missing.map(p => `<a class="btn btn-block" href="course.html?c=${p.course.id}">Go to ${esc(p.course.name)} first</a>`).join("")}
          <button class="btn btn-ghost btn-block" data-close>Cancel</button>
        </div>`, "gold");
      bg.querySelector("[data-go]").onclick = () => { this.markKnown(c); bg.remove(); go(); };
      return bg;
    },

    /* ---------- UI chrome ---------- */
    ACCENTS: [["midnight", "Default", "#3f74e0"], ["ocean", "Ocean", "#2b8a9a"], ["ember", "Ember", "#c8683a"], ["forest", "Forest", "#3f8f5c"], ["sakura", "Rose", "#b9607f"], ["mono", "Graphite", "#8d9097"], ["rainbow", "Rainbow", "conic-gradient(#ff3d6e,#ffb020,#e6ff3d,#3ddc84,#2dd4f0,#5b6bff,#d65cf0,#ff3d6e)"]],
    theme() {
      document.documentElement.dataset.theme = LS.get("cq_theme", "dark");
      const a = LS.get("cq_accent", "midnight");
      if (a === "midnight") delete document.documentElement.dataset.accent; else document.documentElement.dataset.accent = a;
      this.applyGlow();
    },

    /* ---------- Cursor glow customization ---------- */
    GLOW_DEFAULT: { mode: "off", a: "#3f74e0", b: "#6a9fc4", k: 35, size: 300, trail: 18, grid: false, gridK: 50, speed: 9 },
    GLOW_PRESETS: [["#3f74e0", "#6a9fc4"], ["#2b8a9a", "#6a9fc4"], ["#3f8f5c", "#8fae6a"], ["#c8683a", "#c9a046"], ["#b9607f", "#a08cc0"], ["#d8d8d8", "#8d9097"]],
    glowCfg() { let c = LS.get("cq_glow", {}); if (c.v !== 3) { c = { ...c, v: 3, mode: "off", size: Math.min(c.size || 300, 300), k: Math.min(c.k || 35, 35), grid: false }; LS.set("cq_glow", c); } return { ...this.GLOW_DEFAULT, ...c }; },
    setGlow(patch) { LS.set("cq_glow", { ...this.glowCfg(), ...patch }); this.applyGlow(); },
    applyGlow() {
      const g = this.glowCfg(), r = document.documentElement, accent = LS.get("cq_accent", "midnight");
      r.dataset.glow = g.mode === "theme" ? (accent === "rainbow" ? "rainbow" : "theme") : g.mode;
      r.dataset.grid = g.grid ? "on" : "off";
      r.style.setProperty("--glow-k", g.k / 100);
      r.style.setProperty("--grid-k", g.gridK / 100);
      r.style.setProperty("--glow-size", g.size + "px");
      r.style.setProperty("--hue-speed", g.speed + "s");
      if (g.mode === "custom") { r.style.setProperty("--glow-a", g.a); r.style.setProperty("--glow-b", g.b); }
      else { r.style.removeProperty("--glow-a"); r.style.removeProperty("--glow-b"); }
      window.CQ_GLOW_LERP = g.trail / 100;
    },
    /* Renders glow controls into `host`; used by the theme popover and Account settings */
    glowControls(host) {
      const g = this.glowCfg(), slider = (key, label, min, max, step, fmt) => `<label class="gc-row">${label}<input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${g[key]}"><output>${fmt(g[key])}</output></label>`;
      const FMT = { k: v => v + "%", gridK: v => v + "%", size: v => v + "px", trail: v => v <= 8 ? "silky" : v >= 40 ? "instant" : v + "", speed: v => v + "s" };
      host.innerHTML = `<div class="glow-ctl">
        <div class="gc-head"><b>Cursor glow</b><button class="btn btn-sm btn-ghost" data-reset>${Icon("reset", 12)} Reset</button></div>
        <div class="gc-preview" title="Move your mouse here"><i></i></div>
        <div class="gc-modes">${[["off", "Off"], ["theme", "Accent"], ["custom", "Custom"], ["rainbow", "Rainbow"]].map(([m, n]) => `<button data-mode="${m}" class="${g.mode === m ? "sel" : ""}">${n}</button>`).join("")}</div>
        ${g.mode === "custom" ? `<div class="gc-colors"><input type="color" data-c="a" value="${g.a}" aria-label="Main glow color"><input type="color" data-c="b" value="${g.b}" aria-label="Outer glow color"><span class="xs muted">Inner · outer</span>
          <span class="gc-presets">${this.GLOW_PRESETS.map(([a, b]) => `<button data-p="${a},${b}" style="background:${a}" aria-label="Preset"></button>`).join("")}</span></div>` : ""}
        ${g.mode === "off" ? `<span class="xs muted">Off by default. Pick a style to add a soft light that follows your mouse.</span>` : `
          ${slider("k", "Strength", 10, 100, 5, FMT.k)}
          ${slider("size", "Size", 200, 1100, 20, FMT.size)}
          ${slider("trail", "Follow speed", 4, 50, 1, FMT.trail)}
          ${g.mode === "rainbow" || (g.mode === "theme" && LS.get("cq_accent", "midnight") === "rainbow") ? slider("speed", "Color cycle", 2, 30, 1, FMT.speed) : ""}
          <div class="gc-foot"><span>Dot grid</span><label class="switch"><input type="checkbox" data-grid ${g.grid ? "checked" : ""}><span></span></label></div>
          ${g.grid ? slider("gridK", "Grid strength", 10, 100, 5, FMT.gridK) : ""}`}
      </div>`;
      const pv = host.querySelector(".gc-preview");
      pv.addEventListener("pointermove", e => { const r = pv.getBoundingClientRect(); pv.style.setProperty("--px", (e.clientX - r.left) + "px"); });
      host.onclick = e => {
        e.stopPropagation();
        const m = e.target.closest("[data-mode]"), p = e.target.closest("[data-p]");
        if (m) { this.setGlow({ mode: m.dataset.mode }); Sound.play("tab"); this.glowControls(host); }
        if (p) { const [a, b] = p.dataset.p.split(","); this.setGlow({ a, b }); this.glowControls(host); }
        if (e.target.closest("[data-reset]")) { LS.set("cq_glow", {}); this.applyGlow(); this.glowControls(host); }
      };
      host.oninput = e => {
        const t = e.target;
        if (t.dataset.k) { this.setGlow({ [t.dataset.k]: +t.value }); t.nextElementSibling.textContent = FMT[t.dataset.k](+t.value); }
        if (t.dataset.c) this.setGlow({ [t.dataset.c]: t.value });
      };
      host.onchange = e => { if (e.target.matches("[data-grid]")) { this.setGlow({ grid: e.target.checked }); this.glowControls(host); } };
    },
    setAccent(a) { LS.set("cq_accent", a); this.theme(); Sound.play("tab"); },
    setMode(m) { LS.set("cq_theme", m); this.theme(); if (window.monaco) monaco.editor.setTheme(m === "light" ? "vs" : (window.CQ_EDITOR_THEME || "cq-dark")); },
    toggleTheme() { this.setMode(document.documentElement.dataset.theme === "light" ? "dark" : "light"); },
    themePicker(btn) {
      const old = document.getElementById("themePop"); if (old) { old.remove(); return; }
      const p = document.createElement("div"); p.className = "theme-pop"; p.id = "themePop";
      const render = () => {
        const cur = LS.get("cq_accent", "midnight"), mode = LS.get("cq_theme", "dark");
        p.innerHTML = `<b style="font-size:14px">Theme</b><div class="xs muted">Changes accents, buttons and the cursor glow.</div>
          <div class="theme-grid">${this.ACCENTS.map(([k, n, g]) => `<button class="theme-chip ${k === cur ? "sel" : ""}" data-a="${k}"><i style="background:${g}"></i>${n}</button>`).join("")}</div>
          <div class="mode-toggle"><button data-m="dark" class="${mode === "dark" ? "sel" : ""}">${Icon("moon", 14)}Dark</button><button data-m="light" class="${mode === "light" ? "sel" : ""}">${Icon("sun", 14)}Light</button></div>
          <div id="glowHost"></div>`;
        this.glowControls(p.querySelector("#glowHost"));
      };
      render();
      p.onclick = e => { e.stopPropagation(); const a = e.target.closest("[data-a]"), m = e.target.closest("[data-m]"); if (a) this.setAccent(a.dataset.a); if (m) this.setMode(m.dataset.m); if (a || m) render(); };
      btn.parentElement.append(p);
      setTimeout(() => document.addEventListener("click", function off(e) { if (!p.contains(e.target)) { p.remove(); document.removeEventListener("click", off); } }), 0);
    },
    avatar(s = this.state, size = 32, extra = "") {
      if (!s) return "";
      const frame = s.equipped && s.equipped.frame ? s.equipped.frame : "";
      const inner = s.img ? `<img src="${s.img}" alt="">` : esc((s.name || "?").slice(0, 2));
      return `<span class="avatar ${frame} ${extra}" style="--size:${size}px;--av:${s.color || "#3f74e0"}">${inner}</span>`;
    },
    nav(active) {
      const s = this.state;
      const links = s
        ? [["map.html", "grid", "Dashboard", "dash"], ["courses.html", "book", "Courses", "courses"], ["profile.html#badges", "trophy", "Achievements", "badges"], ["profile.html#shop", "bag", "Shop", "shop"]]
        : [["courses.html", "book", "Courses", "courses"], ["index.html#how", "route", "How it works", "how"], ["index.html#careers", "layers", "Careers", "careers"]];
      const h = document.createElement("header"); h.className = "topbar";
      h.innerHTML = `<div class="container">
        <a class="brand" href="${s ? "map.html" : "index.html"}">${this.mark()}<span>CodeQuest</span></a>
        <nav class="nav" aria-label="Main">${links.map(([href, ic, t, k]) => `<a href="${href}" class="${k === active ? "active" : ""}">${Icon(ic, 16)}<span>${t}</span></a>`).join("")}</nav>
        <div class="nav-right" id="hud"></div></div>`;
      document.body.prepend(h);
      const t = document.createElement("div"); t.id = "toasts"; t.setAttribute("aria-live", "polite"); document.body.append(t);
      this.renderHud();
      if (this._pending) { const [m, k, i] = this._pending; this._pending = null; setTimeout(() => this.toast(m, k, i), 700); }
      if (s && window.Mentor && !document.body.dataset.mentor) Mentor.init(null);
    },
    renderHud(animate) {
      const hud = document.getElementById("hud"); if (!hud) return;
      const s = this.state;
      const themeBtn = `<span style="position:relative"><button class="icon-btn" id="themeBtn" aria-label="Change theme" title="Theme">${Icon("palette", 17)}</button></span>`;
      if (!s) {
        hud.innerHTML = `${themeBtn}<a class="btn btn-ghost btn-sm" href="login.html">Log in</a><a class="btn btn-primary btn-sm" href="login.html#signup">Sign up free</a>`;
      } else {
        const L = levelInfo(s.xp);
        if (!hud.dataset.ready) {
          hud.dataset.ready = 1;
          hud.innerHTML = `
            <div class="hud-level" title="Level progress"><span class="lv" data-lv>LV ${L.level}</span><div class="bar xp"><i data-xpbar></i></div></div>
            <span class="hud-stat stat-flame hide-sm" title="Day streak">${Icon("flame", 16)}<span data-streak></span></span>
            <span class="hud-stat stat-gold" title="Gold">${Icon("gold", 16)}<span data-gold></span></span>
            <span class="hud-stat stat-gem hide-sm" title="Gems">${Icon("gem", 16)}<span data-gems></span></span>
            ${themeBtn}
            <div style="position:relative">
              <button class="account-btn" id="acctBtn" aria-haspopup="menu" aria-expanded="false">${this.avatar(s, 28)}<span class="name">${esc(s.name)}</span>${Icon("chevronDown", 14)}</button>
            </div>`;
          hud.querySelector("#acctBtn").onclick = e => { e.stopPropagation(); this.toggleMenu(); };
        }
        const set = (sel, v) => { const el = hud.querySelector(sel); animate ? FX.countUp(el, v) : (el.textContent = v.toLocaleString(), el.dataset.val = v); };
        set("[data-streak]", s.streak); set("[data-gold]", s.gold); set("[data-gems]", s.gems);
        hud.querySelector("[data-lv]").textContent = "LV " + L.level;
        requestAnimationFrame(() => hud.querySelector("[data-xpbar]").style.width = L.pct + "%");
      }
      const tb = hud.querySelector("#themeBtn");
      if (tb && !tb.dataset.bound) { tb.dataset.bound = 1; tb.onclick = e => { e.stopPropagation(); this.themePicker(tb); }; }
    },
    toggleMenu() {
      const btn = document.getElementById("acctBtn"), old = document.getElementById("acctMenu");
      if (old) { old.remove(); btn.setAttribute("aria-expanded", "false"); return; }
      const s = this.state, L = levelInfo(s.xp), m = document.createElement("div");
      m.className = "menu"; m.id = "acctMenu"; m.setAttribute("role", "menu");
      m.innerHTML = `<div class="menu-head">${this.avatar(s, 40)}<div><b>${esc(s.name)}</b><div class="muted xs">${rankFor(L.level)} · Level ${L.level}${this.isGuest() ? " · Guest" : ""}</div></div></div><hr>
        <a href="profile.html">${Icon("user", 16)}Profile</a>
        <a href="profile.html#settings">${Icon("sliders", 16)}Account settings</a>
        <button id="muteBtn">${Icon(Sound.muted ? "x" : "zap", 16)}${Sound.muted ? "Unmute sounds" : "Mute sounds"}</button>
        ${this.isGuest() ? `<a href="login.html#signup">${Icon("key", 16)}Create an account</a>` : ""}<hr>
        <button id="logoutBtn">${Icon("logout", 16)}Log out</button>`;
      btn.parentElement.append(m); btn.setAttribute("aria-expanded", "true");
      m.querySelector("#logoutBtn").onclick = () => this.logout();
      m.querySelector("#muteBtn").onclick = () => { Sound.muted = !Sound.muted; this.toggleMenu(); this.toast(Sound.muted ? "Sound effects muted" : "Sound effects on", "", "zap"); };
      setTimeout(() => document.addEventListener("click", function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener("click", off); btn.setAttribute("aria-expanded", "false"); } }), 0);
    },
    toast(html, kind = "", icon = "info") {
      const box = document.getElementById("toasts"); if (!box) return;
      const t = document.createElement("div"); t.className = "toast " + kind;
      t.innerHTML = `<span class="t-ico">${Icon(icon, 17)}</span><div style="flex:1">${html}</div>`;
      box.append(t); document.body.classList.add("has-toasts");
      const fab = document.querySelector(".mentor-fab"); if (fab) fab.style.bottom = (box.offsetHeight + 32) + "px";
      setTimeout(() => { t.classList.add("out"); setTimeout(() => { t.remove(); if (fab) fab.style.bottom = (box.children.length ? box.offsetHeight + 32 : 20) + "px"; }, 300); }, 4200);
    },
    modal(html) {
      const bg = document.createElement("div"); bg.className = "modal-bg";
      bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
      bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("[data-close]")) { Sound.play("close"); bg.remove(); } });
      document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { bg.remove(); document.removeEventListener("keydown", k); } });
      document.body.append(bg); Sound.play("open");
      return bg;
    },
    levelUp(level) {
      Sound.play("level"); FX.burst(null, null, { count: 160 });
      this.modal(`<div class="modal-icon">${Icon("star", 36)}</div><div class="eyebrow">Level up</div>
        <h2>You reached level ${level}</h2><p class="muted">Rank: <b style="color:var(--text)">${rankFor(level)}</b> · +25 gold bonus</p>
        <div style="margin-top:24px"><button class="btn btn-primary btn-lg" data-close>Continue</button></div>`);
    },
    mark(cls = "mark") {
      return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="12" fill="#3f74e0"/><path d="M20 22 L24 14 M44 22 L40 14" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><rect x="14" y="22" width="36" height="26" rx="8" fill="#fff"/><circle class="eye" cx="25" cy="35" r="3.5" fill="#1b2a4a"/><circle class="eye" cx="39" cy="35" r="3.5" fill="#1b2a4a"/></svg>`;
    },
    /* Styled dropdown that replaces a native <select>. The select stays in the DOM (hidden) as the source of truth,
       so existing value reads and change handlers keep working. Rebuilds itself when the options change. */
    dropdown(sel) {
      if (!sel || sel.dataset.dd) return; sel.dataset.dd = "1";
      const wrap = document.createElement("div"); wrap.className = "dd" + (sel.className ? " " + sel.className.replace(/\bselect\b/, "").trim() : "");
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "dd-btn"; btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
      if (sel.getAttribute("aria-label")) btn.setAttribute("aria-label", sel.getAttribute("aria-label"));
      const list = document.createElement("div"); list.className = "dd-list"; list.setAttribute("role", "listbox"); list.hidden = true;
      sel.after(wrap); wrap.append(btn, list, sel); sel.classList.add("dd-native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
      let active = -1;
      const opts = () => [...sel.options];
      function label() { const o = sel.options[sel.selectedIndex]; btn.innerHTML = `<span class="dd-val">${esc(o ? o.textContent : "")}</span>${Icon("chevronDown", 14)}`; }
      function build() {
        list.innerHTML = opts().map((o, i) => `<div class="dd-opt${o.selected ? " sel" : ""}" role="option" data-i="${i}" aria-selected="${o.selected}">${esc(o.textContent)}${Icon("check", 14)}</div>`).join("");
        label();
      }
      function mark(i) { active = i; list.querySelectorAll(".dd-opt").forEach((el, k) => el.classList.toggle("act", k === i)); const el = list.children[i]; if (el) el.scrollIntoView({ block: "nearest" }); }
      function open() { if (!list.hidden) return; build(); list.hidden = false; wrap.classList.add("open"); btn.setAttribute("aria-expanded", "true"); mark(sel.selectedIndex); setTimeout(() => document.addEventListener("pointerdown", away, true)); }
      function close(focus) { if (list.hidden) return; list.hidden = true; wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); document.removeEventListener("pointerdown", away, true); if (focus) btn.focus(); }
      function away(e) { if (!wrap.contains(e.target)) close(); }
      function pick(i) { if (i < 0 || i >= sel.options.length) return; const changed = sel.selectedIndex !== i; sel.selectedIndex = i; build(); close(true); if (changed) sel.dispatchEvent(new Event("change", { bubbles: true })); }
      btn.onclick = () => list.hidden ? open() : close();
      list.onclick = e => { const o = e.target.closest(".dd-opt"); if (o) pick(+o.dataset.i); };
      list.onpointermove = e => { const o = e.target.closest(".dd-opt"); if (o && +o.dataset.i !== active) mark(+o.dataset.i); };
      btn.onkeydown = e => {
        const n = sel.options.length;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) open(); else mark((active + (e.key === "ArrowDown" ? 1 : -1) + n) % n); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); list.hidden ? open() : pick(active); }
        else if (e.key === "Escape") { close(true); }
        else if (e.key === "Tab") close();
        else if (e.key.length === 1) { const k = opts().findIndex(o => o.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())); if (k >= 0) list.hidden ? pick(k) : mark(k); }
      };
      new MutationObserver(build).observe(sel, { childList: true, subtree: true, attributes: true });
      sel.addEventListener("change", build);
      build();
    },
    /* Missions may carry a chapter index (ch). Courses without it keep every step in chapter 1. */
    chapterOf(m) { return m.ch || 0; },
    chapterMissions(c, ch) { return c.missions.filter(m => (m.ch || 0) === ch); },
    stepInfo(c, m) {
      const ch = m.ch || 0, list = this.chapterMissions(c, ch);
      return { chapter: ch + 1, chapterName: c.chapters[ch], chapters: c.chapters.length, step: list.indexOf(m) + 1, steps: list.length, list };
    },
    nextStep(c) { return c.missions.find(m => !this.state.done[m.id]) || c.missions[c.missions.length - 1]; },
    courseCard(c, d = 0) {
      const s = this.state, p = s ? this.courseProgress(c) : null, pre = (c.prereq || []).map(findCourse);
      let note = "";
      if (pre.length) {
        const met = s && this.prereqsMet(c);
        note = met ? `<div class="prereq-note ok">${Icon("checkCircle", 15)}<span>You're ready for this course</span></div>`
          : `<div class="prereq-note">${Icon("info", 15)}<span>Recommended: complete ${pre.map(x => x.name).join(" and ")} first</span></div>`;
      }
      return `<a class="card spot course-card reveal" style="--c:${c.color};--d:${d}s" href="course.html?c=${c.id}">
        <div class="row between"><span class="mono-tile" style="--c:${c.color}">${c.mono}</span><span class="pill">${c.level}</span></div>
        <div><div class="eyebrow" style="color:${c.color}">${esc(c.region)}</div><h3 style="margin-top:4px">${esc(c.name)}</h3></div>
        <p class="desc">${esc(c.blurb)}</p>${note}
        <div class="meta"><span>${Icon("layers", 14)}${c.chapters.length} chapters</span><span>${Icon("target", 14)}${c.missions.length} steps live</span><span>${Icon("clock", 14)}~${c.hours}h</span></div>
        ${p ? `<div><div class="row between xs muted" style="margin-bottom:6px"><span>${p.done ? (p.done === p.total ? "Chapter 1 complete" : `Chapter 1 · Step ${this.nextStep(c).index + 1} of ${p.total}`) : "Not started"}</span><span>${p.pct}%</span></div><div class="bar" style="--c:${c.color}"><i style="width:${p.pct}%"></i></div></div>` : ""}
      </a>`;
    },
    readAvatar(file) {
      return new Promise((resolve, reject) => {
        if (!file || !/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return reject(new Error("Please choose a PNG, JPG, WebP or GIF image."));
        if (file.size > 8 * 1024 * 1024) return reject(new Error("That image is over 8 MB. Please choose a smaller one."));
        const img = new Image(), url = URL.createObjectURL(file);
        img.onload = () => {
          const S = 192, c = document.createElement("canvas"); c.width = c.height = S;
          const ctx = c.getContext("2d"), k = Math.max(S / img.width, S / img.height), w = img.width * k, h = img.height * k;
          ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
          URL.revokeObjectURL(url);
          let data = c.toDataURL("image/png");
          if (data.length > 180000) data = c.toDataURL("image/webp", .88);
          resolve(data);
        };
        img.onerror = () => reject(new Error("Couldn't read that image."));
        img.src = url;
      });
    },
    langInfo(lang) {
      return ({ python: ["python", "main.py", "Python"], javascript: ["javascript", "main.js", "JavaScript"], java: ["java", "Main.java", "Java"], csharp: ["csharp", "Program.cs", "C#"], cpp: ["cpp", "main.cpp", "C++"], rust: ["rust", "main.rs", "Rust"], bash: ["shell", "terminal", "Terminal"], asm: ["mips", "main.asm", "Assembly"], markdown: ["markdown", "report.md", "Markdown"], lua: ["lua", "main.lua", "Lua"], typescript: ["typescript", "main.ts", "TypeScript"], sql: ["sql", "query.sql", "SQL"], html: ["html", "index.html", "HTML"], go: ["go", "main.go", "Go"], scene: ["plaintext", "scene.blend", "3D Scene"] })[lang] || ["plaintext", "main.txt", "Text"];
    }
  };

  Game.theme();
  window.Game = Game;
})();
