/* Ember – Persistenz. Alles in localStorage, alle Zugriffe laufen über dieses Modul,
   damit ein späterer Umstieg auf ein Backend nur hier passiert, nicht überall im Code. */

const EMBER_KEY = "ember_state_v1";
// Exakt DopaminDrives eigener localStorage-Key (siehe DopaminDrive/index.html, var KEY='dd2').
// Läuft heute noch als eigener Ledger, weil Ember eine andere Origin hat als DopaminDrive.
// Sobald Ember ebenfalls unter blueprintatelier.github.io läuft (z. B. als eigenes Pages-Repo
// .../ember/), teilen sich beide Apps automatisch denselben localStorage – ohne Import/Export.
const DD_BRIDGE_KEY = "dd2";

function todayStr() {
  return new Date().toDateString();
}

function defaultState() {
  return {
    settings: {
      locationName: "",
      lat: null,
      lon: null,
      activeCategories: Object.keys(CATEGORIES).filter((k) => CATEGORIES[k].standard),
      status: "home", // home | uni | arbeit | unterwegs | social
    },
    checkin: { date: "", energy: "", timeBudget: "", mood: "" },
    weather: { date: "", condition: "" }, // condition: sunny | cloudy | rainy
    xp: { overall: 0, byCategory: {} },
    likes: [], // quest ids
    collection: {}, // questId -> {completions, firstAt, lastAt, bestStreak}
    dailyDraw: { date: "", questIds: [] },
    streak: { count: 0, lastCompletionDate: "", graceUsed: false },
    superhuman: { chain: 0, activeUntil: 0, lastActionAt: 0 },
    contentPins: null, // null = use defaults on first load
    ddImportedAt: null,
    dailyCompletionCounts: {}, // dateString -> count
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(EMBER_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
  } catch (e) {
    return defaultState();
  }
}

function saveState(state) {
  localStorage.setItem(EMBER_KEY, JSON.stringify(state));
}

function loadDDBridge() {
  try {
    const raw = localStorage.getItem(DD_BRIDGE_KEY);
    if (!raw) return { tokens: 0, streak: 0, lastDay: "", history: [], tasks: [] };
    return JSON.parse(raw);
  } catch (e) {
    return { tokens: 0, streak: 0, lastDay: "", history: [], tasks: [] };
  }
}

function saveDDBridge(dd) {
  localStorage.setItem(DD_BRIDGE_KEY, JSON.stringify(dd));
}

function addTokensToDD(amount, questName, category, durationMin) {
  const dd = loadDDBridge();
  dd.tokens = (dd.tokens || 0) + amount;
  dd.lastDay = todayStr();
  dd.history = dd.history || [];
  // type:'task' + completedTs (numerisch) sind Pflicht, damit DopaminDrives eigene
  // calcStreak()/Statistik diesen Eintrag mitzählt (siehe DopaminDrive/index.html:702-707).
  dd.history.unshift({
    id: "h" + Date.now(),
    name: questName,
    icon: "ti-bolt",
    tokens: amount,
    diff: "easy",
    energyEst: "low",
    energyR: "low",
    timeMin: durationMin || 2,
    mood: "",
    helped: "",
    procradays: 0,
    prio: "low",
    note: "via Ember Sidequest (" + category + ")",
    goalId: "",
    completedAt: new Date().toLocaleString("de-DE"),
    completedTs: Date.now(),
    type: "task",
  });
  saveDDBridge(dd);
  return dd;
}

function importDDJson(jsonObj) {
  saveDDBridge(jsonObj);
}

function exportDDJson() {
  return loadDDBridge();
}

if (typeof module !== "undefined") {
  module.exports = { loadState, saveState, loadDDBridge, saveDDBridge, addTokensToDD, importDDJson, exportDDJson, todayStr };
}
