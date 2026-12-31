import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { renderer, camera, vrDolly, state, SPHERE_RADIUS } from './core.js';
import { t } from './i18n.js';

// VR-Button oben rechts, nur auf Geräten mit VR-Unterstützung
navigator.xr?.isSessionSupported('immersive-vr').then((supported) => {
  if (supported) document.getElementById('view-tools').prepend(VRButton.createButton(renderer));
}).catch((err) => console.warn('VR check failed:', err));

// ── VR HUD Overlay (oben links, einklappbar) ─────────────────────
function createHud(w, h, scaleW, opacity) {
  const canvasEl = document.createElement('canvas');
  canvasEl.width = w;
  canvasEl.height = h;
  const ctx = canvasEl.getContext('2d');
  const tex = new THREE.CanvasTexture(canvasEl);
  const mat = new THREE.SpriteMaterial({
    map: tex, transparent: true, opacity: opacity, depthTest: false, depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleW * h / w, 1);
  sprite.center.set(0, 1);                  // Anker: oben links
  sprite.position.set(-0.38, 0.28, -0.85);  // Position im Blickfeld (oben links, leicht Richtung Mitte)
  sprite.renderOrder = 999;
  sprite.visible = false;
  camera.add(sprite);
  return { canvasEl, ctx, tex, sprite };
}

const hudFull = createHud(512, 320, 0.5, 0.55);   // ausgeklappt
const hudMini = createHud(320, 64, 0.26, 0.8);    // eingeklappt
let vrMenuCollapsed = false;
let lastHudKey = '';

function updateVRMenu(lines) {
  if (!renderer.xr.isPresenting) {
    hudFull.sprite.visible = false;
    hudMini.sprite.visible = false;
    return;
  }
  hudFull.sprite.visible = !vrMenuCollapsed;
  hudMini.sprite.visible = vrMenuCollapsed;

  const key = vrMenuCollapsed + '|' + lines.join('|');
  if (key === lastHudKey) return;           // nur neu zeichnen, wenn sich etwas ändert
  lastHudKey = key;

  const hud = vrMenuCollapsed ? hudMini : hudFull;
  hud.ctx.clearRect(0, 0, hud.canvasEl.width, hud.canvasEl.height);
  hud.ctx.fillStyle = '#000000';
  if (vrMenuCollapsed) {
    // Eingeklappt: weißer Rahmen, schwarze Schrift
    hud.ctx.strokeStyle = '#ffffff';
    hud.ctx.lineWidth = 4;
    hud.ctx.strokeRect(2, 2, hud.canvasEl.width - 4, hud.canvasEl.height - 4);
    hud.ctx.font = 'bold 26px Arial, sans-serif';
    hud.ctx.fillText(t('vrMenu'), 18, 42);
  } else {
    hud.ctx.font = '22px Arial, sans-serif';
    lines.forEach((line, i) => hud.ctx.fillText(line.toUpperCase(), 20, 34 + i * 29));
    // Einklappen-Button rechts oben: weißer Rahmen, schwarze Schrift
    hud.ctx.strokeStyle = '#ffffff';
    hud.ctx.lineWidth = 3;
    hud.ctx.strokeRect(340, 8, 162, 36);
    hud.ctx.font = 'bold 20px Arial, sans-serif';
    hud.ctx.fillText(t('vrHide'), 354, 33);
  }
  hud.tex.needsUpdate = true;
}

// ── VR: Zoom und Drehen ──────────────────────────────────────────
// Im VR ist das Sichtfeld durch die Brille fest. Zoom = Betrachter wandert
// Richtung Panoramawand (Mitte des Blicks bleibt, Rand wird verzerrter).
const VR_ZOOM_MAX = 3;
let vrZoom = 1;
const vrZoomDir = new THREE.Vector3(0, 0, -1);

function applyVRZoom() {
  const d = SPHERE_RADIUS * (1 - 1 / vrZoom);   // Vergrößerung in Blickrichtung = vrZoom
  vrDolly.position.copy(vrZoomDir).multiplyScalar(d);
}

export function resetVRView() {
  vrZoom = 1;
  vrDolly.position.set(0, 0, 0);
}

renderer.xr.addEventListener('sessionstart', resetVRView);
renderer.xr.addEventListener('sessionend', () => {
  resetVRView();
  vrDolly.rotation.set(0, 0, 0);
  hudFull.sprite.visible = false;
  hudMini.sprite.visible = false;
  lastHudKey = '';
});

const snapLatch = { left: true, right: true };
const menuBtnLatch = { left: false, right: false };
const triggerLatch = { left: false, right: false };

function handleXRInput(dt, stepPanorama) {
  if (!renderer.xr.isPresenting) return;
  const session = renderer.xr.getSession();
  if (!session) return;

  for (const source of session.inputSources) {
    const gp = source.gamepad;
    if (!gp) continue;
    const hand = source.handedness === 'left' ? 'left' : 'right';
    const axes = gp.axes;
    const stickX = axes[2] !== undefined ? axes[2] : axes[0];
    const stickY = axes[3] !== undefined ? axes[3] : axes[1];

    // Drehen in 30°-Schritten (beide Sticks, links/rechts)
    if (Math.abs(stickX) > 0.5 && Math.abs(stickX) > Math.abs(stickY)) {
      if (snapLatch[hand]) {
        vrDolly.rotation.y += stickX > 0 ? -Math.PI / 6 : Math.PI / 6;
        snapLatch[hand] = false;
      }
    } else if (Math.abs(stickX) < 0.2) {
      snapLatch[hand] = true;
    }

    // Zoom: rechter Stick hoch = hineinzoomen, runter = herauszoomen
    if (source.handedness === 'right' && Math.abs(stickY) > 0.15) {
      if (vrZoom <= 1.001 && stickY < 0) camera.getWorldDirection(vrZoomDir); // Zoomzentrum = aktueller Blick
      vrZoom = THREE.MathUtils.clamp(vrZoom * Math.exp(-stickY * dt), 1, VR_ZOOM_MAX);
      applyVRZoom();
    }

    // Menü ein-/ausklappen: A/B (rechts) bzw. X/Y (links)
    const pressed = (gp.buttons[4] && gp.buttons[4].pressed) || (gp.buttons[5] && gp.buttons[5].pressed);
    if (pressed && !menuBtnLatch[hand]) vrMenuCollapsed = !vrMenuCollapsed;
    menuBtnLatch[hand] = !!pressed;

    // Panorama wechseln: rechter Trigger = nächstes, linker Trigger = vorheriges
    const trigger = !!(gp.buttons[0] && gp.buttons[0].pressed);
    if (trigger && !triggerLatch[hand]) stepPanorama(hand === 'right' ? 1 : -1);
    triggerLatch[hand] = trigger;
  }
}

// Pro Frame in VR: Eingaben auswerten und HUD aktualisieren
export function updateVR(dt, stepPanorama) {
  handleXRInput(dt, stepPanorama);
  const project = state.activeProject;
  const lines = [
    project ? project.name : 'PANORAMA VIEW',
    '-------------------',
    t('vrTurn'),
    t('vrZoom') + ' ' + vrZoom.toFixed(1) + 'x'
  ];
  if (project) {
    lines.push(t('vrTrigger'));
    project.panoramas.forEach(p => {
      lines.push((p.file === state.activePanoFile ? '> ' : '  ') + p.name);
    });
  }
  if (state.panoLoading) lines.push(t('vrLoading'));
  updateVRMenu(lines);
}
