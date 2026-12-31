import * as THREE from 'three';
import { $, sphereMat, state } from './core.js';
import { DATA_URL, PROJECTS } from './config.js';
import { applyYaw, configPath } from './view.js';
import { resetVRView } from './vr.js';
import { showStartScreen, showOverlay } from './ui.js';
import { t } from './i18n.js';

const loaderEl = $('loader');
const loaderBackBtn = $('loader-back-btn');
const uploadScreen = $('upload-screen');
const overlayEl = $('overlay');
const overlayTitle = $('overlay-title');
const progressBar = $('progress-fill');
const statusText = $('loader-status');
const fileInput = $('file-input');
const dropZone = $('drop-zone');
const roomGrid = $('room-grid');
const panoMenuLeft = $('pano-menu-left');
const menuProjectTitle = $('menu-project-title');
const panoLinksContainer = $('pano-links-container');

$('menu-esc-btn').addEventListener('click', showOverlay);

// ── Build Projects Selection Grid ─────────────────────────────────
function buildProjectGrid() {
  roomGrid.innerHTML = '';
  PROJECTS.forEach((proj) => {
    const card = document.createElement('div');
    card.className = 'room-card';
    card.innerHTML = `
      <span class="room-category" data-i18n="project">${t('project')}</span>
      <span class="room-name">${proj.name}</span>
    `;
    card.addEventListener('click', () => selectProject(proj));
    roomGrid.appendChild(card);
  });
}
buildProjectGrid();

function selectProject(project) {
  state.activeProject = project;
  if (project.panoramas.length > 0) {
    const firstPano = project.panoramas[0];
    loadPanorama(firstPano.file, `${project.name} – ${firstPano.name}`);
  }
}

// ── Left Menu Generation ─────────────────────────────────────────
function updateLeftMenu() {
  menuProjectTitle.textContent = state.activeProject ? state.activeProject.name : t('ownPanorama');
  panoLinksContainer.innerHTML = '';

  state.activeProject?.panoramas.forEach((pano) => {
    const btn = document.createElement('button');
    btn.className = 'pano-link' + (pano.file === state.activePanoFile ? ' active' : '');
    btn.textContent = pano.name;
    btn.addEventListener('click', () => {
      loadPanorama(pano.file, `${state.activeProject.name} – ${pano.name}`);
    });
    panoLinksContainer.appendChild(btn);
  });

  panoMenuLeft.classList.remove('hidden');
}

// Gespeicherter Drehwinkel aus <projekt>/<pano>.json, sonst null
async function fetchYaw(path) {
  if (!path) return null;
  try {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) return null;
    const { yaw } = await res.json();
    return Number.isFinite(yaw) ? yaw : null;
  } catch (err) {
    console.warn('Config error:', path, err);
    return null;
  }
}

// ── Image Loading ────────────────────────────────────────────────
const textureLoader = new THREE.TextureLoader();

function loadPanorama(url, displayName) {
  state.activePanoFile = url;
  state.panoLoading = true;
  uploadScreen.classList.add('hidden');
  overlayEl.classList.add('hidden');
  loaderEl.classList.remove('hidden');
  loaderBackBtn.style.display = 'none';
  progressBar.style.width = '30%';
  statusText.textContent = t('loading');

  // eigene Uploads sind blob:-URLs, Projektfotos kommen aus dem Daten-Repo
  const isBlob = url.startsWith('blob:');
  // Fehlt die Projektdatei, wird das andere Format versucht (.jpg <-> .webp)
  const alt = isBlob ? null
    : /\.jpe?g$/i.test(url) ? url.replace(/\.jpe?g$/i, '.webp')
    : /\.webp$/i.test(url) ? url.replace(/\.webp$/i, '.jpg')
    : null;

  const project = state.activeProject;
  const entry = project ? project.panoramas.find(p => p.file === url) || null : null;
  const yawRequest = fetchYaw(configPath(project, entry));

  const load = (src, fallback) => textureLoader.load(
    src,
    async (texture) => {
      const savedYaw = await yawRequest;
      if (state.activePanoFile !== url) return; // inzwischen anderes Bild gewählt
      state.panoLoading = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      sphereMat.map = texture;
      sphereMat.needsUpdate = true;

      state.activePanoEntry = entry;
      state.loadedYaw = savedYaw ?? entry?.yaw ?? 0;
      applyYaw(state.loadedYaw);
      state.lon = 0;
      state.lat = 0;
      resetVRView();
      progressBar.style.width = '100%';
      overlayTitle.textContent = displayName || 'Panorama View';
      loaderEl.classList.add('hidden');
      
      updateLeftMenu();
    },
    (xhr) => {
      if (xhr.total > 0) {
        const p = (xhr.loaded / xhr.total) * 100;
        progressBar.style.width = p.toFixed(0) + '%';
      }
    },
    (err) => {
      if (fallback) { load(fallback, null); return; }
      state.panoLoading = false;
      console.error('Loading error:', err);
      progressBar.style.width = '0%';
      statusText.textContent = t('loadError').replace('{file}', url);
      loaderBackBtn.style.display = 'inline-block';
    }
  );

  load(isBlob ? url : DATA_URL + url, alt ? DATA_URL + alt : null);
}

// File Upload
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => {
  e.preventDefault(); dropZone.classList.remove('dragover');
  const f = e.dataTransfer.files[0]; if(f) loadFile(f);
});
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', e => {
  const f = e.target.files[0]; if(f) loadFile(f); fileInput.value = '';
});

function loadFile(file) {
  state.activeProject = null;
  const url = URL.createObjectURL(file);
  loadPanorama(url, file.name);
}

// VR: Panorama innerhalb des aktiven Projekts wechseln (am Ende wieder von vorn)
export function stepPanorama(step) {
  if (!state.activeProject || state.panoLoading) return;
  const list = state.activeProject.panoramas;
  if (list.length < 2) return;
  const idx = list.findIndex(p => p.file === state.activePanoFile);
  const next = list[(idx + step + list.length) % list.length];
  loadPanorama(next.file, `${state.activeProject.name} – ${next.name}`);
}
