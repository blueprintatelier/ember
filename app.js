/* Ember – App-Logik. Vanilla JS, kein Build-Schritt, alles lokal. */

let state = loadState();
if (!state.contentPins) state.contentPins = DEFAULT_CONTENT_PINS.slice();

const $app = document.getElementById("app");
let currentView = "feed";

// ---------- Utilities ----------

function persist() { saveState(state); }

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; }
  return h;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleSeeded(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffle(arr) { return shuffleSeeded(arr, Math.random); }

// Bewusste Schriftarten-Rotation für Titel/Zitate (Moodboard-Effekt statt "aus einem Guss").
// Caveat (Handschrift) ist Sprüchen/Tipps vorbehalten, siehe Aufrufstellen.
const TITLE_FONTS = ["tf-fraunces", "tf-playfair", "tf-lora", "tf-cormorant", "tf-dmserif"];
function fontClassFor(id) { return TITLE_FONTS[Math.abs(hashStr(String(id))) % TITLE_FONTS.length]; }

function todayKey() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function daysBetween(dateStrA, dateStrB) {
  if (!dateStrA || !dateStrB) return Infinity;
  const a = new Date(dateStrA), b = new Date(dateStrB);
  return Math.round((b - a) / 86400000);
}

function currentTimeOfDay() {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return "morning";
  if (h >= 10 && h < 12) return "forenoon";
  if (h >= 12 && h < 14) return "noon";
  if (h >= 14 && h < 18) return "afternoon";
  if (h >= 18 && h < 22) return "evening";
  return "night";
}

function getContext() {
  return {
    timeOfDay: currentTimeOfDay(),
    energy: state.checkin.energy,
    status: state.settings.status,
    weather: state.weather.date === todayKey() ? state.weather.condition : "",
    timeBudget: state.checkin.timeBudget ? parseInt(state.checkin.timeBudget, 10) : null,
  };
}

function isEligible(quest, ctx) {
  if (quest.timeOfDay.length && !quest.timeOfDay.includes(ctx.timeOfDay)) return false;
  if (quest.energy.length && ctx.energy && !quest.energy.includes(ctx.energy)) return false;
  if (quest.location.length && !quest.location.includes(ctx.status)) return false;
  if (quest.weather.length && ctx.weather && !quest.weather.includes(ctx.weather)) return false;
  if (ctx.status === "social" && quest.durationMin > 5) return false;
  if (ctx.timeBudget && quest.durationMin > ctx.timeBudget) return false;
  if (!state.settings.activeCategories.includes(quest.category)) return false;
  return true;
}

function rollXp(rarity) {
  const [min, max] = RARITY[rarity].xp;
  return Math.floor(min + Math.random() * (max - min + 1));
}

function xpToTokens(xp) { return Math.max(1, Math.round(xp / 8)); }

function overallLevel() {
  return Math.floor(state.xp.overall / 100) + 1;
}

function categoryLevel(cat) {
  const xp = state.xp.byCategory[cat] || 0;
  return Math.floor(xp / 60) + 1;
}

// ---------- Daily draw ----------

function ensureDailyDraw() {
  const today = todayKey();
  if (state.dailyDraw.date === today) return;
  const rng = mulberry32(hashStr(today));
  const active = state.settings.activeCategories;
  const byRarity = (r) => shuffleSeeded(QUEST_LIBRARY.filter((q) => q.rarity === r && active.includes(q.category)), rng);
  const picks = [];
  picks.push(...byRarity("uncommon").slice(0, 5));
  picks.push(...byRarity("rare").slice(0, 3));
  picks.push(...byRarity("epic").slice(0, 1));
  if (rng() < 0.25) picks.push(...byRarity("legendary").slice(0, 1));
  if (rng() < 0.05) picks.push(...byRarity("mythic").slice(0, 1));
  // Montags-Bonus
  if (new Date().getDay() === 1) picks.push(...byRarity("legendary").slice(0, 2));
  // Monatsanfang-Bonus
  if (new Date().getDate() === 1) picks.push(...byRarity("mythic").slice(0, 1));
  state.dailyDraw = { date: today, questIds: [...new Set(picks.map((q) => q.id))] };
  persist();
}

const FEED_ROUND_SIZE = 10; // bewusstes Ende statt endlosem Feed
const EVERGREEN_SAMPLE = 6; // nicht alle Common-Quests auf einmal, nur eine kleine Auswahl pro Runde

function buildFeedItems(round = 0) {
  ensureDailyDraw();
  const ctx = getContext();
  const active = state.settings.activeCategories;
  const evergreenAll = shuffle(QUEST_LIBRARY.filter((q) => q.rarity === "common" && active.includes(q.category) && isEligible(q, ctx)));
  const evergreen = evergreenAll.slice(0, EVERGREEN_SAMPLE);
  const drawnIds = new Set(state.dailyDraw.questIds);
  const drawn = QUEST_LIBRARY.filter((q) => drawnIds.has(q.id) && isEligible(q, ctx));
  const seen = new Set();
  let pool = [...drawn, ...evergreen].filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });
  pool = shuffle(pool);
  const pins = shuffle([...(state.contentPins || []), ...QUOTE_LIBRARY]);
  const items = [];
  const pattern = ["content", "content", "quest"];
  let pi = 0, qi = 0, patIdx = 0;
  while (items.length < FEED_ROUND_SIZE * (round + 1) && (pi < pins.length || qi < pool.length)) {
    const kind = pattern[patIdx % pattern.length]; patIdx++;
    if (kind === "content" && pi < pins.length) { items.push({ kind: "content", data: pins[pi++] }); continue; }
    if (kind === "quest" && qi < pool.length) { items.push({ kind: "quest", data: pool[qi++] }); continue; }
    if (pi < pins.length) items.push({ kind: "content", data: pins[pi++] });
    else if (qi < pool.length) items.push({ kind: "quest", data: pool[qi++] });
    else break;
  }
  return items;
}

// ---------- Streak & Superhuman ----------

function registerCompletionForStreakAndStats() {
  const today = new Date().toDateString();
  const s = state.streak;
  const gap = daysBetween(s.lastCompletionDate, today);
  if (gap === 0) {
    // schon heute aktiv, nichts ändern
  } else if (gap === 1 || s.lastCompletionDate === "") {
    s.count += 1; s.graceUsed = false;
  } else if (gap === 2 && !s.graceUsed) {
    s.count += 1; s.graceUsed = true;
  } else {
    s.count = 1; s.graceUsed = false;
  }
  s.lastCompletionDate = today;

  const k = todayKey();
  state.dailyCompletionCounts[k] = (state.dailyCompletionCounts[k] || 0) + 1;
}

function bumpSuperhumanChain() {
  const now = Date.now();
  const sh = state.superhuman;
  if (now - sh.lastActionAt > 30 * 60 * 1000) sh.chain = 0;
  sh.chain += 1;
  sh.lastActionAt = now;
  let leveledUp = false;
  if (sh.chain >= 3) {
    sh.activeUntil = now + 60 * 60 * 1000;
    sh.chain = 0;
    leveledUp = true;
  }
  return leveledUp;
}

function isSuperhumanActive() { return Date.now() < state.superhuman.activeUntil; }

// ---------- Completion ----------

let pendingFlow = null;

function completeQuest(quest) {
  const xp = rollXp(quest.rarity);
  let tokens = xpToTokens(xp);
  const wasSuperhuman = isSuperhumanActive();
  if (wasSuperhuman) tokens *= 2;

  state.xp.overall += xp;
  state.xp.byCategory[quest.category] = (state.xp.byCategory[quest.category] || 0) + xp;

  const col = state.collection[quest.id] || { completions: 0, firstAt: null, lastAt: null };
  col.completions += 1;
  col.lastAt = new Date().toISOString();
  if (!col.firstAt) col.firstAt = col.lastAt;
  state.collection[quest.id] = col;

  if (quest.rarity !== "common") {
    state.dailyDraw.questIds = state.dailyDraw.questIds.filter((id) => id !== quest.id);
  }

  registerCompletionForStreakAndStats();
  const leveledUp = bumpSuperhumanChain();

  addTokensToDD(tokens, quest.name, quest.category, quest.durationMin);
  persist();

  pendingFlow = { quest, xp, tokens, wasSuperhuman, leveledUp, extras: [] };
  openFlowSheet();
  renderFeed();
  renderTopbar();
}

function addExtraCompletion(name) {
  const xp = 5;
  const tokens = 1;
  state.xp.overall += xp;
  addTokensToDD(tokens, name, "sonstiges", 2);
  registerCompletionForStreakAndStats();
  const leveledUp = bumpSuperhumanChain();
  persist();
  if (pendingFlow) {
    pendingFlow.extras.push({ name, tokens });
    pendingFlow.leveledUp = pendingFlow.leveledUp || leveledUp;
  }
  renderFlowSheetContent();
  renderTopbar();
}

// ---------- Rendering: shell ----------

function iconFor(cat) { return CATEGORIES[cat] ? CATEGORIES[cat].icon : "ti-star"; }
function colorFor(cat) { return CATEGORIES[cat] ? CATEGORIES[cat].color : "#888780"; }

function renderShell() {
  $app.innerHTML = `
    <div class="topbar">
      <span class="logo">Ember</span>
      <span class="stats">
        <span class="stat streak"><i class="ti ti-flame"></i><span id="streak-val">0</span></span>
        <span class="stat tokens"><i class="ti ti-coin"></i><span id="tokens-val">0</span></span>
        <button class="status-pill" id="status-pill-btn"><i class="ti ti-map-pin"></i><span id="status-label">Zuhause</span></button>
      </span>
    </div>
    <div id="superhuman-slot"></div>
    <div id="view-slot" class="view"></div>
    <div class="bottom-nav">
      <button data-view="feed" class="nav-btn"><i class="ti ti-home"></i></button>
      <button data-view="collection" class="nav-btn"><i class="ti ti-cards"></i></button>
      <button data-view="draw" class="nav-btn"><i class="ti ti-bolt"></i></button>
      <button data-view="stats" class="nav-btn"><i class="ti ti-chart-bar"></i></button>
      <button data-view="settings" class="nav-btn"><i class="ti ti-user"></i></button>
    </div>
    <div class="sheet-overlay hidden" id="sheet-overlay"><div class="sheet" id="sheet-content"></div></div>
  `;
  document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("status-pill-btn").addEventListener("click", openStatusSheet);
  document.getElementById("sheet-overlay").addEventListener("click", (e) => { if (e.target.id === "sheet-overlay") closeSheet(); });
}

function switchView(v) {
  currentView = v;
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  if (v === "feed") renderFeedView();
  else if (v === "collection") renderCollectionView();
  else if (v === "draw") { renderFeedView(); openQuickDrawSheet(); }
  else if (v === "stats") renderStatsView();
  else if (v === "settings") renderSettingsView();
}

function renderTopbar() {
  document.getElementById("streak-val").textContent = state.streak.count;
  document.getElementById("tokens-val").textContent = loadDDBridge().tokens || 0;
  const labels = { home: "Zuhause", uni: "Uni", arbeit: "Arbeit", unterwegs: "Unterwegs", social: "Social Media" };
  document.getElementById("status-label").textContent = labels[state.settings.status] || "Zuhause";
  const shSlot = document.getElementById("superhuman-slot");
  if (isSuperhumanActive()) {
    const minsLeft = Math.max(1, Math.round((state.superhuman.activeUntil - Date.now()) / 60000));
    shSlot.innerHTML = `<div class="superhuman-banner"><i class="ti ti-bolt" style="font-size:23px"></i><div><p class="title">Superhuman-Modus aktiv</p><p class="sub">Tokens ×2 · noch ${minsLeft} Min</p></div></div>`;
  } else {
    shSlot.innerHTML = "";
  }
}

// ---------- Sheets ----------

function openSheet(html) {
  document.getElementById("sheet-content").innerHTML = html;
  document.getElementById("sheet-overlay").classList.remove("hidden");
}
function closeSheet() { document.getElementById("sheet-overlay").classList.add("hidden"); }

function openStatusSheet() {
  const options = [
    { id: "home", label: "Zuhause", icon: "ti-home" },
    { id: "uni", label: "Uni / Studium", icon: "ti-school" },
    { id: "arbeit", label: "Arbeit", icon: "ti-briefcase" },
    { id: "unterwegs", label: "Unterwegs", icon: "ti-walk" },
    { id: "social", label: "Social Media", icon: "ti-device-mobile" },
  ];
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2>Wo bist du gerade?</h2>
    <p class="lead">Steuert, welche Sidequests dir vorgeschlagen werden.</p>
    <div class="status-switcher">
      ${options.map((o) => `<button class="status-option ${state.settings.status === o.id ? "active" : ""}" data-status="${o.id}"><i class="ti ${o.icon}"></i>${o.label}</button>`).join("")}
    </div>
    <button class="btn-primary btn-block" id="status-done-btn">Fertig</button>
  `);
  document.querySelectorAll("[data-status]").forEach((b) => b.addEventListener("click", () => {
    state.settings.status = b.dataset.status; persist();
    document.querySelectorAll("[data-status]").forEach((x) => x.classList.toggle("active", x.dataset.status === b.dataset.status));
    renderTopbar();
  }));
  document.getElementById("status-done-btn").addEventListener("click", () => { closeSheet(); renderFeedView(); });
}

function openCheckinSheet() {
  const energyOpts = [ { v: "low", e: "😴", l: "Erschöpft" }, { v: "mid", e: "🙂", l: "Normal" }, { v: "high", e: "⚡", l: "Voller Energie" } ];
  const timeOpts = [ { v: "5", l: "5 Min" }, { v: "15", l: "15 Min" }, { v: "30", l: "30 Min" }, { v: "999", l: "Über 1h" } ];
  const moodOpts = [ { v: "motiviert", e: "😊" }, { v: "neutral", e: "😐" }, { v: "gestresst", e: "😣" }, { v: "traurig", e: "😢" }, { v: "gelangweilt", e: "🥱" } ];
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2>Kurzer Check-in</h2>
    <p class="lead">15 Sekunden – hilft, passende Sidequests zu zeigen.</p>
    <p class="checkin-section-label">Energie</p>
    <div class="checkin-grid" id="ci-energy">
      ${energyOpts.map((o) => `<button class="checkin-option" data-v="${o.v}"><span class="emoji-icon">${o.e}</span>${o.l}</button>`).join("")}
    </div>
    <p class="checkin-section-label">Wie viel Zeit hast du?</p>
    <div class="checkin-grid" id="ci-time">
      ${timeOpts.map((o) => `<button class="checkin-option" data-v="${o.v}">${o.l}</button>`).join("")}
    </div>
    <p class="checkin-section-label">Stimmung (optional)</p>
    <div class="checkin-grid" id="ci-mood">
      ${moodOpts.map((o) => `<button class="checkin-option" data-v="${o.v}"><span class="emoji-icon">${o.e}</span></button>`).join("")}
    </div>
    <button class="btn-primary btn-block" id="ci-done-btn" style="margin-top:8px;">Los geht's</button>
  `);
  let picked = { energy: "", timeBudget: "", mood: "" };
  function wire(containerId, key) {
    document.querySelectorAll(`#${containerId} .checkin-option`).forEach((b) => b.addEventListener("click", () => {
      picked[key] = b.dataset.v;
      document.querySelectorAll(`#${containerId} .checkin-option`).forEach((x) => x.classList.toggle("active", x === b));
    }));
  }
  wire("ci-energy", "energy"); wire("ci-time", "timeBudget"); wire("ci-mood", "mood");
  document.getElementById("ci-done-btn").addEventListener("click", () => {
    state.checkin = { date: todayKey(), energy: picked.energy, timeBudget: picked.timeBudget, mood: picked.mood };
    persist();
    closeSheet();
    renderFeedView();
    maybeFetchWeather();
  });
}

function openQuickDrawSheet() {
  const ctx = getContext();
  const pool = QUEST_LIBRARY.filter((q) => isEligible(q, ctx));
  if (!pool.length) {
    openSheet(`<div class="sheet-grabber"></div><h2>Keine passende Sidequest</h2><p class="lead">Ändere Status, Check-in oder aktiviere mehr Kategorien in den Einstellungen.</p><button class="btn-secondary btn-block" id="qd-close">Schließen</button>`);
    document.getElementById("qd-close").addEventListener("click", closeSheet);
    return;
  }
  const q = pool[Math.floor(Math.random() * pool.length)];
  const r = RARITY[q.rarity];
  openSheet(`
    <div class="sheet-grabber"></div>
    <div style="background:${r.color}; border-radius:16px; padding:20px 18px; color:#fff; margin-bottom:18px;">
      <div class="tag" style="display:inline-flex; align-items:center; gap:5px; font-size:10px; background:rgba(0,0,0,0.2); padding:3px 9px; border-radius:20px; margin-bottom:12px;"><i class="ti ti-bolt"></i>${r.label} Sidequest</div>
      <p class="${fontClassFor(q.id)}" style="margin:0 0 6px; font-size:20px; font-weight:600;">${q.name}</p>
      <p style="margin:0; font-size:13px; opacity:0.9;">${q.durationMin} Min · ${CATEGORIES[q.category].label}</p>
    </div>
    <div class="sheet-actions">
      <button class="btn-primary" id="qd-do">Jetzt machen</button>
      <button class="btn-secondary" id="qd-again">Andere</button>
    </div>
  `);
  document.getElementById("qd-do").addEventListener("click", () => { closeSheet(); completeQuest(q); });
  document.getElementById("qd-again").addEventListener("click", openQuickDrawSheet);
}

function openFlowSheet() { renderFlowSheetContent(); }

function renderFlowSheetContent() {
  if (!pendingFlow) return;
  const { quest, tokens, wasSuperhuman, extras } = pendingFlow;
  const chain = state.superhuman.chain;
  const segs = [0, 1, 2].map((i) => `<div class="progress-seg ${i < chain ? "filled" : ""}"></div>`).join("");
  const chips = ["Wäsche an", "Schreibtisch", "Betten machen", "E-Mail raus", "Geschirr gespült"];
  openSheet(`
    <div class="sheet-grabber"></div>
    <div style="display:flex; align-items:center; gap:8px; margin-bottom:14px;">
      <i class="ti ti-circle-check" style="font-size:22px; color:var(--accent)"></i>
      <span style="font-size:13px; color:var(--text-secondary);">${quest.name} · <span style="color:var(--accent-text); font-weight:600;">+${tokens} Tokens${wasSuperhuman ? " (×2)" : ""}</span></span>
    </div>
    <p style="margin:0 0 4px; font-size:24px; font-weight:600; font-family:var(--font-voice); line-height:1.2;">Du bist im Flow.</p>
    <p style="margin:0 0 18px; font-size:15px; color:var(--text-secondary); line-height:1.5;">Der schwerste Schritt ist getan. Nutz den Schwung — was hast du gerade noch erledigt?</p>
    <div class="progress-box">
      <div class="label"><i class="ti ti-bolt"></i> ${chain} von 3 bis Superhuman-Modus</div>
      <div class="progress-bar-row">${segs}</div>
    </div>
    <div id="extras-list">
      ${extras.map((e) => `<div class="extra-item"><i class="ti ti-circle-check" style="color:var(--success); font-size:18px;"></i>${e.name}<span class="n">+${e.tokens}</span></div>`).join("")}
    </div>
    <div class="text-input-row">
      <input type="text" id="extra-input" placeholder="Noch was erledigt? Eintragen…" />
      <i class="ti ti-plus add-icon" id="extra-add-btn"></i>
    </div>
    <div class="chip-row">
      ${chips.map((c) => `<button class="chip" data-chip="${c}">${c}</button>`).join("")}
    </div>
    <div class="sheet-actions">
      <button class="btn-primary" id="flow-more-btn">Noch eine Sidequest</button>
      <button class="btn-secondary" id="flow-done-btn">Fertig</button>
    </div>
  `);
  document.querySelectorAll("[data-chip]").forEach((b) => b.addEventListener("click", () => { addExtraCompletion(b.dataset.chip); }));
  document.getElementById("extra-add-btn").addEventListener("click", () => {
    const inp = document.getElementById("extra-input");
    if (inp.value.trim()) { addExtraCompletion(inp.value.trim()); inp.value = ""; }
  });
  document.getElementById("extra-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.value.trim()) { addExtraCompletion(e.target.value.trim()); e.target.value = ""; }
  });
  document.getElementById("flow-more-btn").addEventListener("click", () => { pendingFlow = null; closeSheet(); openQuickDrawSheet(); });
  document.getElementById("flow-done-btn").addEventListener("click", () => { pendingFlow = null; closeSheet(); switchView("feed"); });
}

// ---------- Feed view ----------

let feedRound = 0;

function renderFeedView() {
  feedRound = 0;
  const v = document.getElementById("view-slot");
  v.className = "";
  const items = buildFeedItems(feedRound);
  const statsToday = state.dailyCompletionCounts[todayKey()] || 0;
  const yKey = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const statsYesterday = state.dailyCompletionCounts[yKey] || 0;
  const delta = statsToday - statsYesterday;

  const storyCats = state.settings.activeCategories.slice(0, 6);

  v.innerHTML = `
    <div class="stories">
      <div class="story">
        <div class="story-circle stat"><span class="n">${statsToday}</span><span class="l">heute</span></div>
        <span class="story-delta">${delta >= 0 ? "+" : ""}${delta} vs. gestern</span>
      </div>
      ${storyCats.map((c) => `
        <div class="story">
          <div class="story-circle" style="border-color:${CATEGORIES[c].color}"><div style="width:100%;height:100%;border-radius:50%;background:${CATEGORIES[c].color};display:flex;align-items:center;justify-content:center;"><i class="ti ${CATEGORIES[c].icon}"></i></div></div>
          <span class="story-label">${CATEGORIES[c].label}</span>
        </div>
      `).join("")}
    </div>
    <div class="feed" id="feed-list"></div>
  `;
  const list = document.getElementById("feed-list");
  if (!items.length) {
    list.innerHTML = `<div class="feed-end"><i class="ti ti-mood-smile"></i> Gerade keine passenden Sidequests. Ändere Status oder Check-in.</div>`;
  } else {
    items.forEach((item) => list.appendChild(renderFeedItem(item)));
    appendFeedEnd(list, items.length);
  }
  renderTopbar();
}

function appendFeedEnd(list, shownCount) {
  const end = document.createElement("div");
  end.className = "feed-end";
  end.innerHTML = `<i class="ti ti-check"></i> Das war deine Runde für jetzt.<br><button class="link-btn" id="feed-more-btn" style="margin-top:8px;">Noch eine Runde laden</button>`;
  list.appendChild(end);
  document.getElementById("feed-more-btn").addEventListener("click", () => {
    feedRound += 1;
    const allItems = buildFeedItems(feedRound);
    const newItems = allItems.slice(shownCount);
    end.remove();
    if (!newItems.length) {
      const done = document.createElement("div");
      done.className = "feed-end";
      done.innerHTML = `<i class="ti ti-mood-smile"></i> Das war's für heute — mehr Sidequests kommen morgen.`;
      list.appendChild(done);
      return;
    }
    newItems.forEach((item) => list.appendChild(renderFeedItem(item)));
    appendFeedEnd(list, allItems.length);
  });
}

function renderFeedItem(item) {
  const el = document.createElement("div");
  if (item.kind === "quest") {
    const q = item.data;
    const r = RARITY[q.rarity];
    el.className = "post quest";
    el.style.background = r.color;
    const liked = state.likes.includes(q.id);
    const tMin = xpToTokens(r.xp[0]), tMax = xpToTokens(r.xp[1]);
    const tokenLabel = tMin === tMax ? `${tMin}` : `${tMin}–${tMax}`;
    el.innerHTML = `
      <div class="tag"><i class="ti ti-bolt"></i>${r.label} Sidequest</div>
      <p class="qtitle ${fontClassFor(q.id)}">${q.name}</p>
      <p class="qmeta"><i class="ti ti-coin"></i> ${tokenLabel} Tokens · ${CATEGORIES[q.category].label} · ca. ${q.durationMin} Min</p>
      <button class="do-btn" style="color:${r.text}">Jetzt machen</button>
      <div class="quest-actions">
        <i class="ti ti-heart icon-btn ${liked ? "liked" : ""}" style="color:#fff; ${liked ? "color:#fff;" : ""}" data-like="${q.id}"></i>
        <i class="ti ti-send icon-btn" style="color:#fff" data-invite="${q.id}"></i>
        <span class="invite-label">Freund*in einladen mitzumachen</span>
      </div>
    `;
    el.querySelector(".do-btn").addEventListener("click", () => completeQuest(q));
    el.querySelector("[data-like]").addEventListener("click", (e) => toggleLike(q.id, e.target));
    el.querySelector("[data-invite]").addEventListener("click", () => inviteViaSms(q));
  } else {
    const c = item.data;
    el.className = "post";
    const liked = state.likes.includes(c.id);
    const bg = c.image ? `background-image:url('${c.image}')` : `background:${CATEGORIES[c.category] ? CATEGORIES[c.category].color : "#7F77DD"}`;
    const isVideo = c.type === "video";
    const tagLabel = { video: "Video", recipe: "Rezept", fact: "Wissen", quote: "Spruch", tip: "Tipp" }[c.type] || "Wissen";
    el.innerHTML = `
      <div class="post-media" style="${bg}">
        <div class="scrim"></div>
        <div class="header-row">
          <div class="post-avatar"><i class="ti ${CATEGORIES[c.category] ? CATEGORIES[c.category].icon : "ti-star"}" style="color:${CATEGORIES[c.category] ? CATEGORIES[c.category].color : "#7F77DD"}"></i></div>
          <span class="uname">${CATEGORIES[c.category] ? CATEGORIES[c.category].label : "Ember"}</span>
          <span class="post-tag">${tagLabel}</span>
        </div>
        ${isVideo ? `<button class="play-btn" data-play="${c.id}"><i class="ti ti-player-play" style="font-size:26px"></i></button>` : ""}
        <p class="title-overlay ${c.type === "quote" || c.type === "tip" ? "tf-caveat" : fontClassFor(c.id)}">${c.type === "quote" ? `„${c.title}“` : c.title}</p>
      </div>
      <div class="post-actions">
        <i class="ti ti-heart icon-btn ${liked ? "liked" : ""}" data-like="${c.id}"></i>
        <i class="ti ti-bookmark icon-btn" style="margin-left:auto"></i>
      </div>
      <div class="post-caption"><span class="sub">${c.type === "video" ? "Tippen zum Abspielen" : "0 Tokens · frei zum Genießen"}</span></div>
    `;
    el.querySelector("[data-like]").addEventListener("click", (e) => toggleLike(c.id, e.target));
    if (isVideo) el.querySelector("[data-play]").addEventListener("click", () => playVideoInline(el, c));
  }
  return el;
}

function playVideoInline(el, c) {
  const media = el.querySelector(".post-media");
  if (!c.youtubeId) { alert("Noch keine Video-ID hinterlegt. In den Einstellungen unter Content-Pins ergänzen."); return; }
  media.innerHTML = `<iframe width="100%" height="100%" style="position:absolute; inset:0; border:0;" src="https://www.youtube-nocookie.com/embed/${c.youtubeId}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
}

function toggleLike(id, target) {
  const idx = state.likes.indexOf(id);
  if (idx >= 0) { state.likes.splice(idx, 1); target.classList.remove("liked"); }
  else { state.likes.push(id); target.classList.add("liked"); }
  persist();
}

function inviteViaSms(quest) {
  const text = encodeURIComponent(`Ich mach gerade "${quest.name}" (Sidequest, ${quest.durationMin} Min) – machst du mit?`);
  window.location.href = `sms:?&body=${text}`;
}

// ---------- Collection view ----------

function renderCollectionView() {
  const v = document.getElementById("view-slot");
  v.className = "view";
  const entries = Object.entries(state.collection);
  v.innerHTML = `<h1>Deine Sammlung</h1>` + (entries.length === 0
    ? `<p class="small-note">Noch keine Quests gesammelt. Erledige deine erste Sidequest im Feed.</p>`
    : `<div class="collection-grid">${entries.map(([id, c]) => {
        const q = QUEST_LIBRARY.find((x) => x.id === id);
        if (!q) return "";
        const r = RARITY[q.rarity];
        return `<div class="collection-card" style="background:${r.color}">
          <div class="cname ${fontClassFor(q.id)}">${q.name}</div>
          <div class="cmeta">${r.label} · ${c.completions}× erledigt<br>zuletzt ${new Date(c.lastAt).toLocaleDateString("de-DE")}</div>
        </div>`;
      }).join("")}</div>`
  );
}

// ---------- Stats view ----------

function renderStatsView() {
  const v = document.getElementById("view-slot");
  v.className = "view";
  const cats = state.settings.activeCategories;
  const lvl = overallLevel();
  const xpInLevel = state.xp.overall % 100;
  v.innerHTML = `
    <h1>Dein Fortschritt</h1>
    <div class="card">
      <div class="row-between"><h3>Gesamtlevel ${lvl}</h3><span class="small-note">${state.xp.overall} XP</span></div>
      <div class="level-bar-track"><div class="level-bar-fill" style="width:${xpInLevel}%"></div></div>
    </div>
    <div class="card">
      <h3>Streak</h3>
      <p style="margin:0; font-size:28px; font-weight:600;"><i class="ti ti-flame" style="color:var(--warning)"></i> ${state.streak.count} Tage</p>
      <p class="small-note">Ein Tag Puffer ist eingebaut – ein verpasster Tag reißt den Streak nicht sofort ab.</p>
    </div>
    <div class="card">
      <h3>Lebensbereiche</h3>
      ${cats.map((c) => {
        const xp = state.xp.byCategory[c] || 0;
        return `<div class="category-level-row">
          <div class="cat-icon" style="background:${CATEGORIES[c].color}"><i class="ti ${CATEGORIES[c].icon}"></i></div>
          <span class="name">${CATEGORIES[c].label}</span>
          <span class="lvl">Level ${categoryLevel(c)} · ${xp} XP</span>
        </div>`;
      }).join("")}
    </div>
  `;
}

// ---------- Settings view ----------

function renderSettingsView() {
  const v = document.getElementById("view-slot");
  v.className = "view";
  const allCats = Object.keys(CATEGORIES);
  const standard = allCats.filter((c) => CATEGORIES[c].standard);
  const optional = allCats.filter((c) => !CATEGORIES[c].standard);

  v.innerHTML = `
    <h1>Einstellungen</h1>

    <div class="settings-group">
      <h3>Standort & Wetter</h3>
      <div class="text-input-row">
        <input type="text" id="loc-input" placeholder="z. B. Rottweil" value="${state.settings.locationName || ""}" />
      </div>
      <button class="btn-secondary btn-block" id="loc-save-btn">Standort speichern & Wetter holen</button>
      <p class="small-note" id="loc-status" style="margin-top:8px;">${state.settings.lat ? `Gespeichert: ${state.settings.locationName} · Wetter heute: ${state.weather.date === todayKey() ? state.weather.condition : "noch nicht geladen"}` : "Noch kein Standort hinterlegt. Wetter-Sidequests werden ohne Standort nicht gefiltert."}</p>
    </div>

    <div class="settings-group">
      <h3>Status</h3>
      <p class="small-note" style="margin-bottom:10px;">Steuert live, welche Sidequests im Feed erscheinen.</p>
      <div class="status-switcher" id="settings-status-switcher">
        ${[["home","Zuhause","ti-home"],["uni","Uni","ti-school"],["arbeit","Arbeit","ti-briefcase"],["unterwegs","Unterwegs","ti-walk"],["social","Social Media","ti-device-mobile"]].map(([id,l,ic]) =>
          `<button class="status-option ${state.settings.status===id?"active":""}" data-status="${id}"><i class="ti ${ic}"></i>${l}</button>`).join("")}
      </div>
    </div>

    <div class="settings-group">
      <h3>Bereiche</h3>
      ${standard.map((c) => toggleRowHtml(c)).join("")}
    </div>

    <div class="settings-group">
      <h3>Weitere Bereiche (optional)</h3>
      ${optional.map((c) => toggleRowHtml(c)).join("")}
    </div>

    <div class="settings-group">
      <h3>Content-Pins</h3>
      <p class="small-note" style="margin-bottom:10px;">Deine eigene Kuration – kein Algorithmus. YouTube-Video-ID, Rezept oder Fun Fact.</p>
      <div id="pins-list"></div>
      <select id="pin-type" style="margin-bottom:8px;">
        <option value="video">Video (YouTube)</option>
        <option value="recipe">Rezept</option>
        <option value="fact">Wissenswertes</option>
      </select>
      <select id="pin-cat" style="margin-bottom:8px;">
        ${allCats.map((c) => `<option value="${c}">${CATEGORIES[c].label}</option>`).join("")}
      </select>
      <div class="text-input-row"><input type="text" id="pin-title" placeholder="Titel" /></div>
      <div class="text-input-row"><input type="text" id="pin-yt" placeholder="YouTube-Video-ID (nur bei Video)" /></div>
      <button class="btn-secondary btn-block" id="pin-add-btn">Pin hinzufügen</button>
    </div>

    <div class="settings-group">
      <h3>DopaminDrive</h3>
      <p class="small-note" style="margin-bottom:10px;">Ember nutzt denselben Speicher-Schlüssel wie DopaminDrive (<code>dd2</code>). Sobald Ember z. B. ebenfalls über GitHub Pages unter <code>blueprintatelier.github.io/ember</code> läuft, teilen sich beide Apps automatisch denselben Token-Topf – kein Import/Export mehr nötig. Bis dahin (unterschiedliche Adresse/Ordner): Datei-Brücke unten.</p>
      <button class="btn-secondary btn-block" id="dd-export-btn" style="margin-bottom:8px;">Für DopaminDrive exportieren</button>
      <input type="file" id="dd-import-file" accept="application/json" class="hidden" />
      <button class="btn-secondary btn-block" id="dd-import-btn">Aus DopaminDrive importieren</button>
    </div>
  `;

  document.getElementById("loc-save-btn").addEventListener("click", saveLocationAndFetchWeather);
  document.querySelectorAll("#settings-status-switcher [data-status]").forEach((b) => b.addEventListener("click", () => {
    state.settings.status = b.dataset.status; persist();
    document.querySelectorAll("#settings-status-switcher [data-status]").forEach((x) => x.classList.toggle("active", x === b));
    renderTopbar();
  }));
  allCats.forEach((c) => {
    const el = document.getElementById(`cat-toggle-${c}`);
    if (el) el.addEventListener("change", () => {
      const set = new Set(state.settings.activeCategories);
      if (el.checked) set.add(c); else set.delete(c);
      state.settings.activeCategories = [...set];
      state.dailyDraw.date = ""; // Bereiche geändert: heutige Ziehung neu erstellen
      persist();
    });
  });
  renderPinsList();
  document.getElementById("pin-add-btn").addEventListener("click", addContentPin);
  document.getElementById("dd-export-btn").addEventListener("click", exportForDD);
  document.getElementById("dd-import-btn").addEventListener("click", () => document.getElementById("dd-import-file").click());
  document.getElementById("dd-import-file").addEventListener("change", importFromDDFile);
}

function toggleRowHtml(c) {
  const checked = state.settings.activeCategories.includes(c);
  return `<div class="toggle-row">
    <span><i class="ti ${CATEGORIES[c].icon}" style="color:${CATEGORIES[c].color}; margin-right:8px;"></i>${CATEGORIES[c].label}</span>
    <label class="switch"><input type="checkbox" id="cat-toggle-${c}" ${checked ? "checked" : ""}><span class="track"><span class="thumb"></span></span></label>
  </div>`;
}

function renderPinsList() {
  const el = document.getElementById("pins-list");
  el.innerHTML = state.contentPins.map((p, i) => `
    <div class="toggle-row"><span>${p.title || "(ohne Titel)"} <span class="small-note">· ${p.type}</span></span>
    <button class="link-btn" data-del="${i}">Entfernen</button></div>
  `).join("");
  el.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
    state.contentPins.splice(parseInt(b.dataset.del, 10), 1);
    persist(); renderPinsList();
  }));
}

function addContentPin() {
  const type = document.getElementById("pin-type").value;
  const category = document.getElementById("pin-cat").value;
  const title = document.getElementById("pin-title").value.trim();
  const yt = document.getElementById("pin-yt").value.trim();
  if (!title) return;
  state.contentPins.push({ id: "cp" + Date.now(), type, category, title, youtubeId: yt, image: "" });
  persist();
  document.getElementById("pin-title").value = "";
  document.getElementById("pin-yt").value = "";
  renderPinsList();
}

function exportForDD() {
  const data = exportDDJson();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `DopaminDrive_von_Ember_${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importFromDDFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const json = JSON.parse(reader.result);
      importDDJson(json);
      state.ddImportedAt = new Date().toISOString();
      persist();
      renderTopbar();
      alert("Import erfolgreich. Tokens sind jetzt synchron.");
    } catch (err) {
      alert("Die Datei konnte nicht gelesen werden.");
    }
  };
  reader.readAsText(file);
}

// ---------- Weather (Open-Meteo, kein API-Key) ----------

function mapWeatherCode(code) {
  if ([0, 1].includes(code)) return "sunny";
  if ([2, 3, 45, 48].includes(code)) return "cloudy";
  return "rainy";
}

async function saveLocationAndFetchWeather() {
  const name = document.getElementById("loc-input").value.trim();
  if (!name) return;
  const statusEl = document.getElementById("loc-status");
  statusEl.textContent = "Suche Standort…";
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=de&format=json`);
    const geo = await geoRes.json();
    if (!geo.results || !geo.results.length) { statusEl.textContent = "Ort nicht gefunden."; return; }
    const { latitude, longitude, name: foundName } = geo.results[0];
    state.settings.locationName = foundName;
    state.settings.lat = latitude;
    state.settings.lon = longitude;
    persist();
    await fetchWeather();
    statusEl.textContent = `Gespeichert: ${foundName} · Wetter heute: ${state.weather.condition}`;
  } catch (err) {
    statusEl.textContent = "Standort/Wetter gerade nicht erreichbar (offline?).";
  }
}

async function fetchWeather() {
  if (!state.settings.lat) return;
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${state.settings.lat}&longitude=${state.settings.lon}&current_weather=true&timezone=auto`);
    const json = await res.json();
    const code = json.current_weather ? json.current_weather.weathercode : 0;
    state.weather = { date: todayKey(), condition: mapWeatherCode(code) };
    persist();
  } catch (err) { /* offline: Wetter-Filter bleibt einfach neutral */ }
}

function maybeFetchWeather() {
  if (state.settings.lat && state.weather.date !== todayKey()) fetchWeather().then(() => currentView === "feed" && renderFeedView());
}

// ---------- Init ----------

function init() {
  renderShell();
  renderTopbar();
  switchView("feed");
  maybeFetchWeather();
  if (state.checkin.date !== todayKey()) {
    setTimeout(openCheckinSheet, 400);
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
}

document.addEventListener("DOMContentLoaded", init);
