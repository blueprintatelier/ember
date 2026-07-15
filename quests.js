/* Ember – Quest-Bibliothek und Metadaten (Kategorien, Rarity, Eligibility) */

const RARITY = {
  common: { label: "Common", color: "#888780", bg: "#F1EFE8", text: "#444441", xp: [3, 8], weight: 0 },
  uncommon: { label: "Uncommon", color: "#639922", bg: "#EAF3DE", text: "#3B6D11", xp: [10, 20], weight: 0 },
  rare: { label: "Rare", color: "#378ADD", bg: "#E6F1FB", text: "#0C447C", xp: [25, 45], weight: 0 },
  epic: { label: "Epic", color: "#7F77DD", bg: "#EEEDFE", text: "#3C3489", xp: [60, 90], weight: 0 },
  legendary: { label: "Legendary", color: "#BA7517", bg: "#FAEEDA", text: "#854F0B", xp: [120, 180], weight: 0 },
  mythic: { label: "Mythic", color: "#E24B4A", bg: "#FCEBEB", text: "#A32D2D", xp: [250, 400], weight: 0 },
  event: { label: "Event", color: "#D4537E", bg: "#FBEAF0", text: "#993556", xp: [80, 140], weight: 0 },
};

const CATEGORIES = {
  haushalt: { label: "Haushalt", icon: "ti-home", color: "#D85A30", standard: true },
  ernaehrung: { label: "Ernährung", icon: "ti-tools-kitchen-2", color: "#D4537E", standard: true },
  sport: { label: "Sport & Bewegung", icon: "ti-run", color: "#1D9E75", standard: true },
  achtsamkeit: { label: "Achtsamkeit", icon: "ti-plant-2", color: "#5DCAA5", standard: true },
  wissen: { label: "Wissen", icon: "ti-bulb", color: "#378ADD", standard: true },
  bildung: { label: "Bildung", icon: "ti-book-2", color: "#0C447C", standard: true },
  natur: { label: "Natur", icon: "ti-leaf", color: "#639922", standard: true },
  kreativitaet: { label: "Kreativität", icon: "ti-palette", color: "#7F77DD", standard: true },
  finanzen: { label: "Finanzen", icon: "ti-coin", color: "#BA7517", standard: true },
  digital: { label: "Digital", icon: "ti-device-laptop", color: "#5F5E5A", standard: true },
  gesundheit: { label: "Gesundheit", icon: "ti-heart", color: "#E24B4A", standard: true },
  soziales: { label: "Soziales", icon: "ti-users", color: "#D4537E", standard: true },

  familie: { label: "Familie", icon: "ti-users-group", color: "#993C1D", standard: false },
  partnerschaft: { label: "Partnerschaft", icon: "ti-heart-handshake", color: "#993556", standard: false },
  haustier: { label: "Haustier", icon: "ti-paw", color: "#854F0B", standard: false },
  schule: { label: "Schule", icon: "ti-backpack", color: "#3C3489", standard: false },
  ausbildung: { label: "Ausbildung", icon: "ti-certificate", color: "#0F6E56", standard: false },
  studium: { label: "Studium", icon: "ti-school", color: "#185FA5", standard: false },
  beruf: { label: "Beruf", icon: "ti-briefcase", color: "#444441", standard: false },
  auto: { label: "Auto", icon: "ti-car", color: "#712B13", standard: false },
  garten: { label: "Garten", icon: "ti-flower", color: "#27500A", standard: false },
  reisen: { label: "Reisen", icon: "ti-map-2", color: "#0C447C", standard: false },
  gaming: { label: "Gaming", icon: "ti-device-gamepad-2", color: "#3C3489", standard: false },
  diy: { label: "DIY & Handwerk", icon: "ti-hammer", color: "#5F5E5A", standard: false },
  content: { label: "Content Creation", icon: "ti-camera", color: "#D4537E", standard: false },
  selbststaendigkeit: { label: "Selbstständigkeit", icon: "ti-building-store", color: "#854F0B", standard: false },
};

// timeOfDay: [] = jederzeit. energy: [] = jede Energie. location: [] = jeder Status.
// weather: [] = jedes Wetter. Werte location: home, uni, arbeit, unterwegs, social
const Q = (id, name, category, rarity, durationMin, opts = {}) => ({
  id, name, category, rarity, durationMin,
  timeOfDay: opts.timeOfDay || [],
  energy: opts.energy || [],
  location: opts.location || [],
  weather: opts.weather || [],
});

const QUEST_LIBRARY = [
  // ---- Haushalt ----
  Q("hh_bett", "Bett machen", "haushalt", "common", 2, { energy: ["low", "mid", "high"], location: ["home"] }),
  Q("hh_geschirr", "Geschirrspüler ausräumen", "haushalt", "common", 2, { location: ["home"] }),
  Q("hh_muell", "Müllbeutel wechseln", "haushalt", "common", 2, { location: ["home"] }),
  Q("hh_lueften", "Fenster öffnen und lüften", "haushalt", "common", 2, { location: ["home"] }),
  Q("hh_waesche_sort", "Wäsche sortieren", "haushalt", "uncommon", 2, { location: ["home"] }),
  Q("hh_10dinge", "10 Dinge wegräumen", "haushalt", "uncommon", 2, { location: ["home"] }),
  Q("hh_theke", "Küchentheke freiräumen", "haushalt", "uncommon", 2, { location: ["home"] }),
  Q("hh_schmutz", "Schmutzwäsche einsammeln", "haushalt", "common", 2, { location: ["home"] }),
  Q("hh_waschmaschine", "Waschmaschine starten", "haushalt", "uncommon", 5, { location: ["home"] }),
  Q("hh_bad_auf", "Badezimmer aufräumen", "haushalt", "uncommon", 5, { location: ["home"] }),
  Q("hh_schreibtisch", "Schreibtisch organisieren", "haushalt", "uncommon", 5, { location: ["home"] }),
  Q("hh_papierkram", "Papierkram sortieren", "haushalt", "rare", 5, { location: ["home"] }),
  Q("hh_mikro", "Mikrowelle reinigen", "haushalt", "uncommon", 5, { location: ["home"] }),
  Q("hh_bett_frisch", "Bett frisch aufschütteln", "haushalt", "common", 5, { location: ["home"] }),
  Q("hh_kueche_komplett", "Küche komplett aufräumen", "haushalt", "rare", 10, { location: ["home"] }),
  Q("hh_schublade", "Eine Schublade ausmisten", "haushalt", "rare", 10, { location: ["home"] }),
  Q("hh_kleidung_falten", "Kleidung falten", "haushalt", "uncommon", 10, { location: ["home"] }),
  Q("hh_bad_putzen", "Bad putzen", "haushalt", "rare", 10, { location: ["home"] }),
  Q("hh_kuehlschrank_ausw", "Kühlschrank auswischen", "haushalt", "rare", 10, { location: ["home"] }),
  Q("hh_schuhe_reinigen", "Schuhe reinigen", "haushalt", "uncommon", 10, { location: ["home"] }),
  Q("hh_zimmer_komplett", "Komplettes Zimmer aufräumen", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_schrank_aussort", "Kleiderschrank aussortieren", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_kueche_gruendlich", "Küche gründlich reinigen", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_waesche_voll", "Wäsche waschen und aufhängen", "haushalt", "rare", 30, { location: ["home"] }),
  Q("hh_vorraete", "Vorräte organisieren", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_wohnung_saugen", "Wohnung komplett saugen", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_bad_intensiv", "Badezimmer intensiv reinigen", "haushalt", "epic", 30, { location: ["home"] }),
  Q("hh_fenster_putzen", "Fenster putzen", "haushalt", "rare", 10, { location: ["home"], weather: ["sunny", "cloudy"] }),

  // ---- Putzen (in Haushalt integriert) ----
  Q("pz_spiegel", "Spiegel abwischen", "haushalt", "common", 2, { location: ["home"] }),
  Q("pz_waschbecken", "Waschbecken auswischen", "haushalt", "common", 2, { location: ["home"] }),
  Q("pz_tisch", "Tisch reinigen", "haushalt", "common", 2, { location: ["home"] }),
  Q("pz_tastatur", "Tastatur abstauben", "haushalt", "common", 2, { location: ["home", "uni", "arbeit"] }),
  Q("pz_mulleimer", "Mülleimer auswischen", "haushalt", "common", 2, { location: ["home"] }),
  Q("pz_schuhe_ordnen", "Schuhe ordentlich hinstellen", "haushalt", "common", 2, { location: ["home"] }),
  Q("pz_wohnzimmer_saugen", "Wohnzimmer saugen", "haushalt", "rare", 10, { location: ["home"] }),
  Q("pz_schraenke", "Schränke auswischen", "haushalt", "rare", 10, { location: ["home"] }),
  Q("pz_auto_innen", "Auto innen reinigen", "auto", "epic", 30, { location: ["home"] }),

  // ---- Ernährung ----
  Q("es_wasser", "Ein Glas Wasser trinken", "ernaehrung", "common", 2, { energy: ["low", "mid", "high"] }),
  Q("es_obst_waschen", "Obst waschen", "ernaehrung", "common", 2, { location: ["home"] }),
  Q("es_gemuese", "Gemüse schneiden", "ernaehrung", "uncommon", 2, { location: ["home"] }),
  Q("es_tee", "Tee aufsetzen", "ernaehrung", "common", 2, { location: ["home"] }),
  Q("es_snackbox", "Snackbox vorbereiten", "ernaehrung", "uncommon", 2, { location: ["home"] }),
  Q("es_shake", "Proteinshake mixen", "ernaehrung", "uncommon", 2, { location: ["home"] }),
  Q("es_ablauf", "Kühlschrank auf Ablaufdaten prüfen", "ernaehrung", "uncommon", 2, { location: ["home"] }),
  Q("es_gemuese_snack", "Gemüse snackfertig machen", "ernaehrung", "uncommon", 5, { location: ["home"] }),
  Q("es_oats", "Overnight Oats vorbereiten", "ernaehrung", "uncommon", 5, { location: ["home"], timeOfDay: ["evening", "night"] }),
  Q("es_salat", "Salat schneiden", "ernaehrung", "uncommon", 5, { location: ["home"] }),
  Q("es_gewuerz", "Gewürzregal sortieren", "ernaehrung", "uncommon", 5, { location: ["home"] }),
  Q("es_mahlzeit_planen", "Mahlzeit planen", "ernaehrung", "rare", 5, { location: ["home"] }),
  Q("es_fruehstueck", "Gesundes Frühstück kochen", "ernaehrung", "rare", 10, { location: ["home"], timeOfDay: ["morning"] }),
  Q("es_mealprep", "Meal Prep vorbereiten", "ernaehrung", "rare", 10, { location: ["home"] }),
  Q("es_smoothie", "Smoothie machen", "ernaehrung", "uncommon", 10, { location: ["home"] }),
  Q("es_pfanne", "Gemüsepfanne kochen", "ernaehrung", "rare", 10, { location: ["home"] }),
  Q("es_vorkochen", "Für zwei Tage vorkochen", "ernaehrung", "epic", 30, { location: ["home"] }),
  Q("es_rezept_neu", "Neues Rezept ausprobieren", "ernaehrung", "epic", 30, { location: ["home"] }),
  Q("es_brot", "Brot backen", "ernaehrung", "epic", 30, { location: ["home"] }),
  Q("es_mealprep_woche", "Meal Prep für die Woche", "ernaehrung", "epic", 30, { location: ["home"] }),

  // ---- Sport ----
  Q("sp_kniebeuge", "20 Kniebeugen", "sport", "uncommon", 2, { energy: ["mid", "high"] }),
  Q("sp_liegestuetz", "10 Liegestütze (oder an der Wand)", "sport", "uncommon", 2, { energy: ["mid", "high"] }),
  Q("sp_plank", "1 Minute Plank", "sport", "uncommon", 2, { energy: ["mid", "high"] }),
  Q("sp_dehnen", "30 Sekunden Dehnen", "sport", "common", 2, { energy: ["low", "mid", "high"] }),
  Q("sp_hampelmann", "2 Minuten Hampelmänner", "sport", "uncommon", 2, { energy: ["mid", "high"] }),
  Q("sp_wadenheben", "20 Wadenheben", "sport", "common", 2, { energy: ["low", "mid", "high"] }),
  Q("sp_treppe", "Treppe einmal hoch und runter", "sport", "common", 2, { energy: ["mid", "high"] }),
  Q("sp_mobility", "Mobility-Routine", "sport", "rare", 5, { energy: ["mid", "high"] }),
  Q("sp_500schritte", "500 Schritte laufen", "sport", "uncommon", 5, { energy: ["low", "mid", "high"], location: ["home", "unterwegs"] }),
  Q("sp_treppen_challenge", "Treppen-Challenge", "sport", "rare", 5, { energy: ["mid", "high"] }),
  Q("sp_yoga5", "5-Minuten-Yoga", "sport", "rare", 5, { energy: ["low", "mid"] }),
  Q("sp_bauch", "Bauchmuskel-Zirkel", "sport", "rare", 5, { energy: ["mid", "high"] }),
  Q("sp_hiit", "HIIT-Einheit", "sport", "rare", 10, { energy: ["high"] }),
  Q("sp_joggen", "Joggen", "sport", "rare", 10, { energy: ["high"], weather: ["sunny", "cloudy"] }),
  Q("sp_kraft", "Krafttraining", "sport", "rare", 10, { energy: ["mid", "high"] }),
  Q("sp_dehnroutine", "Dehnroutine", "sport", "uncommon", 10, { energy: ["low", "mid"] }),
  Q("sp_fahrrad", "Fahrrad fahren", "sport", "rare", 10, { energy: ["mid", "high"], weather: ["sunny", "cloudy"] }),
  Q("sp_gym", "Gym-Training", "sport", "epic", 30, { energy: ["high"], location: ["unterwegs"] }),
  Q("sp_fahrradtour", "Fahrradtour", "sport", "epic", 30, { energy: ["high"], weather: ["sunny", "cloudy"] }),
  Q("sp_schwimmen", "Schwimmen", "sport", "epic", 30, { energy: ["mid", "high"] }),
  Q("sp_ganzkoerper", "Ganzkörpertraining", "sport", "epic", 30, { energy: ["high"] }),
  Q("sp_yoga30", "30-Minuten-Yoga", "sport", "epic", 30, { energy: ["low", "mid"] }),

  // ---- Achtsamkeit ----
  Q("ac_atmen", "2 Minuten bewusst atmen", "achtsamkeit", "common", 2, { energy: ["low", "mid", "high"] }),
  Q("ac_augen", "Augen schließen und entspannen", "achtsamkeit", "common", 2),
  Q("ac_dankbar3", "Dankbarkeit für 3 Dinge", "achtsamkeit", "uncommon", 2),
  Q("ac_schultern", "Schultern lockern", "achtsamkeit", "common", 2),
  Q("ac_nichtstun", "2 Minuten nichts tun", "achtsamkeit", "common", 2, { location: ["social"] }),
  Q("ac_bodyscan", "Body Scan", "achtsamkeit", "rare", 5),
  Q("ac_atemmed", "Atemmeditation", "achtsamkeit", "rare", 5),
  Q("ac_journal5", "Journal schreiben", "achtsamkeit", "uncommon", 5, { timeOfDay: ["evening", "night"] }),
  Q("ac_affirm", "Positive Affirmationen", "achtsamkeit", "uncommon", 5),
  Q("ac_gefuehrt", "Geführte Meditation", "achtsamkeit", "rare", 10),
  Q("ac_dankbartageb", "Dankbarkeitstagebuch", "achtsamkeit", "rare", 10, { timeOfDay: ["evening", "night"] }),
  Q("ac_atemtraining", "Atemtraining", "achtsamkeit", "uncommon", 10),
  Q("ac_visualisierung", "Visualisierung", "achtsamkeit", "rare", 10),
  Q("ac_lang", "Lange Meditation", "achtsamkeit", "epic", 30),
  Q("ac_digitaldetox", "Digital Detox", "achtsamkeit", "epic", 30),
  Q("ac_journaling_session", "Journaling-Session", "achtsamkeit", "epic", 30, { timeOfDay: ["evening", "night"] }),

  // ---- Wissen ----
  Q("wi_wiki", "Einen Wikipedia-Artikel lesen", "wissen", "common", 2),
  Q("wi_wort", "Ein neues Wort lernen", "wissen", "common", 2),
  Q("wi_hauptstadt", "Eine Hauptstadt merken", "wissen", "common", 2),
  Q("wi_funfact", "Einen Fun Fact notieren", "wissen", "common", 2),
  Q("wi_sprache5", "Eine Fremdsprache 5 Wörter üben", "wissen", "uncommon", 2),
  Q("wi_ted", "TED-Talk-Ausschnitt ansehen", "wissen", "rare", 5),
  Q("wi_karteikarten5", "5 Karteikarten lernen", "wissen", "uncommon", 5),
  Q("wi_fachvideo", "Kurzes Fachvideo schauen", "wissen", "uncommon", 5),
  Q("wi_begriff", "Einen Begriff recherchieren", "wissen", "common", 5),
  Q("wi_kapitel", "Kapitel lesen", "wissen", "rare", 10),
  Q("wi_onlinekurs", "Onlinekurs-Einheit", "wissen", "rare", 10),
  Q("wi_doku_kurz", "Dokumentation ansehen", "wissen", "rare", 10),
  Q("wi_karteikarten_wdh", "Lernkarten wiederholen", "wissen", "uncommon", 10),
  Q("wi_notizen", "Notizen zusammenfassen", "wissen", "rare", 10),
  Q("wi_fachbuch", "Fachbuch lesen", "wissen", "epic", 30),
  Q("wi_vorlesung_online", "Online-Vorlesung", "wissen", "epic", 30),
  Q("wi_sprache_lernen", "Sprache lernen", "wissen", "epic", 30),
  Q("wi_doku_lang", "Dokumentation ansehen (lang)", "wissen", "epic", 30),
  Q("wi_lernzusammenfassung", "Lernzusammenfassung schreiben", "wissen", "epic", 30),

  // ---- Bildung / Studium (optional) ----
  Q("st_vorlesung_nach", "Vorlesung nachbereiten", "studium", "rare", 10, { location: ["uni", "home"] }),
  Q("st_karteikarten", "Karteikarten erstellen", "studium", "uncommon", 5, { location: ["uni", "home"] }),
  Q("st_pomodoro", "Pomodoro absolvieren", "studium", "rare", 30, { location: ["uni", "home"], energy: ["mid", "high"] }),
  Q("st_lernplan", "Lernplan erstellen", "studium", "epic", 30, { location: ["uni", "home"] }),
  Q("st_handy_weg", "Handy 2 Stunden weglegen", "studium", "legendary", 30, { location: ["uni", "home"] }),
  Q("st_klausur", "Alte Klausur bearbeiten", "studium", "epic", 30, { location: ["uni", "home"] }),
  Q("st_zusammenfassung", "Zusammenfassung schreiben", "studium", "rare", 10, { location: ["uni", "home"] }),
  Q("st_hausarbeit", "10 Minuten an der Hausarbeit schreiben", "studium", "rare", 10, { location: ["uni", "home"] }),

  // ---- Natur ----
  Q("na_balkon", "Kurz auf den Balkon", "natur", "common", 2, { location: ["home"] }),
  Q("na_giessen", "Eine Pflanze gießen", "natur", "common", 2, { location: ["home"] }),
  Q("na_vogel", "Vogel beobachten", "natur", "common", 2),
  Q("na_luft", "Frische Luft schnappen", "natur", "common", 2, { location: ["home", "unterwegs"] }),
  Q("na_himmel", "Himmel ansehen", "natur", "common", 2),
  Q("na_gieskanne_5", "Pflanzen gießen (mehrere)", "natur", "uncommon", 5, { location: ["home"] }),
  Q("na_garten_kontrolle", "Garten kontrollieren", "garten", "uncommon", 5, { location: ["home"], weather: ["sunny", "cloudy"] }),
  Q("na_spaziergang5", "5-Minuten-Spaziergang", "natur", "uncommon", 5, { weather: ["sunny", "cloudy"] }),
  Q("na_blume_foto", "Blume fotografieren", "natur", "uncommon", 5, { weather: ["sunny", "cloudy"] }),
  Q("na_insekten", "Insekten beobachten", "natur", "uncommon", 5, { weather: ["sunny"] }),
  Q("na_parkrunde", "Parkrunde", "natur", "rare", 10, { weather: ["sunny", "cloudy"] }),
  Q("na_umtopfen", "Pflanzen umtopfen", "natur", "rare", 10, { location: ["home"] }),
  Q("na_kraeuter", "Kräuter ernten", "garten", "rare", 10, { location: ["home"] }),
  Q("na_naturfotos", "Naturfotos machen", "natur", "rare", 10, { weather: ["sunny", "cloudy"] }),
  Q("na_wald", "Waldspaziergang", "natur", "epic", 30, { weather: ["sunny", "cloudy", "rainy"] }),
  Q("na_picknick", "Picknick", "natur", "epic", 30, { weather: ["sunny"] }),
  Q("na_sonnenuntergang", "Sonnenuntergang ansehen", "natur", "legendary", 30, { timeOfDay: ["evening"], weather: ["sunny", "cloudy"] }),
  Q("na_pflanzenpflege", "Pflanzenpflege", "natur", "epic", 30, { location: ["home"] }),
  Q("na_vogelstimmen", "Vogelstimmen bestimmen", "natur", "epic", 30),

  // ---- Kreativität ----
  Q("kr_skizze", "Eine Skizze zeichnen", "kreativitaet", "uncommon", 2),
  Q("kr_5fotos", "5 Fotos machen", "kreativitaet", "common", 2),
  Q("kr_instrument", "Instrument stimmen", "kreativitaet", "common", 2),
  Q("kr_10zeilen", "10 Zeilen schreiben", "kreativitaet", "uncommon", 2),
  Q("kr_idee", "Idee notieren", "kreativitaet", "common", 2),
  Q("kr_origami", "Origami falten", "kreativitaet", "uncommon", 5),
  Q("kr_sudoku", "Sudoku lösen", "kreativitaet", "uncommon", 5),
  Q("kr_gitarre", "Gitarre spielen", "kreativitaet", "uncommon", 5),
  Q("kr_foto_gehen", "Kurz fotografieren gehen", "kreativitaet", "uncommon", 5),
  Q("kr_malen5", "5 Minuten malen", "kreativitaet", "uncommon", 5),
  Q("kr_bild_malen", "Bild malen", "kreativitaet", "rare", 10),
  Q("kr_musik", "Musik produzieren", "kreativitaet", "rare", 10),
  Q("kr_kurzgeschichte", "Kurzgeschichte schreiben", "kreativitaet", "rare", 10),
  Q("kr_puzzle", "Puzzle", "kreativitaet", "uncommon", 10),
  Q("kr_bastelprojekt", "Bastelprojekt beginnen", "kreativitaet", "rare", 10),
  Q("kr_modell", "Modell bauen", "kreativitaet", "epic", 30, { location: ["home"] }),
  Q("kr_naehen", "Nähen", "kreativitaet", "epic", 30, { location: ["home"] }),
  Q("kr_zeichnung_fertig", "Zeichnung fertigstellen", "kreativitaet", "epic", 30),
  Q("kr_blogpost", "Blogbeitrag schreiben", "kreativitaet", "epic", 30),

  // ---- Finanzen ----
  Q("fi_kontostand", "Kontostand prüfen", "finanzen", "common", 2),
  Q("fi_5euro", "5 € sparen", "finanzen", "uncommon", 2),
  Q("fi_rechnung", "Rechnung ablegen", "finanzen", "common", 2),
  Q("fi_budget", "Budget aktualisieren", "finanzen", "rare", 5),
  Q("fi_vertrag", "Einen unnötigen Vertrag überprüfen", "finanzen", "rare", 10),

  // ---- Digital ----
  Q("di_desktop", "Desktop aufräumen", "digital", "uncommon", 2),
  Q("di_downloads", "Downloads-Ordner leeren", "digital", "uncommon", 2),
  Q("di_fotos_sort", "Fotos sortieren", "digital", "uncommon", 5),
  Q("di_passwoerter", "Passwörter aktualisieren", "digital", "rare", 5),
  Q("di_mails_null", "E-Mails auf 0 bringen", "digital", "epic", 10),
  Q("di_backup", "Backup erstellen", "digital", "rare", 10),

  // ---- Gesundheit ----
  Q("ge_medikament", "Medikamente/Vitamine nehmen", "gesundheit", "common", 2),
  Q("ge_hygiene", "Kurze Körperpflege-Routine", "gesundheit", "common", 2),
  Q("ge_haltung", "Haltung korrigieren, kurz strecken", "gesundheit", "common", 2),
  Q("ge_arzttermin", "Arzttermin vereinbaren", "gesundheit", "rare", 5),
  Q("ge_vorsorge", "Vorsorgetermin recherchieren", "gesundheit", "rare", 10),

  // ---- Soziales ----
  Q("so_kompliment", "Jemandem ein Kompliment machen", "soziales", "uncommon", 2),
  Q("so_melden", "Einer Person schreiben, bei der du dich lange nicht gemeldet hast", "soziales", "rare", 2),
  Q("so_helfen", "Jemandem helfen", "soziales", "rare", 5),
  Q("so_dank", "Eine Dankesnachricht senden", "soziales", "uncommon", 2),

  // ---- Persönlich / Bonus ----
  Q("pe_stolz", "10 Dinge aufschreiben, auf die du stolz bist", "achtsamkeit", "rare", 5),
  Q("pe_visionboard", "Vision Board ergänzen", "kreativitaet", "epic", 10),
  Q("pe_zielmorgen", "Ziel für morgen definieren", "achtsamkeit", "uncommon", 2, { timeOfDay: ["evening", "night"] }),
  Q("pe_umformulieren", "Einen schlechten Gedanken bewusst umformulieren", "achtsamkeit", "rare", 2),

  // ---- Haustier (optional) ----
  Q("ht_wasser", "Wasser wechseln", "haustier", "common", 2),
  Q("ht_spielen", "Kurz spielen", "haustier", "uncommon", 2),
  Q("ht_buersten", "Bürsten", "haustier", "uncommon", 2),
  Q("ht_suchspiel", "Leckerli-Suchspiel", "haustier", "uncommon", 5),
  Q("ht_kuscheln", "Kuscheln", "haustier", "common", 2),
  Q("ht_fellpflege", "Ausführliche Fellpflege", "haustier", "rare", 10),
  Q("ht_kratzbaum", "Kratzbaum reinigen", "haustier", "uncommon", 5),
  Q("ht_tricks", "Neue Tricks üben", "haustier", "rare", 5),
  Q("ht_tierarztunterlagen", "Tierarztunterlagen sortieren", "haustier", "epic", 30),

  // ---- Beruf (optional) ----
  Q("be_mails", "Wichtigste Mails beantworten", "beruf", "rare", 10, { location: ["arbeit", "home"] }),
  Q("be_networking", "Eine Networking-Nachricht schreiben", "beruf", "rare", 5, { location: ["arbeit", "home"] }),
  Q("be_weiterbildung", "Kurze Weiterbildungseinheit", "beruf", "epic", 30, { location: ["arbeit", "home"] }),

  // ---- Auto (optional) ----
  Q("au_tanken", "Tanken", "auto", "uncommon", 10, { location: ["unterwegs"] }),
  Q("au_reifendruck", "Reifendruck prüfen", "auto", "uncommon", 5, { location: ["unterwegs", "home"] }),
  Q("au_waschen", "Auto waschen", "auto", "epic", 30, { location: ["home"], weather: ["sunny", "cloudy"] }),

  // ---- Content Creation (optional) ----
  Q("co_idee", "Content-Idee notieren", "content", "common", 2),
  Q("co_clip", "Kurzen Clip schneiden", "content", "rare", 10),
  Q("co_posten", "Einen Post vorbereiten", "content", "rare", 10),

  // ---- Reisen (optional) ----
  Q("re_packliste", "Packliste beginnen", "reisen", "uncommon", 5),
  Q("re_recherche", "Reiseziel recherchieren", "reisen", "rare", 10),

  // ---- Mythic / Legendary / Event (bereichsübergreifend, selten) ----
  Q("my_ehrenamt", "Ehrenamtliche Aktion machen", "soziales", "mythic", 30),
  Q("my_waldwanderung", "Längere Waldwanderung", "natur", "mythic", 30, { weather: ["sunny", "cloudy"] }),
  Q("le_digitaldetox_tag", "Ganzen Nachmittag Digital Detox", "achtsamkeit", "legendary", 30),
  Q("le_grosseputz", "Frühjahrsputz-Aktion", "haushalt", "legendary", 30),
];

// Content-Pins: von dir kuratiert (kein Algorithmus). type: 'video' | 'recipe' | 'fact'
// Für Videos: youtubeId ODER url (vimeo etc.) – Wiedergabe erst nach Tippen (kein Autoplay).
const DEFAULT_CONTENT_PINS = [
  { id: "c1", type: "fact", category: "gesundheit", title: "Ein Glas Wasser am Morgen weckt den Körper schneller als Kaffee.", image: "" },
  { id: "c2", type: "recipe", category: "ernaehrung", title: "One-Pot Linsen-Curry — ein Topf, zehn Minuten, satt und glücklich.", image: "" },
  { id: "c3", type: "video", category: "sport", title: "5-Minuten Morgen-Stretch", youtubeId: "", image: "" },
  { id: "c4", type: "fact", category: "achtsamkeit", title: "Drei bewusste Atemzüge senken nachweislich den Puls.", image: "" },
];

// Eingebaute Sprüche & Tipps – laufen nie leer, unabhängig davon, wie viele eigene
// Content-Pins du schon angelegt hast. type: 'quote' (Spruch) | 'tip' (Tipp)
const QUOTE_LIBRARY = [
  { id: "q1", type: "quote", category: "achtsamkeit", title: "Du musst nicht fertig sein, du musst nur anfangen." },
  { id: "q2", type: "quote", category: "achtsamkeit", title: "Ein kleiner Schritt zählt genauso wie ein großer — er ist nur leichter zu machen." },
  { id: "q3", type: "tip", category: "haushalt", title: "Tipp: Stell einen Timer auf 2 Minuten. Alles, was länger dauert, zählt als Erfolg." },
  { id: "q4", type: "quote", category: "gesundheit", title: "Motivation kommt oft erst, nachdem du angefangen hast — nicht davor." },
  { id: "q5", type: "tip", category: "digital", title: "Tipp: Leg dir eine Sache sichtbar hin, statt sie in einer Liste zu verstecken." },
  { id: "q6", type: "quote", category: "soziales", title: "Um Hilfe zu bitten ist keine Schwäche, sondern die effizienteste Abkürzung." },
  { id: "q7", type: "quote", category: "achtsamkeit", title: "Ein liegen gebliebener Tag macht dich nicht zu jemandem, der scheitert." },
  { id: "q8", type: "tip", category: "sport", title: "Tipp: Wenn 20 Minuten zu viel sind, mach 2. Bewegung zählt ab der ersten Sekunde." },
  { id: "q9", type: "quote", category: "kreativitaet", title: "Ideen werden nicht besser, wenn man wartet — nur älter." },
  { id: "q10", type: "fact", category: "wissen", title: "Das Gehirn kann nicht zwischen einer erledigten kleinen und großen Aufgabe unterscheiden — beide setzen Dopamin frei." },
  { id: "q11", type: "tip", category: "finanzen", title: "Tipp: Einmal im Monat 5 Minuten Kontostand checken schlägt jede Sorge im Kopf." },
  { id: "q12", type: "quote", category: "gesundheit", title: "Pausen sind kein Verrat an der Produktivität, sie sind ihre Voraussetzung." },
  { id: "q13", type: "tip", category: "natur", title: "Tipp: Schon 5 Minuten draußen senken nachweislich den Stresspegel." },
  { id: "q14", type: "quote", category: "achtsamkeit", title: "Perfekt ist der Feind von erledigt." },
  { id: "q15", type: "fact", category: "ernaehrung", title: "Leichtes Dehydrieren fühlt sich oft wie Müdigkeit an — bevor du aufgibst, trink ein Glas Wasser." },
  { id: "q16", type: "tip", category: "haushalt", title: "Tipp: Räum immer nur die eine Fläche auf, die du gerade siehst." },
  { id: "q17", type: "quote", category: "soziales", title: "Eine kurze Nachricht heute ist mehr wert als der perfekte Anruf, den du nie machst." },
  { id: "q18", type: "quote", category: "wissen", title: "Neugier ist der günstigste Weg, sich selbst zu belohnen." },
  { id: "q19", type: "tip", category: "digital", title: "Tipp: Handy im Flugmodus für 10 Minuten wirkt oft mehr als eine ganze Stunde gute Vorsätze." },
  { id: "q20", type: "quote", category: "gesundheit", title: "Dein Tempo ist das richtige Tempo, solange du in Bewegung bleibst." },
  { id: "q21", type: "tip", category: "kreativitaet", title: "Tipp: Schreib die schlechteste Version zuerst. Überarbeiten ist leichter als Anfangen." },
  { id: "q22", type: "quote", category: "achtsamkeit", title: "Nicht jeder Tag muss produktiv sein, um wertvoll zu sein." },
  { id: "q23", type: "fact", category: "sport", title: "Schon eine Minute Bewegung erhöht messbar die Durchblutung im präfrontalen Kortex — dem Planungszentrum des Gehirns." },
  { id: "q24", type: "quote", category: "finanzen", title: "5 Euro heute beiseitelegen ist ein Beweis, kein Betrag." },
];

if (typeof module !== "undefined") {
  module.exports = { RARITY, CATEGORIES, QUEST_LIBRARY, DEFAULT_CONTENT_PINS, QUOTE_LIBRARY };
}
