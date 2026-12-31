import { $, state } from './core.js';
import { applyYaw } from './view.js';
import { t } from './i18n.js';

const loaderEl = $('loader');
const loaderBackBtn = $('loader-back-btn');
const uploadScreen = $('upload-screen');
const overlayEl = $('overlay');
const startBtn = $('start-btn');
const newFileBtn = $('new-file-btn');
const alignPanel = $('align-panel');
const configBtn = $('config-btn');
const yawSlider = $('yaw-slider');
const yawReset = $('yaw-reset');
const yawSave = $('yaw-save');
const yawClose = $('yaw-close');
const panoMenuLeft = $('pano-menu-left');

// ── Rotate-Panorama-Tool ─────────────────────────────────────────
configBtn.addEventListener('click', () => {
  hideOverlay();
  state.lon = 0;
  state.lat = 0;
  alignPanel.classList.remove('hidden');
});

yawSlider.addEventListener('input', () => applyYaw(parseFloat(yawSlider.value)));
yawReset.addEventListener('click', () => applyYaw(state.loadedYaw));
yawClose.addEventListener('click', () => alignPanel.classList.add('hidden'));

// Speichert den Drehwinkel als <pano>.json (Upload nach <projekt>/ im Code-Repo)
yawSave.addEventListener('click', async () => {
  const project = state.activeProject, pano = state.activePanoEntry;
  if (!project || !pano) return;
  const name = `${pano.id}.json`;
  const data = { project: project.id, pano: pano.id, yaw: parseFloat(yawSlider.value) };
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });

  if (window.showSaveFilePicker) { // Chrome/Edge: Zielordner wählbar
    try {
      const handle = await window.showSaveFilePicker({
        id: project.id,
        suggestedName: name,
        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      confirmSaved();
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // Dialog abgebrochen
      console.warn('Save dialog failed, downloading instead:', err);
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  confirmSaved();
});

function confirmSaved() {
  yawSave.textContent = t('saved');
  setTimeout(() => { yawSave.textContent = t('save'); }, 1200);
}

// ── UI Interactions ──────────────────────────────────────────────
export function showOverlay() {
  alignPanel.classList.add('hidden');
  overlayEl.classList.remove('hidden');
}

function hideOverlay() {
  overlayEl.classList.add('hidden');
}

startBtn.addEventListener('click', hideOverlay);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') showStartScreen();
});

newFileBtn.addEventListener('click', showStartScreen);

loaderBackBtn.addEventListener('click', () => {
  showStartScreen();
});

export function showStartScreen() {
  state.activePanoFile = null; // laufendes Laden verwerfen
  state.panoLoading = false;
  loaderEl.classList.add('hidden');
  alignPanel.classList.add('hidden');
  overlayEl.classList.add('hidden');
  panoMenuLeft.classList.add('hidden');
  uploadScreen.classList.remove('hidden');
}
