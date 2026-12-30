import * as THREE from 'three';

export const $ = (id) => document.getElementById(id);
export const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
export const canvas = $('canvas');
export const viewerEl = $('viewer');

// Zustand, den mehrere Module lesen/schreiben
export const state = {
  lon: 0, lat: 0,
  activeProject: null,
  activePanoFile: '',
  activePanoEntry: null,
  loadedYaw: 0,
  panoLoading: false
};

// ── Renderer ─────────────────────────────────────────────────────
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(viewerEl.clientWidth, viewerEl.clientHeight);
renderer.toneMapping = THREE.LinearToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.xr.enabled = true;

// ── Scene & Camera ───────────────────────────────────────────────
export const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

export const camera = new THREE.PerspectiveCamera(75, viewerEl.clientWidth / viewerEl.clientHeight, 0.1, 1000);

export const vrDolly = new THREE.Object3D();
scene.add(vrDolly);
vrDolly.add(camera);

export const SPHERE_RADIUS = 500;
// ── Panorama Sphere ──────────────────────────────────────────────
const sphereGeo = new THREE.SphereGeometry(SPHERE_RADIUS, 60, 40);
sphereGeo.scale(-1, 1, 1);
export const sphereMat = new THREE.MeshBasicMaterial();
export const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
scene.add(sphereMesh);
