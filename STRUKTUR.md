# Panorama View – Struktur

360°-Viewer (Three.js 0.167.1, WebXR), statisch, ohne Build. Hosting: GitHub Pages.
Fotos: Repo `3dschwartz/View_Panorama_Data` (Branch `main`, Ordner je Projekt).

| Datei | Inhalt | Öffnen bei |
|---|---|---|
| `index.html` | Markup (Loader, Startseite, iFrame, Menüs, Panels), Importmap | Markup, neue Buttons |
| `css/start.css` | Basis, Loader, Startseite, iFrame | Aussehen Startseite |
| `css/viewer.css` | Seitenmenü, Pause-Overlay, Rotate-Panel, VR-Button | Aussehen Viewer |
| `js/i18n.js` | Sprachschalter, alle Texte DE/EN (`data-i18n`, `t()`), Standard Englisch | Texte ändern/ergänzen |
| `js/config.js` | `DATA_URL`, `PROJECTS` (Dateien, yaw) | Fotos/Projekte ändern |
| `js/core.js` | Renderer, Szene, Kamera, Kugel, `state`, `$` | Grundaufbau |
| `js/view.js` | Yaw, FOV, Maus/Touch, `updateCamera` | Steuerung |
| `js/vr.js` | VR-Button, HUD, VR-Zoom, Controller | VR |
| `js/ui.js` | Pause/Settings, Rotate-Tool, Startseite anzeigen | UI |
| `js/panos.js` | Projektkacheln, Seitenmenü, Laden, Upload | Laden/Navigation |
| `js/main.js` | Einstieg: Render-Loop, Resize | selten |

## Neues Foto
1. In `View_Panorama_Data` unter `<projekt>/pano_XX.jpg` hochladen (Groß-/Kleinschreibung beachten).
2. In `js/config.js` eintragen (`file` relativ zu `DATA_URL`).

Formate: JPG und WebP. Fehlt die eingetragene Datei, wird automatisch die andere Endung (klein geschrieben) versucht. WebP: max. 16383 px pro Seite.

## Lokal testen
ES-Module brauchen einen Webserver: `python -m http.server`, dann http://localhost:8000.
