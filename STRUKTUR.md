# Panorama View – Struktur

360°-Viewer (Three.js 0.167.1, WebXR), statisch, ohne Build. Hosting: GitHub Pages.
Fotos: Repo `3dschwartz/View_Panorama_Data` (Branch `main`, Ordner je Projekt).

| Datei | Inhalt | Öffnen bei |
|---|---|---|
| `index.html` | Markup (Loader, Startseite, iFrame, Menüs, Panels), Importmap | Markup, neue Buttons |
| `css/start.css` | Basis, Loader, Startseite, iFrame | Aussehen Startseite |
| `css/viewer.css` | Seitenmenü, Pause-Overlay, Leiste oben rechts (`#view-tools`: VR-Button, Konfiguration), Panel | Aussehen Viewer |
| `js/i18n.js` | Sprachschalter, alle Texte DE/EN (`data-i18n`, `t()`), Standard Englisch | Texte ändern/ergänzen |
| `js/config.js` | `DATA_URL`, `PROJECTS` (Dateien, yaw) | Fotos/Projekte ändern |
| `js/core.js` | Renderer, Szene, Kamera, Kugel, `state`, `$` | Grundaufbau |
| `js/view.js` | Yaw, `configPath`, FOV, Maus/Touch, `updateCamera` | Steuerung |
| `js/vr.js` | VR-Button (nur bei VR-Unterstützung), HUD, VR-Zoom, Controller | VR |
| `js/ui.js` | Pause-Overlay, Konfiguration (Drehen + Speichern), Startseite anzeigen (ESC-Taste) | UI |
| `js/panos.js` | Projektkacheln, Seitenmenü (ESC-Button führt zur Startseite), Laden inkl. Konfiguration, Upload | Laden/Navigation |
| `js/main.js` | Einstieg: Render-Loop, Resize | selten |
| `karlshorst/`, `teufelsberg/` | Je Panorama `pano_XX.json` (Drehwinkel) | Startansichten |

Navigationshinweise: auf der Startseite (`.nav-hint`) und oben im Konfigurationsfenster (`.align-nav`), Texte `hintDesktop`/`hintMobile`/`hintVR`.

## Drehwinkel speichern
1. Projekt und Panorama öffnen, **Konfiguration**, drehen, **Speichern**.
2. `pano_XX.json` in den Ordner des Projekts in `View_Panorama` hochladen (Dateiname ohne Zusatz wie „(1)“).

Format: `{ "project": "karlshorst", "pano": "pano_01", "yaw": 42.5 }`. Fehlt die Datei, gilt `yaw` aus `js/config.js`.

## Version
`index.html`, Element `.version` (Startseite unten); bei Änderungen hochzählen.

## Neues Foto
1. In `View_Panorama_Data` unter `<projekt>/pano_XX.jpg` hochladen (Groß-/Kleinschreibung beachten).
2. In `js/config.js` eintragen (`file` relativ zu `DATA_URL`).

Formate: JPG und WebP. Fehlt die eingetragene Datei, wird automatisch die andere Endung (klein geschrieben) versucht. WebP: max. 16383 px pro Seite.

## Lokal testen
ES-Module brauchen einen Webserver: `python -m http.server`, dann http://localhost:8000.
