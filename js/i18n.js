// Sprachumschaltung Deutsch/Englisch. Elemente mit data-i18n="key" werden übersetzt.
const TEXTS = {
  en: {
    loading: 'Loading Panorama...',
    loadError: 'File "{file}" could not be loaded. Please check filepath/casing in View_Panorama_Data.',
    backToSelection: 'Back to Selection',
    selectProject: 'Select a project',
    project: 'Project',
    hintDesktop: 'Desktop: Drag to look around, wheel to zoom',
    hintMobile: 'Mobile: Drag to look around, pinch to zoom',
    hintVR: 'VR headset: Stick to turn, right stick to zoom, trigger for next/previous',
    ownPanorama: 'Own panorama',
    dropImage: 'Click or drop 360° image',
    iframeNote: 'This example shows how the 360° panorama can be displayed on any website using an iframe.',
    switchProject: '← Switch Project',
    mouse: 'Mouse',
    lookAround: 'Look Around',
    wheelPinch: 'Wheel / Pinch',
    zoom: 'Zoom',
    pauseSettings: 'Pause / Settings',
    brightness: 'Brightness',
    fov: 'Field of View (FOV)',
    background: 'Background',
    resume: 'Resume',
    projectMenu: 'Project Menu',
    rotatePanorama: 'Rotate Panorama',
    escHint: 'ESC - Pause',
    pauseBtn: '☰ Pause',
    rotateTitle: 'Rotate Panorama (vertical axis)',
    rotateHint: 'Image at screen center = start view',
    reset: 'Reset',
    copy: 'Copy',
    copied: 'Copied',
    close: 'Close',
    vrMenu: 'MENU  [A/B]',
    vrHide: '[A/B] HIDE',
    vrTurn: 'Stick L/R: Turn',
    vrZoom: 'R-Stick Up/Down: Zoom',
    vrTrigger: 'Trigger R/L: Next / Prev',
    vrLoading: 'Loading...',
  },
  de: {
    loading: 'Panorama wird geladen...',
    loadError: 'Datei "{file}" konnte nicht geladen werden. Bitte Pfad und Groß-/Kleinschreibung in View_Panorama_Data prüfen.',
    backToSelection: 'Zurück zur Auswahl',
    selectProject: 'Projekt auswählen',
    project: 'Projekt',
    hintDesktop: 'Desktop: Ziehen zum Umsehen, Mausrad zum Zoomen',
    hintMobile: 'Mobil: Wischen zum Umsehen, zwei Finger zum Zoomen',
    hintVR: 'VR-Brille: Stick zum Drehen, rechter Stick zum Zoomen, Trigger für vor/zurück',
    ownPanorama: 'Eigenes Panorama',
    dropImage: '360°-Bild anklicken oder ablegen',
    iframeNote: 'Dieses Beispiel zeigt, wie mithilfe eines iFrames das 360°-Panorama auf einer beliebigen Webseite dargestellt werden kann.',
    switchProject: '← Projekt wechseln',
    mouse: 'Maus',
    lookAround: 'Umsehen',
    wheelPinch: 'Mausrad / Pinch',
    zoom: 'Zoom',
    pauseSettings: 'Pause / Einstellungen',
    brightness: 'Helligkeit',
    fov: 'Sichtfeld (FOV)',
    background: 'Hintergrund',
    resume: 'Weiter',
    projectMenu: 'Projektmenü',
    rotatePanorama: 'Panorama drehen',
    escHint: 'ESC - Pause',
    pauseBtn: '☰ Pause',
    rotateTitle: 'Panorama drehen (vertikale Achse)',
    rotateHint: 'Bildmitte = Startansicht',
    reset: 'Zurücksetzen',
    copy: 'Kopieren',
    copied: 'Kopiert',
    close: 'Schließen',
    vrMenu: 'MENÜ  [A/B]',
    vrHide: '[A/B] AUS',
    vrTurn: 'Stick L/R: Drehen',
    vrZoom: 'R-Stick hoch/runter: Zoom',
    vrTrigger: 'Trigger R/L: Vor / Zurück',
    vrLoading: 'Lädt...',
  }
};

let lang = 'en';
try { if (localStorage.getItem('pano-lang') === 'de') lang = 'de'; } catch (e) {}

export const t = (key) => TEXTS[lang][key] ?? key;

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('#lang-switch button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
}

document.querySelectorAll('#lang-switch button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('pano-lang', lang); } catch (e) {}
  applyLang();
}));

applyLang();
