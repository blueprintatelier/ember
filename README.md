# Ember

Sidequests statt Doom Scrolling. Läuft komplett lokal, kein Server nötig.

## Starten

Am einfachsten lokal per Mini-Server (Doppelklick auf `index.html` funktioniert auch,
aber dann läuft weder der Service Worker noch das Wetter zuverlässig):

```
cd Ember
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Auf dem iPhone: im Browser öffnen → Teilen → „Zum Home-Bildschirm“.
Das umgeht die iOS-Löschung von localStorage nach 7 Tagen Inaktivität und gibt Ember
ein eigenes App-Icon neben Instagram & Co.

## Eigene Fotos für Kategorie-Karten

Bilder nach `assets/categories/<kategorie-id>.jpg` legen (Kategorie-IDs stehen in `quests.js`,
z. B. `sport.jpg`, `haushalt.jpg`). Ohne Bild greift automatisch der Farb-Block der Kategorie.

## DopaminDrive-Brücke

Ember schreibt direkt in denselben localStorage-Key wie DopaminDrive selbst: `dd2`
(siehe `DopaminDrive/index.html`, `var KEY='dd2'`). Jede erledigte Sidequest landet als
`type:'task'`-Eintrag in `history[]` – exakt die Form, die DopaminDrives eigene
`calcStreak()`/Statistik erwartet, zählt dort also mit.

**Das bedeutet konkret:** DopaminDrive läuft bereits live auf
`https://blueprintatelier.github.io/dopamindrive/` (GitHub Pages). Origin = Protokoll + Domain,
*nicht* der Pfad – lädst du Ember als eigenes Repo ebenfalls über GitHub Pages hoch (z. B.
`blueprintatelier.github.io/ember/`), landet es automatisch auf derselben Origin
(`blueprintatelier.github.io`) wie DopaminDrive. Beide Apps teilen sich dann live und automatisch
denselben `localStorage` – ganz ohne Import/Export, ohne eigenen Server.

Bis dahin (z. B. beim lokalen Testen unter `localhost`, einer anderen Domain oder als reine Datei)
bleibt die Datei-Brücke in Einstellungen → DopaminDrive:

- **Für DopaminDrive exportieren** – lädt eine JSON-Datei mit allen in Ember verdienten Tokens,
  im exakten DopaminDrive-Format.
- **Aus DopaminDrive importieren** – lädt einen bestehenden DopaminDrive-Export, damit beide
  Töpfe zusammengeführt werden.

## Wetter

Nutzt Open-Meteo (kostenlos, ohne API-Key). In den Einstellungen einmal den Wohnort eintragen –
Ember ruft dann täglich automatisch das aktuelle Wetter ab und filtert Sidequests entsprechend
(„nur bei Sonne“ etc.). Erfordert eine Internetverbindung; offline bleibt der Wetter-Filter neutral.
