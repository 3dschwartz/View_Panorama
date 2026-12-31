import * as THREE from 'three';
import { $, canvas, camera, sphereMesh, state } from './core.js';

// Konfigurationsdatei je Panorama, relativ zur index.html
export function configPath(project, pano) {
  return project && pano ? `${project.id}/${pano.id}.json` : '';
}

// ── Panorama Yaw (nur vertikale Achse) ───────────────────────────
// Positiver Wert = Bildinhalt wandert nach rechts.
export function applyYaw(deg) {
  sphereMesh.rotation.y = -THREE.MathUtils.degToRad(deg);
  $('yaw-slider').value = deg;
  $('yaw-value').textContent = deg.toFixed(1) + '°';
  const path = configPath(state.activeProject, state.activePanoEntry);
  $('yaw-path').textContent = path;
  $('yaw-save').hidden = !path; // eigene Uploads haben keine Konfiguration
}

// ── Drag & Rotation Controls (Desktop/Touch) ─────────────────────
let isUserInteracting = false;
let onPointerDownPointerX = 0, onPointerDownPointerY = 0;
let onPointerDownLon = 0, onPointerDownLat = 0;

// Zoom = FOV-Änderung (Mausrad / Zwei-Finger-Pinch)
const FOV_MIN = 15, FOV_MAX = 100;

export function setFov(v) {
  camera.fov = THREE.MathUtils.clamp(v, FOV_MIN, FOV_MAX);
  camera.updateProjectionMatrix();
}

const activePointers = new Map();
let pinchStartDist = 0, pinchStartFov = 75;

function pinchDistance() {
  const [a, b] = [...activePointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function beginDrag(x, y) {
  isUserInteracting = true;
  onPointerDownPointerX = x;
  onPointerDownPointerY = y;
  onPointerDownLon = state.lon;
  onPointerDownLat = state.lat;
}

function onPointerStart(e) {
  if (e.target.closest('#pano-menu-left') || e.target.closest('#overlay')) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (activePointers.size === 2) {
    isUserInteracting = false;
    pinchStartDist = pinchDistance();
    pinchStartFov = camera.fov;
  } else if (activePointers.size === 1) {
    beginDrag(e.clientX, e.clientY);
  }
}

function onPointerMove(e) {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size >= 2) {
    const d = pinchDistance();
    if (pinchStartDist > 0 && d > 0) setFov(pinchStartFov * pinchStartDist / d);
    return;
  }
  if (!isUserInteracting) return;

  const k = camera.fov / 75; // bei starkem Zoom langsamer drehen
  state.lon = (onPointerDownPointerX - e.clientX) * 0.1 * k + onPointerDownLon;
  state.lat = (onPointerDownPointerY - e.clientY) * 0.1 * k + onPointerDownLat; // Bild folgt der Maus (hoch = Bild nach oben)
}

function onPointerEnd(e) {
  if (!activePointers.delete(e.pointerId)) return;
  if (activePointers.size === 1) {
    const p = activePointers.values().next().value;
    beginDrag(p.x, p.y); // verbleibender Finger dreht ohne Sprung weiter
  } else if (activePointers.size === 0) {
    isUserInteracting = false;
  }
}

canvas.addEventListener('pointerdown', onPointerStart);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerup', onPointerEnd);
canvas.addEventListener('pointercancel', onPointerEnd);

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
  setFov(camera.fov * Math.exp(dy * 0.001)); // Mausrad hoch = hineinzoomen
}, { passive: false });

canvas.addEventListener('gesturestart', (e) => e.preventDefault()); // iOS: kein Browser-Zoom

// Kamera aus lon/lat ausrichten (nur außerhalb von VR)
export function updateCamera() {
  state.lat = Math.max(-85, Math.min(85, state.lat));
  const phi = THREE.MathUtils.degToRad(90 - state.lat);
  const theta = THREE.MathUtils.degToRad(state.lon);
  camera.position.set(
    100 * Math.sin(phi) * Math.cos(theta),
    100 * Math.cos(phi),
    100 * Math.sin(phi) * Math.sin(theta)
  );
  camera.lookAt(0, 0, 0);
}
