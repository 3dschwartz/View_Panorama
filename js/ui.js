import * as THREE from 'three';
import { $, isTouch, renderer, scene, camera, state } from './core.js';
import { applyYaw } from './view.js';
import { t } from './i18n.js';

const loaderEl = $('loader');
const loaderBackBtn = $('loader-back-btn');
const uploadScreen = $('upload-screen');
const overlayEl = $('overlay');
const escHint = $('esc-hint');
const startBtn = $('start-btn');
const newFileBtn = $('new-file-btn');
const bSlider = $('brightness-slider');
const bVal = $('brightness-value');
const fovSlider = $('fov-slider');
const fovVal = $('fov-value');
const bgColor = $('bg-color');
const pauseBtn = $('pause-btn');
const alignPanel = $('align-panel');
const alignBtn = $('align-btn');
const yawSlider = $('yaw-slider');
const yawCode = $('yaw-code');
const yawReset = $('yaw-reset');
const yawCopy = $('yaw-copy');
const yawClose = $('yaw-close');
const panoMenuLeft = $('pano-menu-left');

// ── Rotate-Panorama-Tool ─────────────────────────────────────────
alignBtn.addEventListener('click', () => {
  hideOverlay();
  state.lon = 0;
  state.lat = 0;
  alignPanel.classList.remove('hidden');
});

yawSlider.addEventListener('input', () => applyYaw(parseFloat(yawSlider.value)));
yawReset.addEventListener('click', () => applyYaw(state.loadedYaw));
yawClose.addEventListener('click', () => alignPanel.classList.add('hidden'));
yawCode.addEventListener('focus', () => yawCode.select());

yawCopy.addEventListener('click', async () => {
  yawCode.select();
  try {
    await navigator.clipboard.writeText(yawCode.value);
  } catch (err) {
    document.execCommand('copy');
  }
  yawCopy.textContent = t('copied');
  setTimeout(() => { yawCopy.textContent = t('copy'); }, 1200);
});

// ── UI Interactions ──────────────────────────────────────────────
bSlider.addEventListener('input', () => {
  const v = parseFloat(bSlider.value);
  bVal.textContent = v.toFixed(1);
  renderer.toneMappingExposure = v;
});

fovSlider.addEventListener('input', () => {
  const v = parseInt(fovSlider.value);
  fovVal.textContent = v + '°';
  camera.fov = v;
  camera.updateProjectionMatrix();
});

bgColor.addEventListener('input', () => {
  scene.background = new THREE.Color(bgColor.value);
});

function showOverlay() {
  overlayEl.classList.remove('hidden');
  escHint.classList.remove('visible');
}

function hideOverlay() {
  overlayEl.classList.add('hidden');
  if (!isTouch) {
    escHint.classList.add('visible');
  } else {
    pauseBtn.style.display = 'block';
  }
}

startBtn.addEventListener('click', hideOverlay);
pauseBtn.addEventListener('click', showOverlay);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') showOverlay();
});

newFileBtn.addEventListener('click', showStartScreen);

loaderBackBtn.addEventListener('click', () => {
  loaderEl.classList.add('hidden');
  showStartScreen();
});

export function showStartScreen() {
  alignPanel.classList.add('hidden');
  overlayEl.classList.add('hidden');
  panoMenuLeft.classList.add('hidden');
  uploadScreen.classList.remove('hidden');
  escHint.classList.remove('visible');
}
